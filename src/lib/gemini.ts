import { GoogleGenAI, Type } from '@google/genai';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export function isAiConfigured(): boolean {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  return Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');
}

export interface UserGrowthContext {
  headline?: string | null;
  currentFocus?: string | null;
  learningPattern?: string | null;
  targetDirection?: string | null;
  interests: Array<{ name: string; category: string; intensity: number }>;
  skills: Array<{
    name: string;
    category: string;
    proficiency: number;
    verificationTier: string;
    evidenceCount: number;
  }>;
  goals: Array<{ title: string; targetArea: string; status: string; progressPct: number }>;
  projects: Array<{ title: string; domain: string; status: string; skillsUsed: string }>;
  simulationsCompleted: number;
}

export async function generatePotentialInsights(ctx: UserGrowthContext) {
  const ai = getAiClient();
  if (!ai) {
    throw new Error('AI_NOT_CONFIGURED');
  }

  const prompt = `Analyze this learner's authorized platform profile (no personal identifiers included) and generate evidence-based human potential insights.
Never label potential as fixed or make psychological diagnoses. Ground every suggestion in their actual skills, verification tiers, interests, goals, and projects.

Profile Context:
${JSON.stringify(ctx)}`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction:
        'You are VYORA Personal Growth Intelligence. Be specific, constructive, and grounded strictly in the provided evidence. Avoid vague motivational cliches. Remind users that AI recommendations are exploratory suggestions, not guaranteed outcomes.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          potentialNarrative: { type: Type.STRING },
          emergingStrengths: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          explorationZones: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          evidenceGaps: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          recommendedNextStep: { type: Type.STRING },
          suggestedProjects: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                rationale: { type: Type.STRING },
                skillsBuilt: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['title', 'rationale', 'skillsBuilt'],
            },
          },
          disclaimer: { type: Type.STRING },
        },
        required: [
          'potentialNarrative',
          'emergingStrengths',
          'explorationZones',
          'evidenceGaps',
          'recommendedNextStep',
          'suggestedProjects',
          'disclaimer',
        ],
      },
    },
  });

  return JSON.parse((response.text ?? '{}').trim());
}

export async function generateRoadmapFromOnboarding(ctx: UserGrowthContext) {
  const ai = getAiClient();
  if (!ai) {
    throw new Error('AI_NOT_CONFIGURED');
  }

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Create a realistic 4-step initial development roadmap for a learner with this context:\n${JSON.stringify(ctx)}`,
    config: {
      systemInstruction:
        'Generate concrete, realistic skill-building milestones and one practical starter project. Do not promise employment or make fixed capability claims.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          milestones: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                targetArea: { type: Type.STRING },
                nextStep: { type: Type.STRING },
              },
              required: ['title', 'targetArea', 'nextStep'],
            },
          },
          disclaimer: { type: Type.STRING },
        },
        required: ['summary', 'milestones', 'disclaimer'],
      },
    },
  });

  return JSON.parse((response.text ?? '{}').trim());
}

export async function evaluateSimulationSubmission(params: {
  challengeTitle: string;
  discipline: string;
  scenarioBrief: string;
  evaluationCriteria: string[];
  submissionContent: string;
}) {
  const ai = getAiClient();
  if (!ai) {
    throw new Error('AI_NOT_CONFIGURED');
  }

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Evaluate this simulated practice assignment submission against the stated criteria.
Title: ${params.challengeTitle} (${params.discipline})
Scenario: ${params.scenarioBrief}
Criteria: ${params.evaluationCriteria.join('; ')}
Submission:
${params.submissionContent}`,
    config: {
      systemInstruction:
        'Provide constructive, concrete, criterion-referenced feedback for a simulated practice exercise. Never present a simulation score as an official credential or employment qualification.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          feedbackSummary: { type: Type.STRING },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
          suggestedNextChallengeFocus: { type: Type.STRING },
        },
        required: [
          'feedbackSummary',
          'strengths',
          'improvements',
          'suggestedNextChallengeFocus',
        ],
      },
    },
  });

  return JSON.parse((response.text ?? '{}').trim());
}

export async function explainOpportunityRelevance(params: {
  opportunityTitle: string;
  organization: string;
  requiredSkills: string[];
  userContext: UserGrowthContext;
}) {
  const ai = getAiClient();
  if (!ai) {
    throw new Error('AI_NOT_CONFIGURED');
  }

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Explain how this opportunity aligns with the user's demonstrated and self-reported skills, and what evidence they should prepare before applying.
Opportunity: ${params.opportunityTitle} at ${params.organization}
Required Skills: ${params.requiredSkills.join(', ')}
User Context: ${JSON.stringify(params.userContext)}`,
    config: {
      systemInstruction:
        'Be honest about readiness gaps and distinguish demonstrated skills from self-reported skills. Note that AI relevance analysis is advisory only.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          alignmentSummary: { type: Type.STRING },
          matchedSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          gapsToClose: { type: Type.ARRAY, items: { type: Type.STRING } },
          preparationAction: { type: Type.STRING },
        },
        required: [
          'alignmentSummary',
          'matchedSkills',
          'gapsToClose',
          'preparationAction',
        ],
      },
    },
  });

  return JSON.parse((response.text ?? '{}').trim());
}

export async function askGrowthAssistant(params: {
  question: string;
  userContext: UserGrowthContext;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
}) {
  const ai = getAiClient();
  if (!ai) {
    throw new Error('AI_NOT_CONFIGURED');
  }

  const conversationSnippet = params.history
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'User' : 'VYORA Assistant'}: ${m.content}`)
    .join('\n');

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Authorized User Growth Context (anonymized, no PII):
${JSON.stringify(params.userContext)}

Recent Conversation:
${conversationSnippet}

Current Question:
${params.question}`,
    config: {
      systemInstruction:
        'You are VYORA Personal Growth Intelligence. Give concrete, evidence-based guidance on skill gaps, project ideas, prioritizing learning goals, and portfolio evidence. Do not use generic motivational fluff. Explicitly distinguish self-reported skills from demonstrated or verified skills when relevant. Remind the user that suggestions are advisory.',
    },
  });

  return {
    reply:
      response.text?.trim() ||
      'Unable to generate a structured response right now. Please refine your question.',
    advisoryNote:
      'AI guidance is an exploratory recommendation based on your platform profile and not a guaranteed outcome.',
  };
}
