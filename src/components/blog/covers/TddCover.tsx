/**
 * Cover art for the TDD post: the red → green → refactor cycle around a test runner.
 * Pure SVG, no text (works in both languages), colors tuned for light and dark themes.
 */
const C = { x: 240, y: 150, r: 104 };
const RED = "#ef4444";
const GREEN = "#10b981";
const BLUE = "#3b82f6";

const point = (deg: number, r = C.r) => {
  const a = (deg * Math.PI) / 180;
  return { x: C.x + r * Math.cos(a), y: C.y + r * Math.sin(a) };
};

/** Clockwise arc between two angles (degrees, 0 = right, 90 = down). */
const arc = (from: number, to: number) => {
  const a = point(from);
  const b = point(to);
  return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} A ${C.r} ${C.r} 0 0 1 ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
};

// Nodes: red on top, green bottom right, refactor (blue) bottom left.
const NODES = [
  { deg: -90, color: RED, glyph: "M -7 -7 L 7 7 M 7 -7 L -7 7" },
  { deg: 30, color: GREEN, glyph: "M -8 0 L -2.5 6 L 8 -6" },
  { deg: 150, color: BLUE, glyph: "M 7 -3 A 8 8 0 1 0 6 5 M 7 -9 L 7 -3 L 1 -3" },
];
// Each arc leaves a node and arrives at the next one, colored like its destination.
const GAP = 21;
const ARCS = NODES.map((n, i) => {
  const next = NODES[(i + 1) % NODES.length];
  const to = next.deg < n.deg ? next.deg + 360 : next.deg;
  return { d: arc(n.deg + GAP, to - GAP), color: next.color, id: `tdd-arrow-${i}` };
});

const TESTS = [
  { color: RED, w: 70 },
  { color: GREEN, w: 92 },
  { color: GREEN, w: 58 },
  { color: GREEN, w: 80 },
];

export const TddCover: React.FC<{ className?: string }> = ({ className = "" }) => (
  <svg
    viewBox="0 0 480 300"
    preserveAspectRatio="xMidYMid meet"
    className={className}
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      {ARCS.map((a) => (
        <marker key={a.id} id={a.id} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="2.6" markerHeight="2.6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill={a.color} />
        </marker>
      ))}
      <linearGradient id="tdd-panel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1e293b" />
        <stop offset="1" stopColor="#0f172a" />
      </linearGradient>
    </defs>

    {/* Faint outer orbit */}
    <circle cx={C.x} cy={C.y} r={C.r + 26} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeDasharray="2 8" strokeWidth="2" />

    {/* Cycle */}
    {ARCS.map((a) => (
      <path key={a.id} d={a.d} fill="none" stroke={a.color} strokeWidth="9" strokeLinecap="round" markerEnd={`url(#${a.id})`} opacity="0.9" />
    ))}

    {/* Nodes */}
    {NODES.map((n) => {
      const p = point(n.deg);
      return (
        <g key={n.deg} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`}>
          <circle r="27" fill={n.color} opacity="0.18" />
          <circle r="20" fill={n.color} />
          <path d={n.glyph} fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    })}

    {/* Test runner panel in the middle */}
    <g transform={`translate(${C.x - 66} ${C.y - 48})`}>
      <rect width="132" height="96" rx="12" fill="url(#tdd-panel)" stroke="currentColor" strokeOpacity="0.18" />
      <circle cx="14" cy="13" r="3" fill={RED} />
      <circle cx="24" cy="13" r="3" fill="#f59e0b" />
      <circle cx="34" cy="13" r="3" fill={GREEN} />
      {TESTS.map((row, i) => (
        <g key={i} transform={`translate(14 ${32 + i * 16})`}>
          <rect width="8" height="8" rx="2" fill={row.color} />
          <rect x="14" y="2" width={row.w} height="4" rx="2" fill="#e2e8f0" opacity={i === 0 ? 0.9 : 0.55} />
        </g>
      ))}
    </g>
  </svg>
);
