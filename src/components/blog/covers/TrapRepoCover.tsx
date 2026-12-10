/**
 * Cover art for the security checklist post: a code editor where one hidden line reaches out to a remote server,
 * next to a shield that stops it. Pure SVG, no text (works in both languages), tuned for light and dark themes.
 */
const RED = "#f43f5e";
const AMBER = "#f59e0b";
const GREEN = "#10b981";

// Code lines in the editor: widths and indents; the highlighted one is the malicious line.
const LINES = [
  { x: 0, w: 120 },
  { x: 14, w: 92 },
  { x: 14, w: 136, bad: true },
  { x: 14, w: 70 },
  { x: 0, w: 40 },
  { x: 0, w: 104 },
  { x: 14, w: 84 },
];

const EDITOR = { x: 56, y: 58, w: 236, h: 184 };
const LINE_Y = (i: number) => EDITOR.y + 44 + i * 18;
const BAD = LINES.findIndex((l) => l.bad);
const BAD_END = { x: EDITOR.x + 18 + LINES[BAD].x + LINES[BAD].w, y: LINE_Y(BAD) + 2 };
const SERVER = { x: 392, y: 92 };
const SHIELD = { x: 372, y: 196 };

export const TrapRepoCover: React.FC<{ className?: string }> = ({ className = "" }) => (
  <svg
    viewBox="0 0 480 300"
    preserveAspectRatio="xMidYMid meet"
    className={className}
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient id="trap-panel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1e293b" />
        <stop offset="1" stopColor="#0f172a" />
      </linearGradient>
      <marker id="trap-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill={RED} />
      </marker>
    </defs>

    {/* Faint orbit behind the scene */}
    <circle cx="240" cy="150" r="136" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeDasharray="2 8" strokeWidth="2" />

    {/* Editor */}
    <rect x={EDITOR.x} y={EDITOR.y} width={EDITOR.w} height={EDITOR.h} rx="12" fill="url(#trap-panel)" stroke="currentColor" strokeOpacity="0.18" />
    <circle cx={EDITOR.x + 16} cy={EDITOR.y + 15} r="3.5" fill={RED} />
    <circle cx={EDITOR.x + 28} cy={EDITOR.y + 15} r="3.5" fill={AMBER} />
    <circle cx={EDITOR.x + 40} cy={EDITOR.y + 15} r="3.5" fill={GREEN} />
    <line x1={EDITOR.x} y1={EDITOR.y + 28} x2={EDITOR.x + EDITOR.w} y2={EDITOR.y + 28} stroke="#e2e8f0" strokeOpacity="0.12" />
    {LINES.map((l, i) => (
      <g key={i}>
        {l.bad && <rect x={EDITOR.x + 8} y={LINE_Y(i) - 6} width={EDITOR.w - 16} height="16" rx="4" fill={RED} opacity="0.16" />}
        <rect x={EDITOR.x + 18 + l.x} y={LINE_Y(i)} width={l.w} height="4.5" rx="2.25" fill={l.bad ? RED : "#e2e8f0"} opacity={l.bad ? 0.95 : 0.5} />
      </g>
    ))}

    {/* Hidden call to the remote server */}
    <path
      d={`M ${BAD_END.x + 8} ${BAD_END.y} C ${BAD_END.x + 70} ${BAD_END.y}, ${SERVER.x - 70} ${SERVER.y}, ${SERVER.x - 30} ${SERVER.y}`}
      fill="none"
      stroke={RED}
      strokeWidth="4"
      strokeDasharray="7 7"
      strokeLinecap="round"
      markerEnd="url(#trap-arrow)"
    />

    {/* Remote server */}
    <g transform={`translate(${SERVER.x - 22} ${SERVER.y - 28})`}>
      <rect width="44" height="24" rx="5" fill={RED} opacity="0.85" />
      <rect y="30" width="44" height="24" rx="5" fill={RED} opacity="0.55" />
      <circle cx="10" cy="12" r="3" fill="#fff" />
      <circle cx="10" cy="42" r="3" fill="#fff" />
      <rect x="18" y="10" width="18" height="4" rx="2" fill="#fff" opacity="0.8" />
      <rect x="18" y="40" width="18" height="4" rx="2" fill="#fff" opacity="0.8" />
    </g>

    {/* Shield */}
    <g transform={`translate(${SHIELD.x} ${SHIELD.y})`}>
      <circle r="40" fill={GREEN} opacity="0.14" />
      <path d="M 0 -30 L 25 -20 L 25 2 C 25 18 13 28 0 33 C -13 28 -25 18 -25 2 L -25 -20 Z" fill={GREEN} />
      <path d="M -10 1 L -3 8 L 11 -7" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
);
