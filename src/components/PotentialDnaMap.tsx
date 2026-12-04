import { useState } from 'react';
import { PotentialDimension } from '../types/vyora';

interface PotentialDnaMapProps {
  dimensions: PotentialDimension[];
  title?: string;
}

export function PotentialDnaMap({
  dimensions,
  title = 'Interactive Potential DNA Map',
}: PotentialDnaMapProps) {
  const [activeAxis, setActiveAxis] = useState<string>(
    dimensions[0]?.axis || 'Technical Depth'
  );

  const count = dimensions.length || 6;
  const cx = 190;
  const cy = 175;
  const maxR = 115;

  const getPoint = (index: number, pct: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const radius = (Math.max(12, pct) / 100) * maxR;
    return {
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
      labelX: cx + Math.cos(angle) * (maxR + 30),
      labelY: cy + Math.sin(angle) * (maxR + 22),
    };
  };

  const polygonPoints = dimensions
    .map((d, i) => {
      const pt = getPoint(i, d.score);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const selected =
    dimensions.find((d) => d.axis === activeAxis) || dimensions[0] || null;

  return (
    <div className="vyora-surface rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-800/80">
        <div>
          <h3 className="text-base font-semibold text-slate-100">{title}</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Dynamic reflection of logged evidence, projects, and exploration — never a fixed trait label.
          </p>
        </div>
        <span className="text-xs text-cyan-300 font-mono-tabular">
          {dimensions.length} active dimensions
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pt-5">
        <div className="lg:col-span-7 flex justify-center">
          <svg
            viewBox="0 0 380 350"
            className="w-full max-w-[380px] h-auto"
            role="img"
            aria-label="Potential DNA radar visualization"
          >
            <defs>
              <radialGradient id="vyoraDnaFill" cx="50%" cy="50%" r="60%">
                <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.18" />
              </radialGradient>
            </defs>

            {[25, 50, 75, 100].map((ring) => {
              const pts = dimensions
                .map((_, i) => {
                  const pt = getPoint(i, ring);
                  return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
                })
                .join(' ');
              return (
                <polygon
                  key={ring}
                  points={pts}
                  fill="none"
                  stroke="rgba(148,163,184,0.16)"
                  strokeWidth="1"
                />
              );
            })}

            {dimensions.map((d, i) => {
              const outer = getPoint(i, 100);
              return (
                <line
                  key={d.axis}
                  x1={cx}
                  y1={cy}
                  x2={outer.x}
                  y2={outer.y}
                  stroke="rgba(148,163,184,0.18)"
                  strokeWidth="1"
                />
              );
            })}

            {dimensions.length > 0 && (
              <polygon
                points={polygonPoints}
                fill="url(#vyoraDnaFill)"
                stroke="#22D3EE"
                strokeWidth="2"
              />
            )}

            {dimensions.map((d, i) => {
              const pt = getPoint(i, d.score);
              const isSelected = d.axis === activeAxis;
              const shortLabel =
                d.axis.length > 16 ? d.axis.split(' ')[0] : d.axis;
              return (
                <g
                  key={d.axis}
                  className="cursor-pointer"
                  onClick={() => setActiveAxis(d.axis)}
                >
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? 7 : 5}
                    fill={isSelected ? '#22D3EE' : '#8B5CF6'}
                    stroke="#070B19"
                    strokeWidth="2"
                  />
                  <text
                    x={pt.labelX}
                    y={pt.labelY}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className={`text-[11px] font-medium select-none ${
                      isSelected ? 'fill-cyan-300' : 'fill-slate-400'
                    }`}
                  >
                    {shortLabel}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-3">
          {dimensions.map((dim) => {
            const isSelected = dim.axis === activeAxis;
            return (
              <button
                key={dim.axis}
                type="button"
                onClick={() => setActiveAxis(dim.axis)}
                className={`w-full text-left rounded-xl px-4 py-3 transition-colors border ${
                  isSelected
                    ? 'bg-indigo-950/80 border-cyan-400/50'
                    : 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-slate-100">
                    {dim.axis}
                  </span>
                  <span className="text-xs font-mono-tabular text-cyan-300">
                    {dim.score}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-300"
                    style={{ width: `${dim.score}%` }}
                  />
                </div>
                {isSelected && (
                  <p className="mt-2 text-xs text-slate-400">{dim.evidenceBasis}</p>
                )}
              </button>
            );
          })}
          {selected && (
            <p className="text-xs text-slate-400 pt-1">
              Selected focus: <span className="text-slate-200">{selected.axis}</span> —{' '}
              {selected.evidenceBasis}.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
