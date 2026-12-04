import { useState } from 'react';

const STAGES = [
  {
    id: 'discover',
    label: 'Discover',
    x: 110,
    y: 120,
    summary:
      'Map interests, learning styles, and emerging strengths in your living Potential DNA.',
    example: 'Signal: Curiosity mapping & initial baseline',
  },
  {
    id: 'develop',
    label: 'Develop',
    x: 245,
    y: 78,
    summary:
      'Turn broad ambitions into focused milestones, guided pathways, and deliberate practice.',
    example: 'Signal: Structured goals & pathway gap analysis',
  },
  {
    id: 'demonstrate',
    label: 'Demonstrate',
    x: 390,
    y: 132,
    summary:
      'Back every claimed skill with real projects, code samples, case studies, and simulations.',
    example: 'Signal: Skill Proof Engine & Simulation feedback',
  },
  {
    id: 'connect',
    label: 'Connect',
    x: 295,
    y: 235,
    summary:
      'Match demonstrated capabilities with relevant opportunities, squads, and mentors.',
    example: 'Signal: Opportunity Intelligence & Collaboration',
  },
  {
    id: 'evolve',
    label: 'Evolve',
    x: 155,
    y: 230,
    summary:
      'Review how your capabilities compound across time inside your permanent Growth Memory.',
    example: 'Signal: Longitudinal Growth Memory timeline',
  },
];

export function HeroNetworkVisual() {
  const [activeStageId, setActiveStageId] = useState<string>('demonstrate');
  const activeStage = STAGES.find((s) => s.id === activeStageId) || STAGES[2];

  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-800/90 bg-[#0B1024] shadow-2xl">
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        <img
          src="/src/assets/images/vyora_hero_network_1796375003160.jpg"
          alt="Interconnected human potential intelligence network visualization"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-55"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#070B19] via-[#070B19]/45 to-[#070B19]/30"
          aria-hidden="true"
        />

        <svg
          viewBox="0 0 500 310"
          className="absolute inset-0 w-full h-full"
          role="group"
          aria-label="Interactive five-stage VYORA journey network"
        >
          {STAGES.map((stage, idx) => {
            const next = STAGES[(idx + 1) % STAGES.length];
            return (
              <line
                key={`${stage.id}-${next.id}`}
                x1={stage.x}
                y1={stage.y}
                x2={next.x}
                y2={next.y}
                stroke="rgba(34, 211, 238, 0.38)"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
            );
          })}
          <line
            x1={STAGES[0].x}
            y1={STAGES[0].y}
            x2={STAGES[2].x}
            y2={STAGES[2].y}
            stroke="rgba(139, 92, 246, 0.35)"
            strokeWidth="1.2"
          />
          <line
            x1={STAGES[1].x}
            y1={STAGES[1].y}
            x2={STAGES[3].x}
            y2={STAGES[3].y}
            stroke="rgba(96, 165, 250, 0.35)"
            strokeWidth="1.2"
          />

          {STAGES.map((stage) => {
            const selected = stage.id === activeStageId;
            return (
              <g
                key={stage.id}
                className="cursor-pointer"
                tabIndex={0}
                role="button"
                aria-label={`Inspect ${stage.label} stage`}
                onClick={() => setActiveStageId(stage.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveStageId(stage.id);
                  }
                }}
              >
                {selected && (
                  <circle
                    cx={stage.x}
                    cy={stage.y}
                    r={24}
                    fill="rgba(34, 211, 238, 0.16)"
                    stroke="rgba(34, 211, 238, 0.55)"
                    strokeWidth="1"
                  />
                )}
                <circle
                  cx={stage.x}
                  cy={stage.y}
                  r={selected ? 11 : 8}
                  fill={selected ? '#22D3EE' : '#1E293B'}
                  stroke={selected ? '#ECFEFF' : '#8B5CF6'}
                  strokeWidth="2"
                />
                <text
                  x={stage.x}
                  y={stage.y + 24}
                  textAnchor="middle"
                  className={`text-[12px] font-semibold tracking-wide ${
                    selected ? 'fill-cyan-200' : 'fill-slate-200'
                  }`}
                >
                  {stage.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="p-5 bg-[#0A0F23]/95 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-cyan-300 font-medium">
            <span>Stage Focus</span>
            <span aria-hidden="true">·</span>
            <span>{activeStage.label}</span>
          </div>
          <p className="text-sm text-slate-200 mt-1">{activeStage.summary}</p>
        </div>
        <div className="text-xs text-slate-400 shrink-0 font-mono-tabular">
          {activeStage.example}
        </div>
      </div>
    </div>
  );
}
