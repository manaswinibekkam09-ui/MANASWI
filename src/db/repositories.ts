import { and, desc, eq, ne } from 'drizzle-orm';
import { db } from './index.ts';
import {
  achievements,
  auditLogs,
  blockedUsers,
  careerPathways,
  challenges,
  challengeSubmissions,
  collaborationGroups,
  collaborationPosts,
  groupMemberships,
  growthEvents,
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
} from './schema.ts';
import type { UserGrowthContext } from '../lib/gemini.ts';

export async function recordAuditLog(params: {
  actorUserId?: number | null;
  actorEmail?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | number | null;
  metadata?: Record<string, unknown>;
}) {
  try {
    await db.insert(auditLogs).values({
      actorUserId: params.actorUserId ?? null,
      actorEmail: params.actorEmail ?? null,
      action: params.action,
      resourceType: params.resourceType,
      resourceId: params.resourceId !== undefined && params.resourceId !== null ? String(params.resourceId) : null,
      metadataJson: params.metadata ? JSON.stringify(params.metadata) : null,
    });
  } catch (error) {
    console.error('Audit log insert failed:', error);
  }
}

export async function recordGrowthEvent(params: {
  userId: number;
  eventType: string;
  title: string;
  description: string;
  stage: 'Discover' | 'Develop' | 'Demonstrate' | 'Connect' | 'Evolve';
}) {
  try {
    await db.insert(growthEvents).values(params);
  } catch (error) {
    console.error('Growth event insert failed:', error);
  }
}

export async function getUserFullState(userId: number) {
  try {
    const [userRow] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
    const [privacy] = await db
      .select()
      .from(privacyPreferences)
      .where(eq(privacyPreferences.userId, userId))
      .limit(1);

    const [
      userInterests,
      userSkills,
      userEvidence,
      userGoals,
      userProjects,
      userSavedPathways,
      userSubmissions,
      userSavedOpps,
      userAchievements,
      userEvents,
      userNotifications,
    ] = await Promise.all([
      db.select().from(interests).where(eq(interests.userId, userId)).orderBy(desc(interests.createdAt)),
      db.select().from(skills).where(eq(skills.userId, userId)).orderBy(desc(skills.updatedAt)),
      db.select().from(skillEvidence).where(eq(skillEvidence.userId, userId)).orderBy(desc(skillEvidence.createdAt)),
      db.select().from(learningGoals).where(eq(learningGoals.userId, userId)).orderBy(desc(learningGoals.updatedAt)),
      db.select().from(projects).where(eq(projects.userId, userId)).orderBy(desc(projects.updatedAt)),
      db.select().from(savedPathways).where(eq(savedPathways.userId, userId)),
      db.select().from(challengeSubmissions).where(eq(challengeSubmissions.userId, userId)).orderBy(desc(challengeSubmissions.createdAt)),
      db.select().from(savedOpportunities).where(eq(savedOpportunities.userId, userId)),
      db.select().from(achievements).where(eq(achievements.userId, userId)).orderBy(desc(achievements.earnedAt)),
      db.select().from(growthEvents).where(eq(growthEvents.userId, userId)).orderBy(desc(growthEvents.createdAt)),
      db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt)),
    ]);

    return {
      user: userRow,
      profile: profile ?? null,
      privacy: privacy ?? null,
      interests: userInterests,
      skills: userSkills,
      skillEvidence: userEvidence,
      learningGoals: userGoals,
      projects: userProjects,
      savedPathways: userSavedPathways,
      challengeSubmissions: userSubmissions,
      savedOpportunities: userSavedOpps,
      achievements: userAchievements,
      growthEvents: userEvents,
      notifications: userNotifications,
    };
  } catch (error) {
    console.error('Failed to fetch user state:', error);
    throw new Error('Failed to load workspace data.', { cause: error });
  }
}

export async function buildAnonymizedAiContext(userId: number): Promise<UserGrowthContext> {
  const state = await getUserFullState(userId);
  const evidenceCounts = new Map<number, number>();
  for (const ev of state.skillEvidence) {
    evidenceCounts.set(ev.skillId, (evidenceCounts.get(ev.skillId) ?? 0) + 1);
  }

  return {
    headline: state.profile?.headline,
    currentFocus: state.profile?.currentFocus,
    learningPattern: state.profile?.learningPattern,
    targetDirection: state.profile?.targetDirection,
    interests: state.interests.map((i) => ({
      name: i.name,
      category: i.category,
      intensity: i.intensity,
    })),
    skills: state.skills.map((s) => ({
      name: s.name,
      category: s.category,
      proficiency: s.proficiency,
      verificationTier: s.verificationTier,
      evidenceCount: evidenceCounts.get(s.id) ?? 0,
    })),
    goals: state.learningGoals.map((g) => ({
      title: g.title,
      targetArea: g.targetArea,
      status: g.status,
      progressPct: g.progressPct,
    })),
    projects: state.projects.map((p) => ({
      title: p.title,
      domain: p.domain,
      status: p.status,
      skillsUsed: p.skillsUsed,
    })),
    simulationsCompleted: state.challengeSubmissions.length,
  };
}

export async function computePotentialDnaMetrics(userId: number) {
  const state = await getUserFullState(userId);
  const demonstratedCount = state.skills.filter(
    (s) => s.verificationTier === 'demonstrated' || s.verificationTier === 'verified'
  ).length;
  const totalSkills = state.skills.length;
  const completedGoals = state.learningGoals.filter((g) => g.status === 'completed').length;
  const activeProjects = state.projects.length;
  const simulations = state.challengeSubmissions.length;
  const interestsCount = state.interests.length;

  const normalize = (val: number, maxRef: number) =>
    Math.min(100, Math.round((val / Math.max(1, maxRef)) * 100));

  const dimensions = [
    {
      axis: 'Technical Depth',
      score: normalize(
        state.skills
          .filter((s) => ['Engineering', 'Data & AI', 'Security'].includes(s.category))
          .reduce((acc, s) => acc + s.proficiency, 0) +
          state.skillEvidence.length * 2,
        22
      ),
      evidenceBasis: `${state.skills.filter((s) => ['Engineering', 'Data & AI', 'Security'].includes(s.category)).length} technical skills & ${state.skillEvidence.length} evidence items`,
    },
    {
      axis: 'Applied Proof',
      score: normalize(demonstratedCount * 3 + state.skillEvidence.length * 2 + activeProjects * 3, 20),
      evidenceBasis: `${demonstratedCount}/${totalSkills || 0} skills backed by work samples`,
    },
    {
      axis: 'Problem Solving',
      score: normalize(simulations * 4 + activeProjects * 2 + (state.profile?.problemSolvingStyle ? 4 : 0), 18),
      evidenceBasis: `${simulations} simulation exercises & ${activeProjects} projects`,
    },
    {
      axis: 'Communication & Design',
      score: normalize(
        state.skills
          .filter((s) => ['Design', 'Leadership', 'Strategy'].includes(s.category))
          .reduce((acc, s) => acc + s.proficiency, 0) +
          (state.profile?.communicationStyle ? 4 : 0),
        16
      ),
      evidenceBasis: `${state.skills.filter((s) => ['Design', 'Leadership', 'Strategy'].includes(s.category)).length} design/strategy skills logged`,
    },
    {
      axis: 'Learning Momentum',
      score: normalize(state.learningGoals.length * 2 + completedGoals * 3 + state.growthEvents.length, 20),
      evidenceBasis: `${state.learningGoals.length} goals (${completedGoals} completed) & ${state.growthEvents.length} milestones`,
    },
    {
      axis: 'Exploration Breadth',
      score: normalize(interestsCount * 3 + state.savedPathways.length * 3, 18),
      evidenceBasis: `${interestsCount} curiosity areas & ${state.savedPathways.length} pathways explored`,
    },
  ];

  return dimensions;
}

export async function getCatalogData() {
  try {
    const [pathwaysList, challengesList, opportunitiesList] = await Promise.all([
      db.select().from(careerPathways).orderBy(careerPathways.id),
      db.select().from(challenges).orderBy(challenges.id),
      db.select().from(opportunities).orderBy(opportunities.id),
    ]);
    return {
      pathways: pathwaysList,
      challenges: challengesList,
      opportunities: opportunitiesList,
    };
  } catch (error) {
    console.error('Failed to fetch catalog data:', error);
    throw new Error('Failed to load ecosystem catalog.', { cause: error });
  }
}

export async function getCollaboratorUniverse(currentUserId: number) {
  try {
    const blocks = await db
      .select()
      .from(blockedUsers)
      .where(eq(blockedUsers.userId, currentUserId));
    const blockedIds = new Set(blocks.map((b) => b.blockedUserId));

    const groups = await db
      .select()
      .from(collaborationGroups)
      .where(eq(collaborationGroups.isPublic, true))
      .orderBy(desc(collaborationGroups.createdAt));

    const visibleGroups = groups.filter((g) => !blockedIds.has(g.creatorUserId));

    const memberships = await db.select().from(groupMemberships);
    const posts = await db
      .select({
        id: collaborationPosts.id,
        groupId: collaborationPosts.groupId,
        authorUserId: collaborationPosts.authorUserId,
        authorName: users.displayName,
        content: collaborationPosts.content,
        postType: collaborationPosts.postType,
        createdAt: collaborationPosts.createdAt,
      })
      .from(collaborationPosts)
      .innerJoin(users, eq(collaborationPosts.authorUserId, users.id))
      .orderBy(desc(collaborationPosts.createdAt));

    const peerRows = await db
      .select({
        id: users.id,
        displayName: users.displayName,
        role: users.role,
        headline: profiles.headline,
        currentFocus: profiles.currentFocus,
        visibility: privacyPreferences.profileVisibility,
      })
      .from(users)
      .leftJoin(profiles, eq(users.id, profiles.userId))
      .leftJoin(privacyPreferences, eq(users.id, privacyPreferences.userId))
      .where(ne(users.id, currentUserId));

    const visiblePeers = peerRows.filter(
      (p) => !blockedIds.has(p.id) && p.visibility !== 'private'
    );

    const peerSkills = await db
      .select({
        userId: skills.userId,
        name: skills.name,
        verificationTier: skills.verificationTier,
      })
      .from(skills);

    const peersWithSkills = visiblePeers.map((peer) => ({
      ...peer,
      skills: peerSkills.filter((s) => s.userId === peer.id).slice(0, 6),
    }));

    return {
      groups: visibleGroups.map((g) => ({
        ...g,
        memberCount: memberships.filter((m) => m.groupId === g.id).length,
        joined: memberships.some((m) => m.groupId === g.id && m.userId === currentUserId),
        posts: posts.filter(
          (p) => p.groupId === g.id && !blockedIds.has(p.authorUserId)
        ),
      })),
      peers: peersWithSkills,
      blockedUserIds: Array.from(blockedIds),
    };
  } catch (error) {
    console.error('Failed to fetch collaboration universe:', error);
    throw new Error('Failed to load collaboration space.', { cause: error });
  }
}

export async function getAdminOverview() {
  try {
    const [allUsers, allReports, allLogs, allOpps, allChallenges] = await Promise.all([
      db
        .select({
          id: users.id,
          email: users.email,
          displayName: users.displayName,
          role: users.role,
          onboardingCompleted: users.onboardingCompleted,
          createdAt: users.createdAt,
        })
        .from(users)
        .orderBy(desc(users.createdAt)),
      db.select().from(safetyReports).orderBy(desc(safetyReports.createdAt)),
      db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(50),
      db.select().from(opportunities).orderBy(desc(opportunities.createdAt)),
      db.select().from(challenges).orderBy(desc(challenges.createdAt)),
    ]);

    return {
      users: allUsers,
      reports: allReports,
      auditLogs: allLogs,
      opportunitiesCount: allOpps.length,
      challengesCount: allChallenges.length,
    };
  } catch (error) {
    console.error('Admin overview failed:', error);
    throw new Error('Failed to load administration overview.', { cause: error });
  }
}
