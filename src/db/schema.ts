import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull(),
  photoUrl: text('photo_url'),
  role: text('role').notNull().default('member'),
  onboardingCompleted: boolean('onboarding_completed').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const profiles = pgTable('profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  headline: text('headline'),
  bio: text('bio'),
  location: text('location'),
  currentFocus: text('current_focus'),
  learningPattern: text('learning_pattern'),
  problemSolvingStyle: text('problem_solving_style'),
  communicationStyle: text('communication_style'),
  targetDirection: text('target_direction'),
  potentialSummary: text('potential_summary'),
  potentialDimensionsJson: text('potential_dimensions_json'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const interests = pgTable(
  'interests',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    name: text('name').notNull(),
    category: text('category').notNull(),
    intensity: integer('intensity').notNull().default(3),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('interests_user_idx').on(table.userId)]
);

export const skills = pgTable(
  'skills',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    name: text('name').notNull(),
    category: text('category').notNull(),
    proficiency: integer('proficiency').notNull().default(2),
    verificationTier: text('verification_tier').notNull().default('self_reported'),
    notes: text('notes'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('skills_user_idx').on(table.userId)]
);

export const skillEvidence = pgTable(
  'skill_evidence',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    skillId: integer('skill_id')
      .references(() => skills.id, { onDelete: 'cascade' })
      .notNull(),
    title: text('title').notNull(),
    evidenceType: text('evidence_type').notNull(),
    summary: text('summary').notNull(),
    artifactUrl: text('artifact_url'),
    codeOrWorkSample: text('code_or_work_sample'),
    verificationStatus: text('verification_status').notNull().default('demonstrated'),
    verifierNote: text('verifier_note'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('skill_evidence_user_idx').on(table.userId),
    index('skill_evidence_skill_idx').on(table.skillId),
  ]
);

export const learningGoals = pgTable(
  'learning_goals',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    title: text('title').notNull(),
    targetArea: text('target_area').notNull(),
    status: text('status').notNull().default('active'),
    progressPct: integer('progress_pct').notNull().default(0),
    targetDate: text('target_date'),
    nextStep: text('next_step'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('learning_goals_user_idx').on(table.userId)]
);

export const projects = pgTable(
  'projects',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    domain: text('domain').notNull(),
    status: text('status').notNull().default('in_progress'),
    repoOrDemoUrl: text('repo_or_demo_url'),
    skillsUsed: text('skills_used').notNull(),
    outcomeSummary: text('outcome_summary'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('projects_user_idx').on(table.userId)]
);

export const careerPathways = pgTable('career_pathways', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  cluster: text('cluster').notNull(),
  overview: text('overview').notNull(),
  requiredSkillsJson: text('required_skills_json').notNull(),
  learningActivitiesJson: text('learning_activities_json').notNull(),
  projectSuggestionsJson: text('project_suggestions_json').notNull(),
  experienceNotes: text('experience_notes').notNull(),
  industryTrends: text('industry_trends').notNull(),
  progressionRoutesJson: text('progression_routes_json').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const savedPathways = pgTable(
  'saved_pathways',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    pathwayId: integer('pathway_id')
      .references(() => careerPathways.id, { onDelete: 'cascade' })
      .notNull(),
    readinessNote: text('readiness_note'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('saved_pathways_user_pathway_idx').on(table.userId, table.pathwayId),
  ]
);

export const challenges = pgTable('challenges', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  discipline: text('discipline').notNull(),
  difficulty: text('difficulty').notNull(),
  estimatedMinutes: integer('estimated_minutes').notNull(),
  scenarioBrief: text('scenario_brief').notNull(),
  taskInstructions: text('task_instructions').notNull(),
  evaluationCriteriaJson: text('evaluation_criteria_json').notNull(),
  targetSkillsJson: text('target_skills_json').notNull(),
  isSimulation: boolean('is_simulation').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const challengeSubmissions = pgTable(
  'challenge_submissions',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    challengeId: integer('challenge_id')
      .references(() => challenges.id, { onDelete: 'cascade' })
      .notNull(),
    submissionContent: text('submission_content').notNull(),
    artifactUrl: text('artifact_url'),
    status: text('status').notNull().default('submitted'),
    feedbackSummary: text('feedback_summary'),
    strengthsJson: text('strengths_json'),
    improvementsJson: text('improvements_json'),
    isSimulationLabel: text('is_simulation_label')
      .notNull()
      .default('Simulated Practice Assignment'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('challenge_submissions_user_idx').on(table.userId),
    index('challenge_submissions_challenge_idx').on(table.challengeId),
  ]
);

export const opportunities = pgTable('opportunities', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  organization: text('organization').notNull(),
  opportunityType: text('opportunity_type').notNull(),
  description: text('description').notNull(),
  requiredSkillsJson: text('required_skills_json').notNull(),
  eligibility: text('eligibility').notNull(),
  deadline: text('deadline'),
  sourceUrl: text('source_url').notNull(),
  verificationStatus: text('verification_status').notNull().default('sample_reference'),
  isSampleData: boolean('is_sample_data').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const savedOpportunities = pgTable(
  'saved_opportunities',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    opportunityId: integer('opportunity_id')
      .references(() => opportunities.id, { onDelete: 'cascade' })
      .notNull(),
    status: text('status').notNull().default('saved'),
    personalNotes: text('personal_notes'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('saved_opportunities_user_opp_idx').on(table.userId, table.opportunityId),
  ]
);

export const achievements = pgTable(
  'achievements',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    title: text('title').notNull(),
    category: text('category').notNull(),
    description: text('description').notNull(),
    earnedAt: timestamp('earned_at').defaultNow().notNull(),
  },
  (table) => [index('achievements_user_idx').on(table.userId)]
);

export const growthEvents = pgTable(
  'growth_events',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    eventType: text('event_type').notNull(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    stage: text('stage').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('growth_events_user_idx').on(table.userId)]
);

export const collaborationGroups = pgTable('collaboration_groups', {
  id: serial('id').primaryKey(),
  creatorUserId: integer('creator_user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  focusArea: text('focus_area').notNull(),
  description: text('description').notNull(),
  neededSkillsJson: text('needed_skills_json').notNull(),
  groupType: text('group_type').notNull(),
  isPublic: boolean('is_public').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const groupMemberships = pgTable(
  'group_memberships',
  {
    id: serial('id').primaryKey(),
    groupId: integer('group_id')
      .references(() => collaborationGroups.id, { onDelete: 'cascade' })
      .notNull(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    role: text('role').notNull().default('member'),
    joinedAt: timestamp('joined_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('group_membership_unique_idx').on(table.groupId, table.userId)]
);

export const collaborationPosts = pgTable(
  'collaboration_posts',
  {
    id: serial('id').primaryKey(),
    groupId: integer('group_id')
      .references(() => collaborationGroups.id, { onDelete: 'cascade' })
      .notNull(),
    authorUserId: integer('author_user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    content: text('content').notNull(),
    postType: text('post_type').notNull().default('update'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('collab_posts_group_idx').on(table.groupId)]
);

export const safetyReports = pgTable('safety_reports', {
  id: serial('id').primaryKey(),
  reporterUserId: integer('reporter_user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  targetType: text('target_type').notNull(),
  targetId: integer('target_id').notNull(),
  reason: text('reason').notNull(),
  details: text('details'),
  status: text('status').notNull().default('open'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const blockedUsers = pgTable(
  'blocked_users',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    blockedUserId: integer('blocked_user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('blocked_users_pair_idx').on(table.userId, table.blockedUserId)]
);

export const notifications = pgTable(
  'notifications',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    title: text('title').notNull(),
    message: text('message').notNull(),
    category: text('category').notNull(),
    isRead: boolean('is_read').notNull().default(false),
    actionUrl: text('action_url'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('notifications_user_idx').on(table.userId)]
);

export const privacyPreferences = pgTable('privacy_preferences', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  profileVisibility: text('profile_visibility').notNull().default('collaborators'),
  showSkillEvidence: boolean('show_skill_evidence').notNull().default(true),
  allowMentorRequests: boolean('allow_mentor_requests').notNull().default(true),
  allowAiInsights: boolean('allow_ai_insights').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: serial('id').primaryKey(),
    actorUserId: integer('actor_user_id').references(() => users.id, { onDelete: 'set null' }),
    actorEmail: text('actor_email'),
    action: text('action').notNull(),
    resourceType: text('resource_type').notNull(),
    resourceId: text('resource_id'),
    metadataJson: text('metadata_json'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('audit_logs_actor_idx').on(table.actorUserId)]
);

export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(profiles, { fields: [users.id], references: [profiles.userId] }),
  privacyPreference: one(privacyPreferences, {
    fields: [users.id],
    references: [privacyPreferences.userId],
  }),
  interests: many(interests),
  skills: many(skills),
  skillEvidence: many(skillEvidence),
  learningGoals: many(learningGoals),
  projects: many(projects),
  savedPathways: many(savedPathways),
  challengeSubmissions: many(challengeSubmissions),
  savedOpportunities: many(savedOpportunities),
  achievements: many(achievements),
  growthEvents: many(growthEvents),
  notifications: many(notifications),
}));

export const skillsRelations = relations(skills, ({ one, many }) => ({
  user: one(users, { fields: [skills.userId], references: [users.id] }),
  evidence: many(skillEvidence),
}));

export const skillEvidenceRelations = relations(skillEvidence, ({ one }) => ({
  user: one(users, { fields: [skillEvidence.userId], references: [users.id] }),
  skill: one(skills, { fields: [skillEvidence.skillId], references: [skills.id] }),
}));
