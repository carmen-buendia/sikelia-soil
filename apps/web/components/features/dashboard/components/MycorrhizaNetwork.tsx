// apps/web/components/features/dashboard/components/MycorrhizaNetwork.tsx
"use client";

const COLORS = {
  chloro: "#4F7A5C",
  solar: "#E69A45",
  ink: "#2C352C",
  paper: "#F8F7F2",
  border: "#E8E2D6",
  stone: "#B8B8B8",
};

interface MycorrhizaNetworkProps {
  soilHealth: number | null; // 0–100
  organicCarbon: number | null; // %
  moisture: number | null; // %
  mycorrhizae: number | null; // nodos activos
}

export function MycorrhizaNetwork({
  soilHealth,
  organicCarbon,
  moisture,
  mycorrhizae,
}: MycorrhizaNetworkProps) {
  const mycelOpacity =
    mycorrhizae != null && mycorrhizae > 0 ? Math.min(mycorrhizae / 8, 0.4) : 0;

  const shiLabel = soilHealth != null ? `${Math.round(soilHealth)}` : "—";
  const cosLabel = organicCarbon != null ? `${organicCarbon}%` : "—";
  const moistureLabel = moisture != null ? `${Math.round(moisture)}%` : "—";

  return (
    <div className="w-full">
      <svg viewBox="0 0 600 420" className="w-full h-auto">
        <defs>
          <pattern
            id="mn-grid"
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke={COLORS.border}
              strokeWidth="0.4"
            />
          </pattern>
        </defs>

        <rect width="600" height="420" fill={COLORS.paper} />
        <rect width="600" height="420" fill="url(#mn-grid)" />

        {/* Micelio de fondo */}
        <g opacity={mycelOpacity}>
          {Array.from({ length: 6 }).map((_, i) => {
            const y = 120 + i * 35;
            return (
              <path
                key={i}
                d={`M 60 ${y} Q 200 ${y - 40 + i * 5} 300 ${y} T 540 ${y + 20 - i * 4}`}
                fill="none"
                stroke={COLORS.stone}
                strokeWidth="1"
              />
            );
          })}
        </g>

        {/* Ejes dashed */}
        <line
          x1="300"
          y1="40"
          x2="300"
          y2="360"
          stroke={COLORS.ink}
          strokeWidth="0.8"
          strokeDasharray="4 6"
          opacity="0.3"
        />
        <line
          x1="40"
          y1="210"
          x2="560"
          y2="210"
          stroke={COLORS.ink}
          strokeWidth="0.8"
          strokeDasharray="4 6"
          opacity="0.3"
        />

        {/* Rama superior — Salud del suelo */}
        <path
          d="M 300 210 Q 180 180 150 140"
          fill="none"
          stroke={COLORS.chloro}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M 300 210 Q 420 180 450 140"
          fill="none"
          stroke={COLORS.chloro}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="150" cy="140" r="8" fill={COLORS.chloro} />
        <circle cx="450" cy="140" r="8" fill={COLORS.chloro} />
        <text
          x="150"
          y="120"
          textAnchor="middle"
          fontSize="10"
          fontFamily="monospace"
          fill={COLORS.chloro}
          fontWeight="bold"
        >
          {shiLabel}
        </text>
        <text
          x="450"
          y="120"
          textAnchor="middle"
          fontSize="10"
          fontFamily="monospace"
          fill={COLORS.chloro}
          fontWeight="bold"
        >
          SHI
        </text>

        {/* Rama central — Carbono */}
        <path
          d="M 300 210 Q 200 210 150 210"
          fill="none"
          stroke={COLORS.solar}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M 300 210 Q 400 210 450 210"
          fill="none"
          stroke={COLORS.solar}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="150" cy="210" r="8" fill={COLORS.solar} />
        <circle cx="450" cy="210" r="8" fill={COLORS.solar} />
        <text
          x="150"
          y="238"
          textAnchor="middle"
          fontSize="10"
          fontFamily="monospace"
          fill={COLORS.solar}
          fontWeight="bold"
        >
          {cosLabel}
        </text>
        <text
          x="450"
          y="238"
          textAnchor="middle"
          fontSize="10"
          fontFamily="monospace"
          fill={COLORS.solar}
          fontWeight="bold"
        >
          COS
        </text>

        {/* Rama inferior — Agua */}
        <path
          d="M 300 210 Q 180 240 150 280"
          fill="none"
          stroke={COLORS.ink}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M 300 210 Q 420 240 450 280"
          fill="none"
          stroke={COLORS.ink}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="150" cy="280" r="8" fill={COLORS.ink} />
        <circle cx="450" cy="280" r="8" fill={COLORS.ink} />
        <text
          x="150"
          y="308"
          textAnchor="middle"
          fontSize="10"
          fontFamily="monospace"
          fill={COLORS.ink}
          fontWeight="bold"
        >
          {moistureLabel}
        </text>
        <text
          x="450"
          y="308"
          textAnchor="middle"
          fontSize="10"
          fontFamily="monospace"
          fill={COLORS.ink}
          fontWeight="bold"
        >
          AGUA
        </text>

        {/* Nodo central */}
        <circle
          cx="300"
          cy="210"
          r="16"
          fill={COLORS.paper}
          stroke={COLORS.ink}
          strokeWidth="3"
        />
        <circle cx="300" cy="210" r="5" fill={COLORS.ink} />

        {/* Etiqueta inferior */}
        <rect
          x="220"
          y="380"
          width="160"
          height="20"
          fill={COLORS.paper}
          stroke={COLORS.border}
        />
        <text
          x="300"
          y="394"
          textAnchor="middle"
          fontSize="8"
          fontFamily="monospace"
          fill={COLORS.ink}
          opacity="0.6"
          letterSpacing="1.5"
        >
          RED DE SENSORES Y MICORRIZAS
        </text>
      </svg>
    </div>
  );
}
