// Ilustração vetorial de um gaveteiro organizador de peças, usada na tela inicial e no login/cadastro.

const LABELS = [
  "Parafusos",
  "Porcas",
  "Arruelas",
  "Molas",
  "Engrenagens",
  "Rolamentos",
  "Buchas",
  "Pinos",
  "Rebites",
  "Polias",
  "Eixos",
  "Chavetas",
  "Juntas",
  "Anéis",
  "Correias",
];

const COLS = 3;
const ROWS = 5;
const FRAME = { x: 20, y: 20, w: 440, h: 520 };
const GAP = 12;
const PAD = 16;
const BIN_W = (FRAME.w - PAD * 2 - GAP * (COLS - 1)) / COLS;
const BIN_H = (FRAME.h - PAD * 2 - GAP * (ROWS - 1)) / ROWS;
const OPEN = 4; // gaveta "Engrenagens", que sai do gaveteiro

/** Contorno de uma engrenagem com `teeth` dentes, centrada em (cx, cy). */
function gearPath(cx: number, cy: number, outer: number, inner: number, teeth: number) {
  const points: string[] = [];
  const step = (Math.PI * 2) / (teeth * 4);
  for (let i = 0; i < teeth * 4; i++) {
    const r = i % 4 < 2 ? outer : inner;
    const a = i * step - Math.PI / 2;
    points.push(`${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return `M${points.join("L")}Z`;
}

const Bin: React.FC<{ x: number; y: number; label: string }> = ({ x, y, label }) => (
  <g>
    <rect x={x} y={y} width={BIN_W} height={BIN_H} rx="8" fill="var(--color-bin)" stroke="var(--color-ink)" strokeWidth="2.5" />
    <rect x={x + 3} y={y + BIN_H - 12} width={BIN_W - 6} height="9" rx="4" fill="var(--color-bin-dark)" />
    <rect x={x + 14} y={y + 13} width={BIN_W - 28} height="30" rx="3" fill="#fff" stroke="var(--color-bin-deep)" strokeWidth="2" />
    <text
      x={x + BIN_W / 2}
      y={y + 34}
      textAnchor="middle"
      fontFamily="Barlow Condensed, sans-serif"
      fontWeight="700"
      fontSize="17"
      fill="var(--color-ink)"
    >
      {label}
    </text>
    <path d={`M${x + BIN_W / 2 - 22} ${y + BIN_H - 14} a22 12 0 0 1 44 0Z`} fill="var(--color-bin-deep)" />
  </g>
);

export const Cabinet: React.FC<{ className?: string }> = ({ className = "" }) => {
  const bins = LABELS.map((label, i) => ({
    label,
    x: FRAME.x + PAD + (i % COLS) * (BIN_W + GAP),
    y: FRAME.y + PAD + Math.floor(i / COLS) * (BIN_H + GAP),
  }));
  const open = bins[OPEN];

  return (
    <svg viewBox="0 0 480 580" className={className} role="img" aria-label="Gaveteiro organizador de peças com etiquetas">
      {/* sombra no chão */}
      <ellipse cx="240" cy="560" rx="210" ry="10" fill="var(--color-ink)" opacity="0.15" />
      {/* estrutura de aço */}
      <rect x={FRAME.x} y={FRAME.y} width={FRAME.w} height={FRAME.h} rx="12" fill="#c3c9d1" stroke="var(--color-ink)" strokeWidth="3" />
      <rect x={FRAME.x + 6} y={FRAME.y + 6} width={FRAME.w - 12} height={FRAME.h - 12} rx="8" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="2" />

      {bins.map((bin, i) =>
        i === OPEN ? (
          // vão escuro deixado pela gaveta aberta
          <rect key={bin.label} x={bin.x} y={bin.y} width={BIN_W} height={BIN_H} rx="8" fill="var(--color-ink)" />
        ) : (
          <Bin key={bin.label} {...bin} />
        )
      )}

      {/* a gaveta aberta, com as engrenagens aparecendo por cima */}
      <g className="animate-bin-out">
        <path d={gearPath(open.x + 44, open.y - 4, 26, 20, 10)} fill="#8a929e" stroke="var(--color-ink)" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx={open.x + 44} cy={open.y - 4} r="7" fill="var(--color-ink)" />
        <path d={gearPath(open.x + 92, open.y + 2, 18, 13, 8)} fill="#a9b0ba" stroke="var(--color-ink)" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx={open.x + 92} cy={open.y + 2} r="5" fill="var(--color-ink)" />
        <Bin {...open} />
      </g>
    </svg>
  );
};
