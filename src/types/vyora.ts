export interface VyoraUser {
  id: number;
  uid: string;
  email: string;
  displayName: string;
  photoUrl: string | null;
  role: 'member' | 'mentor' | 'admin' | string;
  onboardingCompleted: boolean;
  createdAt: string;
}

export interface VyoraProfile {
  id: number;
  userId: number;
  headline: string | null;
  bio: string | null;
  location: string | null;
  currentFocus: string | null;
  learningPattern: string | null;
  problemSolvingStyle: string | null;
  communicationStyle: string | null;
  targetDirection: string | null;
  potentialSummary: string | null;
  potentialDimensionsJson: string | null;
}

export interface PrivacyPreference {
  id: number;
  userId: number;
  profileVisibility: 'private' | 'collaborators' | 'public';
  showSkillEvidence: boolean;
  allowMentorRequests: boolean;
  allowAiInsights: boolean;
}

export interface UserInterest {
  id: number;
  name: string;
  category: string;
  intensity: number;
  createdAt: string;
}

export interface UserSkill {
  id: number;
  name: string;
  category: string;
  proficiency: number;
  verificationTier: 'self_reported' | 'demonstrated' | 'verified';
  notes: string | null;
  createdAt: string;
}

export interface SkillEvidenceItem {
  id: number;
  skillId: number;
  title: string;
  evidenceType: string;
  summary: string;
  artifactUrl: string | null;
  codeOrWorkSample: string | null;
  verificationStatus: 'demonstrated' | 'verified';
  verifierNote: string | null;
  createdAt: string;
}

export interface LearningGoal {
  id: number;
  title: string;
  targetArea: string;
  status: string;
  progressPct: number;
  targetDate: string | null;
  nextStep: string | null;
  createdAt: string;
}

export interface ProjectItem {
  id: number;
  title: string;
  description: string;
  domain: string;
  status: string;
  repoOrDemoUrl: string | null;
  skillsUsed: string;
  outcomeSummary: string | null;
  createdAt: string;
}

export interface CareerPathway {
  id: number;
  slug: string;
  title: string;
  cluster: string;
  overview: string;
  requiredSkillsJson: string;
  learningActivitiesJson: string;
  projectSuggestionsJson: string;
  experienceNotes: string;
  industryTrends: string;
  progressionRoutesJson: string;
}

export interface SimulationChallenge {
  id: number;
  slug: string;
  title: string;
  discipline: string;
  difficulty: string;
  estimatedMinutes: number;
  scenarioBrief: string;
  taskInstructions: string;
  evaluationCriteriaJson: string;
  targetSkillsJson: string;
  isSimulation: boolean;
}

export interface ChallengeSubmission {
  id: number;
  challengeId: number;
  submissionContent: string;
  artifactUrl: string | null;
  status: string;
  feedbackSummary: string | null;
  strengthsJson: string | null;
  improvementsJson: string | null;
  isSimulationLabel: string;
  createdAt: string;
}

export interface OpportunityItem {
  id: number;
  title: string;
  organization: string;
  opportunityType: string;
  description: string;
  requiredSkillsJson: string;
  eligibility: string;
  deadline: string | null;
  sourceUrl: string;
  verificationStatus: string;
  isSampleData: boolean;
}

export interface SavedOpportunityItem {
  id: number;
  opportunityId: number;
  status: string;
  personalNotes: string | null;
  createdAt: string;
}

export interface AchievementItem {
  id: number;
  title: string;
  category: string;
  description: string;
  earnedAt: string;
}

export interface GrowthEventItem {
  id: number;
  eventType: string;
  title: string;
  description: string;
  stage: string;
  createdAt: string;
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  category: string;
  isRead: boolean;
  actionUrl: string | null;
  createdAt: string;
}

export interface PotentialDimension {
  axis: string;
  score: number;
  evidenceBasis: string;
}

export interface WorkspaceState {
  user: VyoraUser;
  profile: VyoraProfile | null;
  privacy: PrivacyPreference | null;
  interests: UserInterest[];
  skills: UserSkill[];
  skillEvidence: SkillEvidenceItem[];
  learningGoals: LearningGoal[];
  projects: ProjectItem[];
  savedPathways: Array<{ id: number; pathwayId: number; readinessNote: string | null }>;
  challengeSubmissions: ChallengeSubmission[];
  savedOpportunities: SavedOpportunityItem[];
  achievements: AchievementItem[];
  growthEvents: GrowthEventItem[];
  notifications: NotificationItem[];
  dnaDimensions: PotentialDimension[];
  aiConfigured: boolean;
}

export interface CatalogData {
  pathways: CareerPathway[];
  challenges: SimulationChallenge[];
  opportunities: OpportunityItem[];
}
