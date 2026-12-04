import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Compass,
  Dna,
  Layers,
  ShieldCheck,
  Terminal,
  Users,
} from 'lucide-react';
import { PublicHeader } from '../components/AppShell';
import { HeroNetworkVisual } from '../components/HeroNetworkVisual';
import { PotentialDnaMap } from '../components/PotentialDnaMap';
import { useAuth } from '../context/AuthContext';
import { PotentialDimension } from '../types/vyora';

const SAMPLE_DNA_PREVIEW: PotentialDimension[] = [
  {
    axis: 'Technical Depth',
    score: 74,
    evidenceBasis: 'Illustrative preview: 4 engineering skills & 2 code samples',
  },
  {
    axis: 'Applied Proof',
    score: 68,
    evidenceBasis: 'Illustrative preview: 2 completed project artifacts',
  },
  {
    axis: 'Problem Solving',
    score: 81,
    evidenceBasis: 'Illustrative preview: 3 simulated architecture exercises',
  },
  {
    axis: 'Communication & Design',
    score: 62,
    evidenceBasis: 'Illustrative preview: 1 UX case study review',
  },
  {
    axis: 'Learning Momentum',
    score: 79,
    evidenceBasis: 'Illustrative preview: 3 active learning milestones',
  },
  {
    axis: 'Exploration Breadth',
    score: 71,
    evidenceBasis: 'Illustrative preview: 4 cross-disciplinary curiosity areas',
  },
];

const JOURNEY_STAGES = [
  {
    step: '01',
    stage: 'Discover',
    title: 'Uncover Patterns Beyond Job Titles',
    desc: 'Map curiosity areas, learning rhythms, and emerging strengths without forcing yourself into rigid resume templates.',
  },
  {
    step: '02',
    stage: 'Develop',
    title: 'Turn Intent Into Structured Capability',
    desc: 'Compare multi-stage career journeys, surface concrete skill gaps, and focus on high-leverage learning milestones.',
  },
  {
    step: '03',
    stage: 'Demonstrate',
    title: 'Back Every Claim With Proof',
    desc: 'Build a Skills Evidence Profile linking coding exercises, design critiques, and case studies directly to your skills.',
  },
  {
    step: '04',
    stage: 'Connect',
    title: 'Align With Verified Ecosystems',
    desc: 'Discover relevant fellowships, hackathons, research, and project squads filtered by what you have actually demonstrated.',
  },
  {
    step: '05',
    stage: 'Evolve',
    title: 'Track Longitudinal Growth Memory',
    desc: 'See how your capabilities compound across months and projects inside a living personal development timeline.',
  },
];

const FAQS = [
  {
    q: 'How is VYORA different from a traditional job board or resume builder?',
    a: 'Traditional platforms reduce you to static keywords and self-reported job titles. VYORA guides you through five stages—Discover, Develop, Demonstrate, Connect, and Evolve—linking your evolving capabilities directly to real work samples and practice simulations.',
  },
  {
    q: 'Does VYORA treat Potential DNA as a fixed personality label?',
    a: 'Never. Your Potential DNA updates continuously as you log new evidence, finish practice simulations, explore pathways, and adjust your learning goals. It highlights current patterns and exploration zones, never fixed limits.',
  },
  {
    q: 'Are Experience Simulator exercises presented as real employment?',
    a: 'No. Every simulator exercise is explicitly labeled as a Simulated Practice Assignment. Simulations help you test judgment and receive structured feedback in realistic scenarios without misrepresenting practice as paid work history.',
  },
  {
    q: 'How does VYORA verify skills and protect my privacy?',
    a: 'Skills are clearly categorized as Self-Reported, Demonstrated (backed by your uploaded work samples or code), or Independently Verified. You control profile visibility, AI insight opt-in, data export, and account deletion directly in Settings.',
  },
];

export default function LandingPage() {
  const { firebaseUser, catalog } = useAuth();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [simImgError, setSimImgError] = useState(false);
  const [collabImgError, setCollabImgError] = useState(false);

  const previewOpportunities = (catalog?.opportunities ?? []).slice(0, 3);

  return (
    <div className="min-h-screen vyora-gradient-subtle text-slate-100">
      <PublicHeader />

      {/* Hero Section */}
      <section className="max-w-[1200px] mx-auto px-6 pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-6"
          >
            <p className="text-xs font-medium tracking-wider text-cyan-300">
              VYORA · Human Potential Intelligence Ecosystem
            </p>
            <h1
              className="font-display font-bold tracking-tight text-slate-50 leading-[1.08]"
              style={{
                fontSize: 'clamp(2.25rem, 4vw, 3.6rem)',
                textWrap: 'balance',
              }}
            >
              YOU ARE MORE THAN YOUR CURRENT SKILLS.
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              Discover your potential. Build real capabilities. Prove what you can do. Create the future you deserve.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to={firebaseUser ? '/dashboard' : '/auth'}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-cyan-400 text-slate-950 font-semibold text-sm hover:bg-cyan-300 transition-colors whitespace-nowrap"
              >
                <span>Discover My Potential</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#vyora-approach"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-slate-700/90 bg-slate-900/50 text-slate-100 font-medium text-sm hover:border-cyan-400/50 transition-colors whitespace-nowrap"
              >
                Explore VYORA
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="lg:col-span-6"
          >
            <HeroNetworkVisual />
          </motion.div>
        </div>
      </section>

      {/* 1. Problem With Traditional Career Platforms */}
      <section id="problem" className="border-t border-slate-800/70 bg-[#080D1E]/70 py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="max-w-2xl space-y-3 mb-12">
            <p className="text-xs font-medium text-violet-300">
              01. Why Traditional Platforms Fall Short
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
              Static resumes compress evolving humans into outdated checkboxes.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="vyora-surface rounded-2xl p-6 space-y-3">
              <h3 className="text-base font-semibold text-slate-100">
                Self-Reported Noise
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Ordinary portals treat a one-line bullet claim identically to a shipped system or peer-reviewed architecture. Capability requires visible proof.
              </p>
            </div>
            <div className="vyora-surface rounded-2xl p-6 space-y-3">
              <h3 className="text-base font-semibold text-slate-100">
                Title Tunnel Vision
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Asking learners &ldquo;what job title do you want?&rdquo; ignores adjacent aptitudes, curiosity patterns, and emerging cross-disciplinary roles.
              </p>
            </div>
            <div className="vyora-surface rounded-2xl p-6 space-y-3">
              <h3 className="text-base font-semibold text-slate-100">
                Zero Developmental Memory
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Job boards track applications, not growth. They rarely illuminate how your problem-solving depth and project craft evolve over time.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. The VYORA Approach */}
      <section id="vyora-approach" className="py-20 border-t border-slate-800/70">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-medium text-cyan-300">
                02. The VYORA Philosophy
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
                Potential is not something you claim. It is something you discover, develop, and demonstrate.
              </h2>
            </div>
            <p className="text-xs font-mono-tabular text-slate-400">
              DISCOVER · DEVELOP · DEMONSTRATE · CONNECT · EVOLVE
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {JOURNEY_STAGES.map((item) => (
              <div
                key={item.step}
                className="vyora-surface rounded-2xl p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono-tabular text-cyan-300">{item.step}</span>
                    <span className="text-slate-400">{item.stage}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-100">{item.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Potential DNA Preview */}
      <section id="potential-dna" className="py-20 border-t border-slate-800/70 bg-[#080D1E]/70">
        <div className="max-w-[1200px] mx-auto px-6 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-medium text-cyan-300 flex items-center gap-2">
                <Dna className="w-4 h-4" />
                03. Potential DNA Preview
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
                A living capability constellation shaped by what you build.
              </h2>
              <p className="text-sm text-slate-400">
                Sample illustration below shows how VYORA maps technical depth, applied proof, problem solving, communication, learning momentum, and exploration breadth.
              </p>
            </div>
            <Link
              to="/potential"
              className="text-sm font-medium text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              Inspect your Potential DNA
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <PotentialDnaMap
            dimensions={SAMPLE_DNA_PREVIEW}
            title="Illustrative Potential DNA Map (Sample Demonstration)"
          />
        </div>
      </section>

      {/* 4. Skill Proof Engine Showcase */}
      <section id="skill-proof" className="py-20 border-t border-slate-800/70">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-medium text-violet-300 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                04. Skill Proof Engine
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
                Three explicit tiers of skill credibility.
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                VYORA never blurs the boundary between a skill you listed during onboarding and a skill backed by actual code, case studies, or independent review.
              </p>
              <Link
                to="/skills"
                className="inline-flex items-center gap-2 text-sm font-medium text-cyan-300 hover:text-cyan-200 pt-2"
              >
                Open Skill Proof Engine
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="vyora-surface rounded-2xl p-5 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-100">
                    Tier 1 · Self-Reported Baseline
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Skills you declare while mapping your starting point. Clearly marked as unverified until work evidence is attached.
                  </p>
                </div>
                <span className="text-xs font-mono-tabular text-slate-400 shrink-0">
                  Baseline
                </span>
              </div>

              <div className="vyora-surface rounded-2xl p-5 flex items-start justify-between gap-4 border-cyan-500/30">
                <div>
                  <h3 className="text-sm font-semibold text-cyan-200">
                    Tier 2 · Demonstrated Through Artifacts
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">
                    Linked directly to coding exercises, live project repositories, architectural write-ups, or UX design critiques you authored.
                  </p>
                </div>
                <span className="text-xs font-mono-tabular text-cyan-300 shrink-0">
                  Evidence-Backed
                </span>
              </div>

              <div className="vyora-surface rounded-2xl p-5 flex items-start justify-between gap-4 border-violet-500/30">
                <div>
                  <h3 className="text-sm font-semibold text-violet-200">
                    Tier 3 · Independently Verified
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">
                    Validated certifications or reviewer-confirmed assessments with traceable audit metadata.
                  </p>
                </div>
                <span className="text-xs font-mono-tabular text-violet-300 shrink-0">
                  Verified
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Experience Simulator Demonstration */}
      <section id="simulator" className="py-20 border-t border-slate-800/70 bg-[#080D1E]/70">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 min-h-[280px]">
              {!simImgError ? (
                <img
                  src="/src/assets/images/vyora_simulator_studio_1796375004822.jpg"
                  alt="VYORA Experience Simulator engineering and design studio workspace"
                  referrerPolicy="no-referrer"
                  onError={() => setSimImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-indigo-950 to-slate-950">
                  <Terminal className="w-10 h-10 text-cyan-300 mb-3" />
                  <p className="text-sm text-slate-300">Experience Simulator Studio</p>
                </div>
              )}
            </div>

            <div className="lg:col-span-6 vyora-surface rounded-2xl p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <p className="text-xs font-medium text-cyan-300 flex items-center gap-2">
                  <Terminal className="w-4 h-4" />
                  05. Experience Simulator
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
                  Practice realistic cross-functional assignments with structured feedback.
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Tackle software incident mitigations, onboarding UX audits, cohort retention diagnostics, and market strategy briefs. Every scenario includes clear evaluation criteria and honest simulation labeling.
                </p>
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-800">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Always labeled honestly as a Simulated Practice Assignment</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Criterion-referenced strengths and actionable next steps</span>
                </div>
                <div className="pt-2">
                  <Link
                    to="/simulator"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-950 border border-cyan-400/40 text-sm font-medium text-cyan-200 hover:bg-indigo-900/70 transition-colors"
                  >
                    Launch Simulator Catalog
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Opportunity Intelligence & 7. Collaboration Universe */}
      <section className="py-20 border-t border-slate-800/70">
        <div className="max-w-[1200px] mx-auto px-6 space-y-20">
          {/* Opportunity Intelligence Preview */}
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-3">
                <p className="text-xs font-medium text-cyan-300 flex items-center gap-2">
                  <Compass className="w-4 h-4" />
                  06. Opportunity Intelligence
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
                  Transparent opportunities matched to demonstrated capabilities.
                </h2>
                <p className="text-sm text-slate-400">
                  Listings display eligibility, source links, and explicit verification status. Sample reference entries below link to official external portals.
                </p>
              </div>
              <Link
                to="/opportunities"
                className="text-sm font-medium text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                Explore All Opportunities
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {previewOpportunities.length > 0 ? (
                previewOpportunities.map((opp) => (
                  <div key={opp.id} className="vyora-surface rounded-2xl p-6 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span>{opp.opportunityType}</span>
                        <span aria-hidden="true">·</span>
                        <span>{opp.isSampleData ? 'Sample Reference' : 'Verified Source'}</span>
                      </div>
                      <h3 className="text-base font-semibold text-slate-100">{opp.title}</h3>
                      <p className="text-xs text-slate-400">{opp.organization}</p>
                      <p className="text-xs text-slate-300 leading-relaxed line-clamp-3 pt-1">
                        {opp.description}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                      <span className="text-slate-400 truncate max-w-[180px]">
                        {opp.deadline || 'See official portal'}
                      </span>
                      <a
                        href={opp.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-300 hover:underline shrink-0"
                      >
                        Official Site
                      </a>
                    </div>
                  </div>
                ))
              ) : (
                <div className="md:col-span-3 vyora-surface rounded-2xl p-6 text-sm text-slate-400">
                  Sign in or refresh to browse curated opportunity references.
                </div>
              )}
            </div>
          </div>

          {/* 7. Collaboration Universe & 8. Growth Memory */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 vyora-surface rounded-2xl p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <p className="text-xs font-medium text-violet-300 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  07. Collaboration Universe
                </p>
                <h2 className="text-2xl font-bold text-slate-100 tracking-tight">
                  Build alongside peers with complementary capabilities.
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Form project squads, exchange knowledge notes, and join mentor circles with built-in reporting, user blocking, and granular visibility controls.
                </p>
              </div>

              <div className="pt-4 border-t border-slate-800/80 space-y-3">
                <p className="text-xs font-medium text-cyan-300 flex items-center gap-2">
                  <Layers className="w-4 h-4" />
                  08. Growth Memory
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Every newly proved skill, simulation completed, and milestone reached is archived chronologically so you can trace your own trajectory across months.
                </p>
                <div className="pt-1">
                  <Link
                    to="/collaborate"
                    className="inline-flex items-center gap-2 text-sm font-medium text-cyan-300 hover:text-cyan-200"
                  >
                    Enter Collaboration Universe
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 min-h-[280px]">
              {!collabImgError ? (
                <img
                  src="/src/assets/images/vyora_collaboration_space_1796375004733.jpg"
                  alt="Multidisciplinary engineering and design collaboration studio"
                  referrerPolicy="no-referrer"
                  onError={() => setCollabImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-slate-900 to-indigo-950">
                  <Users className="w-10 h-10 text-violet-300 mb-3" />
                  <p className="text-sm text-slate-300">Collaboration Universe</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 9. FAQ */}
      <section id="faq" className="py-20 border-t border-slate-800/70 bg-[#080D1E]/70">
        <div className="max-w-[900px] mx-auto px-6 space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-medium text-cyan-300">09. Frequently Asked Questions</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
              Clarity on ethics, verification, and privacy.
            </h2>
          </div>

          <div className="divide-y divide-slate-800/80 border-y border-slate-800/80">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-4">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left py-2"
                  >
                    <span className="text-base font-medium text-slate-100">{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-cyan-300' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="text-sm text-slate-300 leading-relaxed pt-2 pb-2 pr-8">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. Premium Footer */}
      <footer className="border-t border-slate-800/80 py-14 bg-[#050814]">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-2">
            <span className="font-display text-lg font-bold tracking-tight text-slate-100">
              VYORA
            </span>
            <p className="text-sm text-slate-400">
              VYORA — YOUR POTENTIAL HAS NO TEMPLATE.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
            <Link to="/explore" className="hover:text-slate-200 transition-colors">
              Future Paths
            </Link>
            <Link to="/simulator" className="hover:text-slate-200 transition-colors">
              Simulator
            </Link>
            <Link to="/opportunities" className="hover:text-slate-200 transition-colors">
              Opportunities
            </Link>
            <Link to="/auth" className="hover:text-slate-200 transition-colors">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
