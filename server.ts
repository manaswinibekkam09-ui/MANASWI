import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { and, eq } from 'drizzle-orm';
import { db } from './src/db/index.ts';
import {
  achievements,
  blockedUsers,
  challenges,
  challengeSubmissions,
  collaborationGroups,
  collaborationPosts,
  groupMemberships,
  interests,
  learningGoals,
  notifications,
  opportunities,
  privacyPreferences,
  profiles,
  projects,
  safetyReports,
  savedOpportunities,
  savedPathways,
  skillEvidence,
  skills,
  users,
} from './src/db/schema.ts';
import { ensureCatalogSeeded } from './src/db/seed.ts';
import {
  buildAnonymizedAiContext,
  computePotentialDnaMetrics,
  getAdminOverview,
  getCatalogData,
  getCollaboratorUniverse,
  getUserFullState,
  recordAuditLog,
  recordGrowthEvent,
} from './src/db/repositories.ts';
import {
  type AuthRequest,
  optionalAuth,
  requireAdmin,
  requireAuth,
} from './src/middleware/auth.ts';
import {
  createRateLimiter,
  parsePositiveInt,
  sanitizeSafeHttpUrl,
  sanitizeText,
  securityHeaders,
  verifySameOriginMutations,
} from './src/middleware/security.ts';
import {
  askGrowthAssistant,
  evaluateSimulationSubmission,
  explainOpportunityRelevance,
  generatePotentialInsights,
  generateRoadmapFromOnboarding,
  isAiConfigured,
} from './src/lib/gemini.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.set('trust proxy', 1);
  app.use(securityHeaders);
  app.use(express.json({ limit: '512kb' }));
  app.use('/api', verifySameOriginMutations);

  const apiLimiter = createRateLimiter({
    windowMs: 60_000,
    maxRequests: 120,
    keyPrefix: 'api',
  });
  const aiLimiter = createRateLimiter({
    windowMs: 60_000,
    maxRequests: 20,
    keyPrefix: 'ai',
  });

  app.use('/api', apiLimiter);

  // Health & capability probe (no DB probe on boot)
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      aiConfigured: isAiConfigured(),
    });
  });

  // Public/Optional-Auth Catalog (Pathways, Simulated Challenges, Labeled Sample Opportunities)
  app.get('/api/catalog', optionalAuth, async (_req, res) => {
    try {
      await ensureCatalogSeeded();
      const catalog = await getCatalogData();
      res.json(catalog);
    } catch (error: unknown) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Unable to load catalog',
      });
    }
  });

  // Authenticated Workspace State
  app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.dbUser!.id;
      const [state, dnaDimensions] = await Promise.all([
        getUserFullState(userId),
        computePotentialDnaMetrics(userId),
      ]);
      res.json({
        ...state,
        dnaDimensions,
        aiConfigured: isAiConfigured(),
      });
    } catch (error: unknown) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Unable to load profile state',
      });
    }
  });

  // Onboarding Completion
  app.post('/api/onboarding', requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.dbUser!.id;
      const {
        displayName,
        headline,
        learningPattern,
        targetDirection,
        currentFocus,
        interestsList,
        skillsList,
        goalsList,
      } = req.body ?? {};

      const cleanName = sanitizeText(displayName, 80);
      if (cleanName) {
        await db
          .update(users)
          .set({ displayName: cleanName, onboardingCompleted: true, updatedAt: new Date() })
          .where(eq(users.id, userId));
      } else {
        await db
          .update(users)
          .set({ onboardingCompleted: true, updatedAt: new Date() })
          .where(eq(users.id, userId));
      }

      await db
        .update(profiles)
        .set({
          headline: sanitizeText(headline, 160) || 'Exploring emerging capabilities on VYORA',
          learningPattern: sanitizeText(learningPattern, 80) || 'Project-based',
          targetDirection: sanitizeText(targetDirection, 140) || null,
          currentFocus: sanitizeText(currentFocus, 180) || null,
          updatedAt: new Date(),
        })
        .where(eq(profiles.userId, userId));

      if (Array.isArray(interestsList)) {
        for (const item of interestsList.slice(0, 12)) {
          const name = sanitizeText(item?.name, 60);
          const category = sanitizeText(item?.category, 40) || 'General';
          if (name) {
            await db.insert(interests).values({
              userId,
              name,
              category,
              intensity: Math.min(5, Math.max(1, Number(item?.intensity) || 4)),
            });
          }
        }
      }

      if (Array.isArray(skillsList)) {
        for (const item of skillsList.slice(0, 15)) {
          const name = sanitizeText(item?.name, 60);
          const category = sanitizeText(item?.category, 40) || 'Engineering';
          if (name) {
            await db.insert(skills).values({
              userId,
              name,
              category,
              proficiency: Math.min(5, Math.max(1, Number(item?.proficiency) || 2)),
              verificationTier: 'self_reported',
            });
          }
        }
      }

      if (Array.isArray(goalsList)) {
        for (const item of goalsList.slice(0, 6)) {
          const title = sanitizeText(item?.title, 120);
          const targetArea = sanitizeText(item?.targetArea, 60) || 'Skill Development';
          if (title) {
            await db.insert(learningGoals).values({
              userId,
              title,
              targetArea,
              status: 'active',
              progressPct: 0,
              nextStep: sanitizeText(item?.nextStep, 200) || 'Define first measurable artifact',
            });
          }
        }
      }

      await recordGrowthEvent({
        userId,
        eventType: 'goal_milestone',
        title: 'Initialized VYORA Potential Profile',
        description: 'Completed discovery onboarding and established initial development focus.',
        stage: 'Discover',
      });

      let roadmap = null;
      if (isAiConfigured()) {
        try {
          const aiCtx = await buildAnonymizedAiContext(userId);
          roadmap = await generateRoadmapFromOnboarding(aiCtx);
        } catch (aiErr) {
          console.warn('Onboarding AI roadmap skipped:', aiErr);
        }
      }

      const [state, dnaDimensions] = await Promise.all([
        getUserFullState(userId),
        computePotentialDnaMetrics(userId),
      ]);

      res.json({ ...state, dnaDimensions, roadmap });
    } catch (error: unknown) {
      console.error('Onboarding error:', error);
      res.status(500).json({ error: 'Failed to save onboarding preferences.' });
    }
  });

  // Update Profile
  app.patch('/api/profile', requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.dbUser!.id;
      const body = req.body ?? {};
      const cleanName = sanitizeText(body.displayName, 80);
      if (cleanName) {
        await db
          .update(users)
          .set({ displayName: cleanName, updatedAt: new Date() })
          .where(eq(users.id, userId));
      }

      await db
        .update(profiles)
        .set({
          headline: sanitizeText(body.headline, 180) || null,
          bio: sanitizeText(body.bio, 1200) || null,
          location: sanitizeText(body.location, 100) || null,
          currentFocus: sanitizeText(body.currentFocus, 200) || null,
          learningPattern: sanitizeText(body.learningPattern, 80) || null,
          problemSolvingStyle: sanitizeText(body.problemSolvingStyle, 140) || null,
          communicationStyle: sanitizeText(body.communicationStyle, 140) || null,
          targetDirection: sanitizeText(body.targetDirection, 140) || null,
          updatedAt: new Date(),
        })
        .where(eq(profiles.userId, userId));

      const [state, dnaDimensions] = await Promise.all([
        getUserFullState(userId),
        computePotentialDnaMetrics(userId),
      ]);
      res.json({ ...state, dnaDimensions });
    } catch {
      res.status(500).json({ error: 'Failed to update profile.' });
    }
  });

  // Interests CRUD
  app.post('/api/interests', requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.dbUser!.id;
      const name = sanitizeText(req.body?.name, 60);
      const category = sanitizeText(req.body?.category, 40) || 'General';
      const intensity = Math.min(5, Math.max(1, Number(req.body?.intensity) || 3));
      if (!name) return res.status(400).json({ error: 'Interest name is required.' });

      const [created] = await db
        .insert(interests)
        .values({ userId, name, category, intensity })
        .returning();
      res.status(201).json(created);
    } catch {
      res.status(500).json({ error: 'Failed to add interest.' });
    }
  });

  app.delete('/api/interests/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = parsePositiveInt(req.params.id);
      if (!id) return res.status(400).json({ error: 'Invalid interest ID.' });
      await db
        .delete(interests)
        .where(and(eq(interests.id, id), eq(interests.userId, req.dbUser!.id)));
      res.json({ deleted: true });
    } catch {
      res.status(500).json({ error: 'Failed to remove interest.' });
    }
  });

  // Skills CRUD
  app.post('/api/skills', requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.dbUser!.id;
      const name = sanitizeText(req.body?.name, 60);
      const category = sanitizeText(req.body?.category, 40) || 'Engineering';
      const proficiency = Math.min(5, Math.max(1, Number(req.body?.proficiency) || 2));
      const notes = sanitizeText(req.body?.notes, 300) || null;
      if (!name) return res.status(400).json({ error: 'Skill name is required.' });

      const [created] = await db
        .insert(skills)
        .values({
          userId,
          name,
          category,
          proficiency,
          verificationTier: 'self_reported',
          notes,
        })
        .returning();

      await recordGrowthEvent({
        userId,
        eventType: 'skill_added',
        title: `Added capability: ${name}`,
        description: `Registered as self-reported (${category}). Attach evidence to elevate to Demonstrated.`,
        stage: 'Discover',
      });

      res.status(201).json(created);
    } catch {
      res.status(500).json({ error: 'Failed to add skill.' });
    }
  });

  app.delete('/api/skills/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = parsePositiveInt(req.params.id);
      if (!id) return res.status(400).json({ error: 'Invalid skill ID.' });
      await db
        .delete(skills)
        .where(and(eq(skills.id, id), eq(skills.userId, req.dbUser!.id)));
      res.json({ deleted: true });
    } catch {
      res.status(500).json({ error: 'Failed to delete skill.' });
    }
  });

  // Skill Evidence (Demonstrate Stage)
  app.post('/api/evidence', requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.dbUser!.id;
      const skillId = parsePositiveInt(req.body?.skillId);
      const title = sanitizeText(req.body?.title, 120);
      const evidenceType = sanitizeText(req.body?.evidenceType, 40) || 'project';
      const summary = sanitizeText(req.body?.summary, 1500);
      const codeOrWorkSample = sanitizeText(req.body?.codeOrWorkSample, 3000) || null;
      const rawUrl = req.body?.artifactUrl;
      const artifactUrl = rawUrl ? sanitizeSafeHttpUrl(rawUrl) : null;

      if (rawUrl && !artifactUrl) {
        return res.status(400).json({
          error: 'Artifact URL must be a valid http:// or https:// link.',
        });
      }
      if (!skillId || !title || !summary) {
        return res
          .status(400)
          .json({ error: 'Skill, title, and evidence summary are required.' });
      }

      const [ownedSkill] = await db
        .select()
        .from(skills)
        .where(and(eq(skills.id, skillId), eq(skills.userId, userId)))
        .limit(1);

      if (!ownedSkill) {
        return res.status(404).json({ error: 'Skill not found in your profile.' });
      }

      const [created] = await db
        .insert(skillEvidence)
        .values({
          userId,
          skillId,
          title,
          evidenceType,
          summary,
          artifactUrl,
          codeOrWorkSample,
          verificationStatus: 'demonstrated',
        })
        .returning();

      if (ownedSkill.verificationTier === 'self_reported') {
        await db
          .update(skills)
          .set({ verificationTier: 'demonstrated', updatedAt: new Date() })
          .where(eq(skills.id, skillId));
      }

      await recordGrowthEvent({
        userId,
        eventType: 'evidence_logged',
        title: `Demonstrated ${ownedSkill.name}: ${title}`,
        description: `Logged ${evidenceType.replace('_', ' ')} evidence sample.`,
        stage: 'Demonstrate',
      });

      const existingEv = await db
        .select()
        .from(skillEvidence)
        .where(eq(skillEvidence.userId, userId));
      if (existingEv.length === 1) {
        await db.insert(achievements).values({
          userId,
          title: 'First Demonstrated Proof',
          category: 'Skill Proof Engine',
          description: `Attached your first concrete work sample to ${ownedSkill.name}.`,
        });
      }

      res.status(201).json(created);
    } catch {
      res.status(500).json({ error: 'Failed to submit skill evidence.' });
    }
  });

  app.delete('/api/evidence/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = parsePositiveInt(req.params.id);
      if (!id) return res.status(400).json({ error: 'Invalid evidence ID.' });
      await db
        .delete(skillEvidence)
        .where(and(eq(skillEvidence.id, id), eq(skillEvidence.userId, req.dbUser!.id)));
      res.json({ deleted: true });
    } catch {
      res.status(500).json({ error: 'Failed to delete evidence.' });
    }
  });

  // Learning Goals CRUD
  app.post('/api/goals', requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.dbUser!.id;
      const title = sanitizeText(req.body?.title, 140);
      const targetArea = sanitizeText(req.body?.targetArea, 60) || 'Skill Development';
      const targetDate = sanitizeText(req.body?.targetDate, 30) || null;
      const nextStep = sanitizeText(req.body?.nextStep, 200) || null;
      if (!title) return res.status(400).json({ error: 'Goal title is required.' });

      const [created] = await db
        .insert(learningGoals)
        .values({
          userId,
          title,
          targetArea,
          status: 'active',
          progressPct: 0,
          targetDate,
          nextStep,
        })
        .returning();

      await recordGrowthEvent({
        userId,
        eventType: 'goal_milestone',
        title: `Set development goal: ${title}`,
        description: `Focus area: ${targetArea}`,
        stage: 'Develop',
      });

      res.status(201).json(created);
    } catch {
      res.status(500).json({ error: 'Failed to create goal.' });
    }
  });

  app.patch('/api/goals/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.dbUser!.id;
      const id = parsePositiveInt(req.params.id);
      if (!id) return res.status(400).json({ error: 'Invalid goal ID.' });

      const progressPct = Math.min(100, Math.max(0, Number(req.body?.progressPct) || 0));
      const status =
        progressPct >= 100
          ? 'completed'
          : sanitizeText(req.body?.status, 30) || 'in_progress';

      const [updated] = await db
        .update(learningGoals)
        .set({
          progressPct,
          status,
          nextStep: sanitizeText(req.body?.nextStep, 200) || undefined,
          updatedAt: new Date(),
        })
        .where(and(eq(learningGoals.id, id), eq(learningGoals.userId, userId)))
        .returning();

      if (!updated) return res.status(404).json({ error: 'Goal not found.' });

      if (status === 'completed') {
        await recordGrowthEvent({
          userId,
          eventType: 'goal_milestone',
          title: `Completed goal: ${updated.title}`,
          description: 'Reached 100% completion on development goal.',
          stage: 'Evolve',
        });
      }
      res.json(updated);
    } catch {
      res.status(500).json({ error: 'Failed to update goal.' });
    }
  });

  app.delete('/api/goals/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = parsePositiveInt(req.params.id);
      if (!id) return res.status(400).json({ error: 'Invalid goal ID.' });
      await db
        .delete(learningGoals)
        .where(and(eq(learningGoals.id, id), eq(learningGoals.userId, req.dbUser!.id)));
      res.json({ deleted: true });
    } catch {
      res.status(500).json({ error: 'Failed to remove goal.' });
    }
  });

  // Projects CRUD
  app.post('/api/projects', requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.dbUser!.id;
      const title = sanitizeText(req.body?.title, 120);
      const description = sanitizeText(req.body?.description, 1500);
      const domain = sanitizeText(req.body?.domain, 60) || 'Software';
      const status = sanitizeText(req.body?.status, 30) || 'in_progress';
      const skillsUsed = sanitizeText(req.body?.skillsUsed, 240) || 'General';
      const outcomeSummary = sanitizeText(req.body?.outcomeSummary, 500) || null;
      const rawUrl = req.body?.repoOrDemoUrl;
      const repoOrDemoUrl = rawUrl ? sanitizeSafeHttpUrl(rawUrl) : null;

      if (rawUrl && !repoOrDemoUrl) {
        return res.status(400).json({ error: 'Repository/Demo URL must use http or https.' });
      }
      if (!title || !description) {
        return res.status(400).json({ error: 'Project title and description are required.' });
      }

      const [created] = await db
        .insert(projects)
        .values({
          userId,
          title,
          description,
          domain,
          status,
          repoOrDemoUrl,
          skillsUsed,
          outcomeSummary,
        })
        .returning();

      await recordGrowthEvent({
        userId,
        eventType: 'project_updated',
        title: `Logged project: ${title}`,
        description: `${domain} (${status.replace('_', ' ')})`,
        stage: 'Demonstrate',
      });

      res.status(201).json(created);
    } catch {
      res.status(500).json({ error: 'Failed to create project.' });
    }
  });

  app.delete('/api/projects/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = parsePositiveInt(req.params.id);
      if (!id) return res.status(400).json({ error: 'Invalid project ID.' });
      await db
        .delete(projects)
        .where(and(eq(projects.id, id), eq(projects.userId, req.dbUser!.id)));
      res.json({ deleted: true });
    } catch {
      res.status(500).json({ error: 'Failed to delete project.' });
    }
  });

  // Growth Memory Reflection
  app.post('/api/growth-events', requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.dbUser!.id;
      const title = sanitizeText(req.body?.title, 140);
      const description = sanitizeText(req.body?.description, 1000);
      const stageRaw = sanitizeText(req.body?.stage, 20);
      const stage = ['Discover', 'Develop', 'Demonstrate', 'Connect', 'Evolve'].includes(stageRaw)
        ? (stageRaw as 'Discover' | 'Develop' | 'Demonstrate' | 'Connect' | 'Evolve')
        : 'Evolve';

      if (!title || !description) {
        return res.status(400).json({ error: 'Milestone title and reflection are required.' });
      }
      await recordGrowthEvent({
        userId,
        eventType: 'reflection',
        title,
        description,
        stage,
      });
      res.status(201).json({ created: true });
    } catch {
      res.status(500).json({ error: 'Failed to log growth reflection.' });
    }
  });

  // Save / Unsave Career Pathway
  app.post('/api/pathways/save', requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.dbUser!.id;
      const pathwayId = parsePositiveInt(req.body?.pathwayId);
      if (!pathwayId) return res.status(400).json({ error: 'Invalid pathway ID.' });

      await db
        .insert(savedPathways)
        .values({
          userId,
          pathwayId,
          readinessNote: sanitizeText(req.body?.readinessNote, 300) || null,
        })
        .onConflictDoNothing();

      res.status(201).json({ saved: true });
    } catch {
      res.status(500).json({ error: 'Failed to save career pathway.' });
    }
  });

  app.delete('/api/pathways/save/:pathwayId', requireAuth, async (req: AuthRequest, res) => {
    try {
      const pathwayId = parsePositiveInt(req.params.pathwayId);
      if (!pathwayId) return res.status(400).json({ error: 'Invalid pathway ID.' });
      await db
        .delete(savedPathways)
        .where(
          and(
            eq(savedPathways.pathwayId, pathwayId),
            eq(savedPathways.userId, req.dbUser!.id)
          )
        );
      res.json({ deleted: true });
    } catch {
      res.status(500).json({ error: 'Failed to remove saved pathway.' });
    }
  });

  // Experience Simulator Submission (honestly labeled as Simulated Practice Assignment)
  app.post(
    '/api/simulations/:challengeId/submit',
    requireAuth,
    async (req: AuthRequest, res) => {
      try {
        const userId = req.dbUser!.id;
        const challengeId = parsePositiveInt(req.params.challengeId);
        const submissionContent = sanitizeText(req.body?.submissionContent, 6000);
        const rawUrl = req.body?.artifactUrl;
        const artifactUrl = rawUrl ? sanitizeSafeHttpUrl(rawUrl) : null;

        if (!challengeId || !submissionContent || submissionContent.length < 25) {
          return res.status(400).json({
            error: 'Please provide a substantive simulation response (at least 25 characters).',
          });
        }
        if (rawUrl && !artifactUrl) {
          return res.status(400).json({ error: 'Artifact URL must be http or https.' });
        }

        const [challenge] = await db
          .select()
          .from(challenges)
          .where(eq(challenges.id, challengeId))
          .limit(1);

        if (!challenge) {
          return res.status(404).json({ error: 'Simulation challenge not found.' });
        }

        let feedbackSummary =
          'Submission recorded as a Simulated Practice Assignment. Configure GEMINI_API_KEY in server secrets for automated rubric feedback.';
        let strengths: string[] = [];
        let improvements: string[] = [];
        let status = 'submitted';

        if (isAiConfigured()) {
          try {
            const criteria = JSON.parse(challenge.evaluationCriteriaJson) as string[];
            const evaluation = await evaluateSimulationSubmission({
              challengeTitle: challenge.title,
              discipline: challenge.discipline,
              scenarioBrief: challenge.scenarioBrief,
              evaluationCriteria: criteria,
              submissionContent,
            });
            feedbackSummary = evaluation.feedbackSummary;
            strengths = evaluation.strengths ?? [];
            improvements = evaluation.improvements ?? [];
            status = 'reviewed';
          } catch (aiErr) {
            console.warn('Simulation AI evaluation error:', aiErr);
            feedbackSummary =
              'Submission saved. Automated AI rubric review encountered a temporary upstream error and can be retried later.';
          }
        }

        const [created] = await db
          .insert(challengeSubmissions)
          .values({
            userId,
            challengeId,
            submissionContent,
            artifactUrl,
            status,
            feedbackSummary,
            strengthsJson: JSON.stringify(strengths),
            improvementsJson: JSON.stringify(improvements),
            isSimulationLabel: 'Simulated Practice Assignment',
          })
          .returning();

        await recordGrowthEvent({
          userId,
          eventType: 'simulation_completed',
          title: `Completed Simulation: ${challenge.title}`,
          description: `Simulated Practice Assignment (${challenge.discipline})`,
          stage: 'Demonstrate',
        });

        res.status(201).json(created);
      } catch {
        res.status(500).json({ error: 'Failed to submit simulation response.' });
      }
    }
  );

  // Opportunity Intelligence Save / Status
  app.post('/api/opportunities/save', requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.dbUser!.id;
      const opportunityId = parsePositiveInt(req.body?.opportunityId);
      const status = sanitizeText(req.body?.status, 30) || 'saved';
      if (!opportunityId) return res.status(400).json({ error: 'Invalid opportunity ID.' });

      await db
        .insert(savedOpportunities)
        .values({
          userId,
          opportunityId,
          status,
          personalNotes: sanitizeText(req.body?.personalNotes, 400) || null,
        })
        .onConflictDoUpdate({
          target: [savedOpportunities.userId, savedOpportunities.opportunityId],
          set: { status },
        });

      res.status(201).json({ saved: true });
    } catch {
      res.status(500).json({ error: 'Failed to save opportunity.' });
    }
  });

  // Collaboration Universe
  app.get('/api/collaborate', requireAuth, async (req: AuthRequest, res) => {
    try {
      const data = await getCollaboratorUniverse(req.dbUser!.id);
      res.json(data);
    } catch (error: unknown) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Unable to load collaboration space.',
      });
    }
  });

  app.post('/api/collaborate/groups', requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.dbUser!.id;
      const title = sanitizeText(req.body?.title, 100);
      const focusArea = sanitizeText(req.body?.focusArea, 60);
      const description = sanitizeText(req.body?.description, 800);
      const groupType = sanitizeText(req.body?.groupType, 40) || 'Project Squad';
      const neededSkills = Array.isArray(req.body?.neededSkills)
        ? req.body.neededSkills.map((s: unknown) => sanitizeText(s, 40)).filter(Boolean)
        : [];

      if (!title || !focusArea || !description) {
        return res.status(400).json({ error: 'Title, focus area, and description are required.' });
      }

      const [group] = await db
        .insert(collaborationGroups)
        .values({
          creatorUserId: userId,
          title,
          focusArea,
          description,
          neededSkillsJson: JSON.stringify(neededSkills),
          groupType,
          isPublic: true,
        })
        .returning();

      await db.insert(groupMemberships).values({
        groupId: group.id,
        userId,
        role: 'creator',
      });

      await recordGrowthEvent({
        userId,
        eventType: 'project_updated',
        title: `Created collaboration group: ${title}`,
        description: `${groupType} focused on ${focusArea}`,
        stage: 'Connect',
      });

      res.status(201).json(group);
    } catch {
      res.status(500).json({ error: 'Failed to create collaboration group.' });
    }
  });

  app.post('/api/collaborate/groups/:id/join', requireAuth, async (req: AuthRequest, res) => {
    try {
      const groupId = parsePositiveInt(req.params.id);
      if (!groupId) return res.status(400).json({ error: 'Invalid group ID.' });

      await db
        .insert(groupMemberships)
        .values({
          groupId,
          userId: req.dbUser!.id,
          role: 'member',
        })
        .onConflictDoNothing();

      res.json({ joined: true });
    } catch {
      res.status(500).json({ error: 'Failed to join group.' });
    }
  });

  app.post('/api/collaborate/groups/:id/posts', requireAuth, async (req: AuthRequest, res) => {
    try {
      const groupId = parsePositiveInt(req.params.id);
      const content = sanitizeText(req.body?.content, 1200);
      const postType = sanitizeText(req.body?.postType, 30) || 'update';
      if (!groupId || !content) {
        return res.status(400).json({ error: 'Group and post content are required.' });
      }

      const [membership] = await db
        .select()
        .from(groupMemberships)
        .where(
          and(
            eq(groupMemberships.groupId, groupId),
            eq(groupMemberships.userId, req.dbUser!.id)
          )
        )
        .limit(1);

      if (!membership) {
        return res.status(403).json({ error: 'Join the group before posting.' });
      }

      const [post] = await db
        .insert(collaborationPosts)
        .values({
          groupId,
          authorUserId: req.dbUser!.id,
          content,
          postType,
        })
        .returning();

      res.status(201).json(post);
    } catch {
      res.status(500).json({ error: 'Failed to publish post.' });
    }
  });

  app.post('/api/collaborate/report', requireAuth, async (req: AuthRequest, res) => {
    try {
      const targetType = sanitizeText(req.body?.targetType, 20);
      const targetId = parsePositiveInt(req.body?.targetId);
      const reason = sanitizeText(req.body?.reason, 120);
      const details = sanitizeText(req.body?.details, 800) || null;
      if (!['user', 'group', 'post'].includes(targetType) || !targetId || !reason) {
        return res.status(400).json({ error: 'Valid target and reason are required.' });
      }

      const [report] = await db
        .insert(safetyReports)
        .values({
          reporterUserId: req.dbUser!.id,
          targetType,
          targetId,
          reason,
          details,
        })
        .returning();
      res.status(201).json(report);
    } catch {
      res.status(500).json({ error: 'Failed to submit safety report.' });
    }
  });

  app.post('/api/collaborate/block', requireAuth, async (req: AuthRequest, res) => {
    try {
      const blockedUserId = parsePositiveInt(req.body?.targetUserId);
      if (!blockedUserId || blockedUserId === req.dbUser!.id) {
        return res.status(400).json({ error: 'Invalid user to block.' });
      }
      await db
        .insert(blockedUsers)
        .values({ userId: req.dbUser!.id, blockedUserId })
        .onConflictDoNothing();
      res.json({ blocked: true });
    } catch {
      res.status(500).json({ error: 'Failed to block user.' });
    }
  });

  app.delete(
    '/api/collaborate/block/:targetUserId',
    requireAuth,
    async (req: AuthRequest, res) => {
      try {
        const blockedUserId = parsePositiveInt(req.params.targetUserId);
        if (!blockedUserId) return res.status(400).json({ error: 'Invalid user ID.' });
        await db
          .delete(blockedUsers)
          .where(
            and(
              eq(blockedUsers.userId, req.dbUser!.id),
              eq(blockedUsers.blockedUserId, blockedUserId)
            )
          );
        res.json({ unblocked: true });
      } catch {
        res.status(500).json({ error: 'Failed to unblock user.' });
      }
    }
  );

  // Privacy Preferences, Data Export & Account Deletion
  app.patch('/api/privacy', requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.dbUser!.id;
      const vis = sanitizeText(req.body?.profileVisibility, 24);
      const profileVisibility = ['private', 'collaborators', 'public'].includes(vis)
        ? vis
        : 'collaborators';

      const [updated] = await db
        .update(privacyPreferences)
        .set({
          profileVisibility,
          showSkillEvidence: Boolean(req.body?.showSkillEvidence),
          allowMentorRequests: Boolean(req.body?.allowMentorRequests),
          allowAiInsights: Boolean(req.body?.allowAiInsights),
          updatedAt: new Date(),
        })
        .where(eq(privacyPreferences.userId, userId))
        .returning();

      res.json(updated);
    } catch {
      res.status(500).json({ error: 'Failed to update privacy settings.' });
    }
  });

  app.get('/api/export', requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.dbUser!.id;
      const data = await getUserFullState(userId);
      await recordAuditLog({
        actorUserId: userId,
        actorEmail: req.dbUser!.email,
        action: 'USER_DATA_EXPORTED',
        resourceType: 'user',
        resourceId: userId,
      });
      res.setHeader('Content-Disposition', 'attachment; filename="vyora-personal-export.json"');
      res.json({
        exportedAt: new Date().toISOString(),
        platform: 'VYORA',
        data,
      });
    } catch {
      res.status(500).json({ error: 'Failed to export user data.' });
    }
  });

  app.delete('/api/account', requireAuth, async (req: AuthRequest, res) => {
    try {
      const userId = req.dbUser!.id;
      const email = req.dbUser!.email;
      await recordAuditLog({
        actorUserId: null,
        actorEmail: null,
        action: 'USER_ACCOUNT_DELETED',
        resourceType: 'user',
        resourceId: String(userId),
        metadata: { deletedSelf: true, domain: email.split('@')[1] || 'unknown' },
      });
      await db.delete(users).where(eq(users.id, userId));
      res.json({ deleted: true });
    } catch {
      res.status(500).json({ error: 'Failed to delete account.' });
    }
  });

  app.post('/api/notifications/read', requireAuth, async (req: AuthRequest, res) => {
    try {
      await db
        .update(notifications)
        .set({ isRead: true })
        .where(eq(notifications.userId, req.dbUser!.id));
      res.json({ updated: true });
    } catch {
      res.status(500).json({ error: 'Failed to mark notifications read.' });
    }
  });

  // Protected AI Engine Endpoints
  app.post('/api/ai/potential-insights', requireAuth, aiLimiter, async (req: AuthRequest, res) => {
    try {
      const userId = req.dbUser!.id;
      const [privacy] = await db
        .select()
        .from(privacyPreferences)
        .where(eq(privacyPreferences.userId, userId))
        .limit(1);

      if (privacy && !privacy.allowAiInsights) {
        return res.status(403).json({
          error: 'AI insights are disabled in your Privacy Settings.',
        });
      }
      if (!isAiConfigured()) {
        return res.status(503).json({
          error: 'AI Engine is unavailable because GEMINI_API_KEY is not configured in server secrets.',
        });
      }

      const ctx = await buildAnonymizedAiContext(userId);
      const insights = await generatePotentialInsights(ctx);

      await db
        .update(profiles)
        .set({
          potentialSummary: insights.potentialNarrative,
          potentialDimensionsJson: JSON.stringify(insights),
          updatedAt: new Date(),
        })
        .where(eq(profiles.userId, userId));

      res.json(insights);
    } catch (error: unknown) {
      console.error('AI potential insights error:', error);
      res.status(502).json({
        error: 'Unable to generate AI potential insights right now. Please try again shortly.',
      });
    }
  });

  app.post(
    '/api/ai/opportunity-relevance',
    requireAuth,
    aiLimiter,
    async (req: AuthRequest, res) => {
      try {
        const userId = req.dbUser!.id;
        const opportunityId = parsePositiveInt(req.body?.opportunityId);
        if (!opportunityId) return res.status(400).json({ error: 'Invalid opportunity ID.' });

        if (!isAiConfigured()) {
          return res.status(503).json({
            error: 'AI Engine is unavailable because GEMINI_API_KEY is not configured in server secrets.',
          });
        }

        const [opp] = await db
          .select()
          .from(opportunities)
          .where(eq(opportunities.id, opportunityId))
          .limit(1);
        if (!opp) return res.status(404).json({ error: 'Opportunity not found.' });

        const ctx = await buildAnonymizedAiContext(userId);
        const result = await explainOpportunityRelevance({
          opportunityTitle: opp.title,
          organization: opp.organization,
          requiredSkills: JSON.parse(opp.requiredSkillsJson) as string[],
          userContext: ctx,
        });
        res.json(result);
      } catch (error: unknown) {
        console.error('AI opportunity relevance error:', error);
        res.status(502).json({ error: 'Failed to evaluate opportunity relevance.' });
      }
    }
  );

  app.post('/api/ai/assistant', requireAuth, aiLimiter, async (req: AuthRequest, res) => {
    try {
      const userId = req.dbUser!.id;
      const question = sanitizeText(req.body?.question, 1000);
      if (!question) return res.status(400).json({ error: 'Question is required.' });

      const [privacy] = await db
        .select()
        .from(privacyPreferences)
        .where(eq(privacyPreferences.userId, userId))
        .limit(1);

      if (privacy && !privacy.allowAiInsights) {
        return res.status(403).json({
          error: 'Personal Growth Intelligence is disabled in your Privacy Settings.',
        });
      }
      if (!isAiConfigured()) {
        return res.status(503).json({
          error: 'Personal Growth Intelligence is unavailable because GEMINI_API_KEY is not configured in server secrets.',
        });
      }

      const historyRaw = Array.isArray(req.body?.history) ? req.body.history : [];
      const history = historyRaw
        .slice(-6)
        .map((m: { role?: unknown; content?: unknown }) => ({
          role: m?.role === 'assistant' ? ('assistant' as const) : ('user' as const),
          content: sanitizeText(m?.content, 800),
        }))
        .filter((m: { content: string }) => Boolean(m.content));

      const ctx = await buildAnonymizedAiContext(userId);
      const reply = await askGrowthAssistant({ question, userContext: ctx, history });
      res.json(reply);
    } catch (error: unknown) {
      console.error('AI assistant error:', error);
      res.status(502).json({ error: 'Failed to reach Personal Growth Intelligence.' });
    }
  });

  // Protected Administration Routes
  app.get('/api/admin/overview', requireAuth, requireAdmin, async (_req, res) => {
    try {
      const overview = await getAdminOverview();
      res.json(overview);
    } catch (error: unknown) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Unable to load admin overview.',
      });
    }
  });

  app.patch(
    '/api/admin/reports/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      try {
        const id = parsePositiveInt(req.params.id);
        const status = sanitizeText(req.body?.status, 20);
        if (!id || !['open', 'reviewed', 'resolved', 'dismissed'].includes(status)) {
          return res.status(400).json({ error: 'Invalid report ID or status.' });
        }
        const [updated] = await db
          .update(safetyReports)
          .set({ status })
          .where(eq(safetyReports.id, id))
          .returning();
        if (!updated) return res.status(404).json({ error: 'Report not found.' });

        await recordAuditLog({
          actorUserId: req.dbUser!.id,
          actorEmail: req.dbUser!.email,
          action: 'MODERATION_REPORT_UPDATED',
          resourceType: 'safety_report',
          resourceId: id,
          metadata: { status },
        });
        res.json(updated);
      } catch {
        res.status(500).json({ error: 'Failed to update report.' });
      }
    }
  );

  app.patch(
    '/api/admin/users/:id/role',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      try {
        const targetId = parsePositiveInt(req.params.id);
        const role = sanitizeText(req.body?.role, 20);
        if (!targetId || !['member', 'mentor', 'admin'].includes(role)) {
          return res.status(400).json({ error: 'Invalid user ID or role.' });
        }
        const [updated] = await db
          .update(users)
          .set({ role, updatedAt: new Date() })
          .where(eq(users.id, targetId))
          .returning();
        if (!updated) return res.status(404).json({ error: 'User not found.' });

        await recordAuditLog({
          actorUserId: req.dbUser!.id,
          actorEmail: req.dbUser!.email,
          action: 'USER_ROLE_CHANGED',
          resourceType: 'user',
          resourceId: targetId,
          metadata: { role },
        });
        res.json(updated);
      } catch {
        res.status(500).json({ error: 'Failed to update user role.' });
      }
    }
  );

  app.post(
    '/api/admin/opportunities',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      try {
        const title = sanitizeText(req.body?.title, 140);
        const organization = sanitizeText(req.body?.organization, 100);
        const opportunityType = sanitizeText(req.body?.opportunityType, 40) || 'Internship';
        const description = sanitizeText(req.body?.description, 1200);
        const eligibility = sanitizeText(req.body?.eligibility, 300);
        const deadline = sanitizeText(req.body?.deadline, 80) || null;
        const sourceUrl = sanitizeSafeHttpUrl(req.body?.sourceUrl);
        const verificationStatus = sanitizeText(req.body?.verificationStatus, 30) || 'verified_source';
        const requiredSkills = Array.isArray(req.body?.requiredSkills)
          ? req.body.requiredSkills.map((s: unknown) => sanitizeText(s, 50)).filter(Boolean)
          : [];

        if (!title || !organization || !description || !eligibility || !sourceUrl) {
          return res.status(400).json({
            error: 'Title, organization, description, eligibility, and valid http(s) sourceUrl are required.',
          });
        }

        const [created] = await db
          .insert(opportunities)
          .values({
            title,
            organization,
            opportunityType,
            description,
            requiredSkillsJson: JSON.stringify(requiredSkills),
            eligibility,
            deadline,
            sourceUrl,
            verificationStatus,
            isSampleData: verificationStatus === 'sample_reference',
          })
          .returning();

        await recordAuditLog({
          actorUserId: req.dbUser!.id,
          actorEmail: req.dbUser!.email,
          action: 'OPPORTUNITY_PUBLISHED',
          resourceType: 'opportunity',
          resourceId: created.id,
          metadata: { title, verificationStatus },
        });
        res.status(201).json(created);
      } catch {
        res.status(500).json({ error: 'Failed to publish opportunity.' });
      }
    }
  );

  // Vite dev middleware or production static serving
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VYORA server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
