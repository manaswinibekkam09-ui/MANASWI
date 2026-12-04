import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const INTEREST_OPTIONS = [
  { name: 'AI Systems & LLM Engineering', category: 'Data & AI' },
  { name: 'Full-Stack Web Architecture', category: 'Engineering' },
  { name: 'Human-Centered UI/UX Design', category: 'Design' },
  { name: 'Cybersecurity & Threat Modeling', category: 'Security' },
  { name: 'Product Strategy & Venture Design', category: 'Strategy' },
  { name: 'Applied Data & Experimentation', category: 'Data & AI' },
  { name: 'Open Source Collaboration', category: 'Engineering' },
  { name: 'Technical Leadership & Mentorship', category: 'Leadership' },
];

const DEVELOPMENT_AREAS = [
  'Building verifiable production projects',
  'Deepening algorithmic & systems thinking',
  'Strengthening interface design & accessibility',
  'Improving communication & decision memos',
  'Practicing security-first architecture',
];

const LEARNING_PATTERNS = [
  'Project-based',
  'Visual & Spatial',
  'Analytical Deep-Dive',
  'Peer Collaboration',
];

const STARTER_SKILLS = [
  { name: 'TypeScript', category: 'Engineering' },
  { name: 'React', category: 'Engineering' },
  { name: 'PostgreSQL / SQL', category: 'Data & AI' },
  { name: 'UI Architecture', category: 'Design' },
  { name: 'API Security', category: 'Security' },
  { name: 'Product Discovery', category: 'Strategy' },
  { name: 'Data Analysis', category: 'Data & AI' },
  { name: 'Technical Writing', category: 'Leadership' },
];

export default function OnboardingPage() {
  const { workspace, catalog, apiFetch, refreshWorkspace } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [displayName, setDisplayName] = useState(workspace?.user?.displayName || '');
  const [headline, setHeadline] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<
    Array<{ name: string; category: string; intensity: number }>
  >([]);
  const [currentFocus, setCurrentFocus] = useState(DEVELOPMENT_AREAS[0]);
  const [learningPattern, setLearningPattern] = useState(LEARNING_PATTERNS[0]);
  const [selectedSkills, setSelectedSkills] = useState<
    Array<{ name: string; category: string; proficiency: number }>
  >([]);
  const [customSkill, setCustomSkill] = useState('');
  const [goalTitle, setGoalTitle] = useState('');
  const [goalArea, setGoalArea] = useState('Skill Proof');
  const [targetDirection, setTargetDirection] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedRoadmap, setGeneratedRoadmap] = useState<{
    summary: string;
    milestones: Array<{ title: string; targetArea: string; nextStep: string }>;
    disclaimer: string;
  } | null>(null);

  const toggleInterest = (item: { name: string; category: string }) => {
    setSelectedInterests((prev) =>
      prev.some((i) => i.name === item.name)
        ? prev.filter((i) => i.name !== item.name)
        : [...prev, { ...item, intensity: 4 }]
    );
  };

  const toggleSkill = (item: { name: string; category: string }) => {
    setSelectedSkills((prev) =>
      prev.some((s) => s.name === item.name)
        ? prev.filter((s) => s.name !== item.name)
        : [...prev, { ...item, proficiency: 2 }]
    );
  };

  const addCustomSkill = () => {
    const trimmed = customSkill.trim();
    if (!trimmed) return;
    if (!selectedSkills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      setSelectedSkills((prev) => [
        ...prev,
        { name: trimmed, category: 'Engineering', proficiency: 2 },
      ]);
    }
    setCustomSkill('');
  };

  const handleFinish = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const goalsList = goalTitle.trim()
        ? [{ title: goalTitle.trim(), targetArea: goalArea, nextStep: 'Log initial work sample' }]
        : [];
      const res = await apiFetch<{
        roadmap?: {
          summary: string;
          milestones: Array<{ title: string; targetArea: string; nextStep: string }>;
          disclaimer: string;
        } | null;
      }>('/api/onboarding', {
        method: 'POST',
        body: JSON.stringify({
          displayName: displayName.trim() || workspace?.user?.displayName,
          headline: headline.trim(),
          learningPattern,
          targetDirection: targetDirection || 'Interdisciplinary Builder',
          currentFocus,
          interestsList: selectedInterests,
          skillsList: selectedSkills,
          goalsList,
        }),
      });
      await refreshWorkspace();
      if (res.roadmap) {
        setGeneratedRoadmap(res.roadmap);
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save onboarding profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen vyora-gradient-subtle text-slate-100 py-12 px-6">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-cyan-300">
              VYORA Discovery Onboarding · Step {step} of 7
            </p>
            <h1 className="text-2xl font-bold text-slate-50 mt-1">
              Shape your initial Potential DNA
            </h1>
          </div>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="text-xs text-slate-400 hover:text-slate-200 underline underline-offset-4"
          >
            Skip to Dashboard
          </button>
        </div>

        <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-300"
            style={{ width: `${(step / 7) * 100}%` }}
          />
        </div>

        {error && (
          <div className="rounded-xl bg-rose-950/40 border border-rose-500/40 p-4 text-xs text-rose-200">
            {error}
          </div>
        )}

        <div className="vyora-surface-elevated rounded-2xl p-7 sm:p-8 space-y-6">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-100">
                  1. Welcome & Identity Baseline
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Tell us what to call you and optionally frame your current focus. Everything here can be updated later.
                </p>
              </div>
              <div className="space-y-4">
                <div>
                  <label htmlFor="onb-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Display Name
                  </label>
                  <input
                    id="onb-name"
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your full name or handle"
                    className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor="onb-headline" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Current Headline (Optional)
                  </label>
                  <input
                    id="onb-headline"
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="e.g., Computer science learner exploring resilient AI systems"
                    className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-100">
                  2. Select Curiosity & Interest Areas
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Choose topics that genuinely pull your attention (optional).
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {INTEREST_OPTIONS.map((item) => {
                  const selected = selectedInterests.some((i) => i.name === item.name);
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => toggleInterest(item)}
                      className={`text-left rounded-xl p-4 border transition-colors ${
                        selected
                          ? 'bg-indigo-950/90 border-cyan-400/60 text-slate-100'
                          : 'bg-slate-900/50 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium">{item.name}</span>
                        {selected && <Check className="w-4 h-4 text-cyan-300 shrink-0" />}
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{item.category}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-100">
                  3. Preferred Development Areas & Learning Rhythm
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Select how you learn best and what capability dimension you want to strengthen next.
                </p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2">
                    Primary Development Focus
                  </label>
                  <div className="space-y-2">
                    {DEVELOPMENT_AREAS.map((area) => (
                      <button
                        key={area}
                        type="button"
                        onClick={() => setCurrentFocus(area)}
                        className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm transition-colors ${
                          currentFocus === area
                            ? 'bg-indigo-950/90 border-cyan-400/60 text-slate-100'
                            : 'bg-slate-900/40 border-slate-800 text-slate-300'
                        }`}
                      >
                        {area}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2">
                    Preferred Learning Pattern
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {LEARNING_PATTERNS.map((pattern) => (
                      <button
                        key={pattern}
                        type="button"
                        onClick={() => setLearningPattern(pattern)}
                        className={`px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-colors ${
                          learningPattern === pattern
                            ? 'bg-cyan-400 text-slate-950 border-cyan-400'
                            : 'bg-slate-900/50 border-slate-800 text-slate-300'
                        }`}
                      >
                        {pattern}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-100">
                  4. Add Existing Skills (Self-Reported Baseline)
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  These start labeled as Self-Reported. You will elevate them to Demonstrated by attaching real work inside the Skill Proof Engine.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {STARTER_SKILLS.map((skill) => {
                  const selected = selectedSkills.some((s) => s.name === skill.name);
                  return (
                    <button
                      key={skill.name}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors ${
                        selected
                          ? 'bg-indigo-950 border-cyan-400 text-cyan-200'
                          : 'bg-slate-900/60 border-slate-800 text-slate-300'
                      }`}
                    >
                      {skill.name}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={customSkill}
                  onChange={(e) => setCustomSkill(e.target.value)}
                  placeholder="Add another skill (e.g., Rust, Figma, Financial Modeling)"
                  className="flex-1 bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-2 text-sm text-slate-100"
                />
                <button
                  type="button"
                  onClick={addCustomSkill}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-100 text-xs font-medium hover:bg-slate-700"
                >
                  Add
                </button>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-100">
                  5. Set an Initial Personal Goal (Optional)
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Anchor your next 30-day milestone with something concrete you want to build or demonstrate.
                </p>
              </div>
              <div className="space-y-4">
                <div>
                  <label htmlFor="onb-goal" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Development Goal
                  </label>
                  <input
                    id="onb-goal"
                    type="text"
                    value={goalTitle}
                    onChange={(e) => setGoalTitle(e.target.value)}
                    placeholder="e.g., Build and document an authenticated PostgreSQL API project"
                    className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor="onb-goal-area" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Target Area
                  </label>
                  <select
                    id="onb-goal-area"
                    value={goalArea}
                    onChange={(e) => setGoalArea(e.target.value)}
                    className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100"
                  >
                    <option value="Skill Proof">Skill Proof</option>
                    <option value="Technical Architecture">Technical Architecture</option>
                    <option value="Design & Usability">Design & Usability</option>
                    <option value="Strategy & Communication">Strategy & Communication</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-100">
                  6. Explore Possible Career Directions
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Select a direction to benchmark against—not a permanent label.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {(catalog?.pathways ?? []).map((pathway) => {
                  const selected = targetDirection === pathway.title;
                  return (
                    <button
                      key={pathway.id}
                      type="button"
                      onClick={() => setTargetDirection(pathway.title)}
                      className={`text-left rounded-xl p-4 border transition-colors ${
                        selected
                          ? 'bg-indigo-950/90 border-cyan-400/60'
                          : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-100">
                          {pathway.title}
                        </span>
                        <span className="text-xs text-slate-400">{pathway.cluster}</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{pathway.overview}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 7 && (
            <div className="space-y-5">
              {!generatedRoadmap ? (
                <>
                  <div>
                    <h2 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-cyan-300" />
                      7. Ready to Generate Your Initial Roadmap
                    </h2>
                    <p className="text-sm text-slate-400 mt-1">
                      Review your baseline selections below. VYORA will store your profile in Cloud SQL and generate an exploratory roadmap if AI services are active.
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-4 space-y-2 text-xs text-slate-300">
                    <p>Interests selected: {selectedInterests.length}</p>
                    <p>Baseline skills logged: {selectedSkills.length}</p>
                    <p>Learning pattern: {learningPattern}</p>
                    <p>Exploratory direction: {targetDirection || 'Open exploration'}</p>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <h2 className="text-lg font-semibold text-cyan-300">
                    Your Initial Exploratory Roadmap
                  </h2>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {generatedRoadmap.summary}
                  </p>
                  <div className="space-y-3">
                    {generatedRoadmap.milestones.map((m, i) => (
                      <div
                        key={i}
                        className="rounded-xl bg-slate-900/70 border border-slate-800 p-4"
                      >
                        <p className="text-sm font-semibold text-slate-100">
                          {i + 1}. {m.title}
                        </p>
                        <p className="text-xs text-cyan-300 mt-1">{m.targetArea}</p>
                        <p className="text-xs text-slate-300 mt-1.5">{m.nextStep}</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-slate-400">{generatedRoadmap.disclaimer}</p>
                </div>
              )}
            </div>
          )}

          {/* Footer Navigation */}
          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-4">
            {step > 1 && !generatedRoadmap ? (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-700 text-xs font-medium text-slate-200 hover:bg-slate-800"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            ) : (
              <div />
            )}

            {step < 7 ? (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep((s) => s + 1)}
                  className="text-xs text-slate-400 hover:text-slate-200 px-3 py-2"
                >
                  Skip step
                </button>
                <button
                  type="button"
                  onClick={() => setStep((s) => s + 1)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-400 text-slate-950 text-xs font-semibold hover:bg-cyan-300"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : generatedRoadmap ? (
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-400 text-slate-950 text-xs font-semibold hover:bg-cyan-300"
              >
                Enter Dashboard
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleFinish}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-400 text-slate-950 text-xs font-semibold hover:bg-cyan-300 disabled:opacity-50"
              >
                {submitting ? 'Saving roadmap...' : 'Complete Setup & Generate Roadmap'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
