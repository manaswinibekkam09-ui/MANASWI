import { count } from 'drizzle-orm';
import { db } from './index.ts';
import { careerPathways, challenges, opportunities } from './schema.ts';

let catalogSeeded = false;

export async function ensureCatalogSeeded() {
  if (catalogSeeded) return;
  try {
    const [pathwayCount] = await db.select({ value: count() }).from(careerPathways);
    if ((pathwayCount?.value ?? 0) === 0) {
      await db.insert(careerPathways).values([
        {
          slug: 'ai-product-engineer',
          title: 'AI Product Engineer',
          cluster: 'Engineering & Applied AI',
          overview:
            'Design and ship end-to-end software products powered by structured LLM workflows, evaluation pipelines, and reliable backend systems.',
          requiredSkillsJson: JSON.stringify([
            'TypeScript',
            'System Architecture',
            'Structured Prompt Design',
            'PostgreSQL',
            'API Security',
            'Product Thinking',
          ]),
          learningActivitiesJson: JSON.stringify([
            'Build an evaluation harness measuring structured JSON reliability across 25 test cases',
            'Implement server-side rate limiting and input validation around AI endpoints',
            'Study latency-budgeted streaming UX patterns',
          ]),
          projectSuggestionsJson: JSON.stringify([
            'Document Intelligence Pipeline with Source Citations',
            'Interactive Rubric Feedback Engine for Peer Code Reviews',
          ]),
          experienceNotes:
            'Teams look for shipped full-stack projects with measurable evaluation metrics rather than prompt-only notebooks.',
          industryTrends:
            'Rapid shift toward deterministic tool-calling, server-side orchestration, and verifiable safety guardrails.',
          progressionRoutesJson: JSON.stringify([
            'Full-Stack Developer',
            'AI Product Engineer',
            'Staff Applied AI Architect',
          ]),
        },
        {
          slug: 'human-centered-systems-designer',
          title: 'Human-Centered Systems Designer',
          cluster: 'Design & Product',
          overview:
            'Translate complex workflows and data-dense environments into accessible, crisp, high-trust interfaces backed by usability testing.',
          requiredSkillsJson: JSON.stringify([
            'UI Architecture',
            'Design Systems',
            'Accessibility (WCAG AA)',
            'Information Hierarchy',
            'Interactive Prototyping',
            'User Research',
          ]),
          learningActivitiesJson: JSON.stringify([
            'Conduct a 5-user task completion audit on an enterprise workflow',
            'Build a token-driven accessible component library in Tailwind CSS',
            'Document keyboard navigation and reduced-motion states',
          ]),
          projectSuggestionsJson: JSON.stringify([
            'Multi-Stage Diagnostic Workflow Redesign Case Study',
            'Accessible Data Visualization System for High-Density Metrics',
          ]),
          experienceNotes:
            'Case studies that demonstrate trade-offs, edge cases, and accessibility audits carry the strongest proof.',
          industryTrends:
            'Growing demand for designers who understand AI uncertainty UX, progressive disclosure, and production code constraints.',
          progressionRoutesJson: JSON.stringify([
            'Product Designer',
            'Systems Designer',
            'Principal Design Technologist',
          ]),
        },
        {
          slug: 'cybersecurity-resilience-engineer',
          title: 'Cybersecurity & Resilience Engineer',
          cluster: 'Security & Infrastructure',
          overview:
            'Architect authentication boundaries, threat models, data privacy controls, and resilient cloud services that withstand real-world attacks.',
          requiredSkillsJson: JSON.stringify([
            'Threat Modeling',
            'Authentication & RBAC',
            'SQL & XSS Defense',
            'Network & API Security',
            'Audit Logging',
            'Linux & Cloud Ops',
          ]),
          learningActivitiesJson: JSON.stringify([
            'Perform an OWASP Top 10 threat model on a multi-tenant web application',
            'Implement parameterized database access and token-verified endpoints',
            'Design privacy-preserving data export and deletion workflows',
          ]),
          projectSuggestionsJson: JSON.stringify([
            'Zero-Trust API Gateway Policy Simulator',
            'Automated Dependency & Secret Boundary Auditor',
          ]),
          experienceNotes:
            'Demonstrated vulnerability remediation write-ups and reproducible security architectures outweigh generic certificates.',
          industryTrends:
            'AI-assisted codebases require stricter server-side boundary verification, supply-chain auditing, and privacy compliance.',
          progressionRoutesJson: JSON.stringify([
            'Security Analyst',
            'Application Security Engineer',
            'Security Architect',
          ]),
        },
        {
          slug: 'applied-data-decision-scientist',
          title: 'Applied Data & Decision Scientist',
          cluster: 'Data & Strategy',
          overview:
            'Turn messy operational datasets into calibrated forecasts, causal experiments, and clear strategic recommendations for leadership.',
          requiredSkillsJson: JSON.stringify([
            'SQL & Data Modeling',
            'Statistical Reasoning',
            'Experiment Design',
            'Data Visualization',
            'Python or TypeScript',
            'Executive Communication',
          ]),
          learningActivitiesJson: JSON.stringify([
            'Design an A/B test plan including sample size, guardrail metrics, and bias checks',
            'Write reproducible SQL cohort retention analyses',
            'Present an analytical memo translating findings into concrete trade-offs',
          ]),
          projectSuggestionsJson: JSON.stringify([
            'Cohort Drop-off Diagnostic & Intervention Model',
            'Public Dataset Reliability & Bias Audit Report',
          ]),
          experienceNotes:
            'Strongest evidence combines clean SQL transformations with crisp decision memos explaining limitations.',
          industryTrends:
            'Organizations prioritize causal clarity, data governance, and decision impact over isolated model accuracy.',
          progressionRoutesJson: JSON.stringify([
            'Data Analyst',
            'Decision Scientist',
            'Head of Analytics Strategy',
          ]),
        },
        {
          slug: 'technical-product-strategist',
          title: 'Technical Product Strategist',
          cluster: 'Strategy & Venture Building',
          overview:
            'Bridge engineering feasibility, customer discovery, and business economics to define what gets built and why it wins.',
          requiredSkillsJson: JSON.stringify([
            'Product Discovery',
            'Business Case Modeling',
            'Technical Literacy',
            'Prioritization Frameworks',
            'Go-to-Market Strategy',
            'Stakeholder Alignment',
          ]),
          learningActivitiesJson: JSON.stringify([
            'Write a 2-page product requirements document with explicit non-goals and success metrics',
            'Analyze unit economics and adoption bottlenecks for an emerging software category',
            'Lead a cross-functional sprint scope negotiation simulation',
          ]),
          projectSuggestionsJson: JSON.stringify([
            '0-to-1 Market Entry Brief with Technical Architecture Trade-offs',
            'Pricing & Packaging Experiment Case Study',
          ]),
          experienceNotes:
            'Decision logs showing how you killed weak ideas or navigated engineering constraints demonstrate true seniority.',
          industryTrends:
            'Lean AI-native teams value product leaders who can prototype, validate assumptions quickly, and measure real retention.',
          progressionRoutesJson: JSON.stringify([
            'Associate Product Manager',
            'Technical Product Manager',
            'VP of Product Strategy',
          ]),
        },
      ]);
    }

    const [challengeCount] = await db.select({ value: count() }).from(challenges);
    if ((challengeCount?.value ?? 0) === 0) {
      await db.insert(challenges).values([
        {
          slug: 'sim-rate-limiter-incident',
          title: 'Mitigate an API Burst & Token Abuse Incident',
          discipline: 'Software Engineering',
          difficulty: 'Intermediate',
          estimatedMinutes: 35,
          scenarioBrief:
            'Simulated Practice Assignment: A multi-tenant SaaS endpoint wrapping an external AI service is experiencing 429 upstream errors and unexpected latency spikes from automated burst traffic.',
          taskInstructions:
            'Design a concrete mitigation plan and write pseudocode or TypeScript middleware covering: (1) per-user sliding-window rate limiting, (2) input payload size caps, (3) graceful 429/503 error responses without leaking stack traces, and (4) observability metrics you would track.',
          evaluationCriteriaJson: JSON.stringify([
            'Identifies per-user and per-IP rate boundaries cleanly',
            'Handles upstream failure gracefully without exposing secrets or raw stack traces',
            'Balances user experience with abuse prevention',
          ]),
          targetSkillsJson: JSON.stringify([
            'API Security',
            'System Architecture',
            'TypeScript',
          ]),
          isSimulation: true,
        },
        {
          slug: 'sim-complex-onboarding-ux',
          title: 'Redesign a High-Dropoff Multi-Step Onboarding Flow',
          discipline: 'UI/UX Design',
          difficulty: 'Foundational',
          estimatedMinutes: 30,
          scenarioBrief:
            'Simulated Practice Assignment: 54% of new users abandon a 7-step skills platform onboarding flow at Step 4 because they feel overwhelmed by mandatory forms.',
          taskInstructions:
            'Outline a redesigned user flow specifying: (1) progressive disclosure rules, (2) which fields become optional or skippable, (3) accessible keyboard/focus behavior, and (4) how you would validate that completion improves without sacrificing profile quality.',
          evaluationCriteriaJson: JSON.stringify([
            'Reduces cognitive load with clear optional/skip paths',
            'Addresses WCAG keyboard accessibility and contrast',
            'Defines measurable validation criteria',
          ]),
          targetSkillsJson: JSON.stringify([
            'UI Architecture',
            'User Research',
            'Accessibility (WCAG AA)',
          ]),
          isSimulation: true,
        },
        {
          slug: 'sim-market-expansion-case',
          title: 'Evaluate B2B vs. University Ecosystem Launch Strategy',
          discipline: 'Business Case',
          difficulty: 'Intermediate',
          estimatedMinutes: 40,
          scenarioBrief:
            'Simulated Practice Assignment: An early-stage skills verification platform has 12 months of runway and must choose whether to focus initial distribution on university career labs or mid-market engineering teams.',
          taskInstructions:
            'Write a structured decision memo covering: (1) customer acquisition cycle and unit economics assumptions, (2) proof-of-value milestones for the first 90 days, (3) top 3 risks of your chosen path, and (4) explicit criteria that would trigger a pivot.',
          evaluationCriteriaJson: JSON.stringify([
            'Uses clear comparative logic rather than generic claims',
            'Identifies concrete 90-day validation metrics',
            'Names realistic operational risks and mitigation steps',
          ]),
          targetSkillsJson: JSON.stringify([
            'Business Case Modeling',
            'Go-to-Market Strategy',
            'Prioritization Frameworks',
          ]),
          isSimulation: true,
        },
        {
          slug: 'sim-data-retention-anomaly',
          title: 'Diagnose a Sudden Cohort Retention Divergence',
          discipline: 'Data Interpretation',
          difficulty: 'Advanced',
          estimatedMinutes: 45,
          scenarioBrief:
            'Simulated Practice Assignment: Week-4 retention dropped from 41% to 26% exclusively among mobile signups following a recent navigation update, while desktop retention remained steady at 44%.',
          taskInstructions:
            'Formulate 3 testable hypotheses, specify the exact funnel events and segmentation queries you would inspect to isolate the cause, explain potential confounding variables, and propose a staged rollout fix.',
          evaluationCriteriaJson: JSON.stringify([
            'Separates instrumentation bugs from genuine UX regressions',
            'Applies cohort segmentation and confounding control',
            'Proposes an actionable verification plan',
          ]),
          targetSkillsJson: JSON.stringify([
            'SQL & Data Modeling',
            'Experiment Design',
            'Statistical Reasoning',
          ]),
          isSimulation: true,
        },
        {
          slug: 'sim-gtm-positioning-brief',
          title: 'Craft an Evidence-First Developer Product Positioning Strategy',
          discipline: 'Marketing Strategy',
          difficulty: 'Foundational',
          estimatedMinutes: 30,
          scenarioBrief:
            'Simulated Practice Assignment: You are launching an open-source security scanner for TypeScript APIs in a crowded market filled with hyperbolic AI claims.',
          taskInstructions:
            'Draft a positioning brief detailing: (1) primary developer persona and pain point, (2) verifiable proof assets instead of hype claims, (3) 3 distribution channels tailored to technical buyers, and (4) a 30-day launch experiment.',
          evaluationCriteriaJson: JSON.stringify([
            'Avoids buzzwords and anchors on concrete developer workflow pain',
            'Aligns proof artifacts with technical skepticism',
            'Selects realistic, measurable launch channels',
          ]),
          targetSkillsJson: JSON.stringify([
            'Go-to-Market Strategy',
            'Executive Communication',
            'Product Discovery',
          ]),
          isSimulation: true,
        },
        {
          slug: 'sim-cross-functional-triage',
          title: 'Resolve a Scope Conflict Before a Production Release',
          discipline: 'Team Collaboration',
          difficulty: 'Intermediate',
          estimatedMinutes: 35,
          scenarioBrief:
            'Simulated Practice Assignment: Two days before launch, Security flags a missing authorization check while Product insists on keeping the release date for a partner demo and Design requests a layout polish.',
          taskInstructions:
            'Draft a calm, constructive team alignment plan: (1) non-negotiable security gates vs. deferrable polish, (2) task ownership across engineering, security, and design, (3) transparent stakeholder communication script, and (4) post-launch follow-up.',
          evaluationCriteriaJson: JSON.stringify([
            'Never compromises mandatory security boundaries for demo speed',
            'Structures clear ownership and realistic trade-offs',
            'Demonstrates constructive, blame-free communication',
          ]),
          targetSkillsJson: JSON.stringify([
            'Stakeholder Alignment',
            'Threat Modeling',
            'Technical Literacy',
          ]),
          isSimulation: true,
        },
      ]);
    }

    const [oppCount] = await db.select({ value: count() }).from(opportunities);
    if ((oppCount?.value ?? 0) === 0) {
      await db.insert(opportunities).values([
        {
          title: 'Google Summer of Code (Open Source Contributor Program)',
          organization: 'Google Open Source',
          opportunityType: 'Internship',
          description:
            'Sample Reference Listing: Global program pairing contributors with open-source organizations for mentored software engineering projects. Verify current cycle dates and participating organizations directly on the official portal.',
          requiredSkillsJson: JSON.stringify([
            'TypeScript',
            'System Architecture',
            'Git & Open Source Collaboration',
          ]),
          eligibility: 'Open to eligible global contributors 18+ per official program rules.',
          deadline: 'Check official portal for annual cycle',
          sourceUrl: 'https://summerofcode.withgoogle.com/',
          verificationStatus: 'sample_reference',
          isSampleData: true,
        },
        {
          title: 'MLH Fellowship (Software Engineering & Production Tracks)',
          organization: 'Major League Hacking',
          opportunityType: 'Mentorship',
          description:
            'Sample Reference Listing: Remote, team-based fellowship focused on shipping real open-source contributions with structured mentorship. Confirm cohort eligibility and deadlines on the official MLH site.',
          requiredSkillsJson: JSON.stringify([
            'TypeScript',
            'API Security',
            'Collaboration',
          ]),
          eligibility: 'Students and aspiring technologists meeting MLH cohort criteria.',
          deadline: 'Rolling seasonal cohorts — verify portal',
          sourceUrl: 'https://fellowship.mlh.io/',
          verificationStatus: 'sample_reference',
          isSampleData: true,
        },
        {
          title: 'OWASP Open Source Application Security Projects',
          organization: 'OWASP Foundation',
          opportunityType: 'Collaborative Project',
          description:
            'Sample Reference Listing: Contribute documentation, threat-modeling guides, or security tooling improvements to global open-source application security initiatives.',
          requiredSkillsJson: JSON.stringify([
            'Threat Modeling',
            'SQL & XSS Defense',
            'Authentication & RBAC',
          ]),
          eligibility: 'Open to security practitioners, engineers, and learners worldwide.',
          deadline: 'Ongoing open contribution',
          sourceUrl: 'https://owasp.org/projects/',
          verificationStatus: 'sample_reference',
          isSampleData: true,
        },
        {
          title: 'Kaggle Featured Data Science & ML Competitions',
          organization: 'Kaggle',
          opportunityType: 'Competition',
          description:
            'Sample Reference Listing: Applied data modeling, evaluation, and reproducible notebook competitions across tabular, NLP, and forecasting domains.',
          requiredSkillsJson: JSON.stringify([
            'SQL & Data Modeling',
            'Statistical Reasoning',
            'Experiment Design',
          ]),
          eligibility: 'Open to registered participants subject to individual competition rules.',
          deadline: 'Varies by active competition',
          sourceUrl: 'https://www.kaggle.com/competitions',
          verificationStatus: 'sample_reference',
          isSampleData: true,
        },
        {
          title: 'W3C Web Accessibility Initiative (WAI) Community Participation',
          organization: 'W3C WAI',
          opportunityType: 'Research',
          description:
            'Sample Reference Listing: Explore accessibility guidelines, WCAG evaluation methodologies, and community working resources for inclusive product design.',
          requiredSkillsJson: JSON.stringify([
            'Accessibility (WCAG AA)',
            'UI Architecture',
            'User Research',
          ]),
          eligibility: 'Open public resources and community group participation.',
          deadline: 'Ongoing community participation',
          sourceUrl: 'https://www.w3.org/WAI/',
          verificationStatus: 'sample_reference',
          isSampleData: true,
        },
        {
          title: 'Google Cloud Skills Boost & Architecture Workshops',
          organization: 'Google Cloud',
          opportunityType: 'Workshop',
          description:
            'Sample Reference Listing: Hands-on cloud infrastructure, PostgreSQL data engineering, and applied AI workshops with practical lab exercises.',
          requiredSkillsJson: JSON.stringify([
            'System Architecture',
            'PostgreSQL',
            'Cloud Infrastructure',
          ]),
          eligibility: 'Open access learning paths; verify lab credit terms on official site.',
          deadline: 'Self-paced / scheduled events',
          sourceUrl: 'https://www.cloudskillsboost.google/',
          verificationStatus: 'sample_reference',
          isSampleData: true,
        },
      ]);
    }

    catalogSeeded = true;
  } catch (error) {
    console.error('Catalog seed error:', error);
    throw new Error('Failed to initialize reference catalog.', { cause: error });
  }
}
