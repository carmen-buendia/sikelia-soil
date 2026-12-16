// apps/web/components/features/dashboard/components/SoilProfile.tsx
"use client";

const COLORS = {
  chloro: "#4F7A5C",
  solar: "#E69A45",
  ink: "#2C352C",
  paper: "#F8F7F2",
  border: "#E8E2D6",
  blue: "#3E7CB1",
};

interface SoilProfileProps {
  organicCarbon: number | null; // %
  moisture: number | null; // %
  mycorrhizae: number | null; // nodos activos
  depth: number; // cm
}

export function SoilProfile({
  organicCarbon,
  moisture,
  mycorrhizae,
  depth,
}: SoilProfileProps) {
  const ocValue = organicCarbon ?? 0;
  const moistureValue = moisture ?? 0;
  const mycorrhizaeValue = mycorrhizae ?? 0;

  const om = Math.min(ocValue / 5, 1); // 0–5% → 0–1
  const moist = Math.min(moistureValue / 100, 1);
  const mycOpacity = Math.min(mycorrhizaeValue / 10, 0.55);

  const moistureLabel = moisture != null ? `${Math.round(moisture)}%` : "—";

  return (
    <div className="w-full">
      <svg viewBox="0 0 420 340" className="w-full h-auto">
        <defs>
          <pattern
            id="sp-grid"
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 20 0 L 0 0 0 20"
              fill="none"
              stroke={COLORS.border}
              strokeWidth="0.5"
            />
          </pattern>
        </defs>

        <rect width="420" height="340" fill={COLORS.paper} />
        <rect width="420" height="340" fill="url(#sp-grid)" />

        {/* Columna de suelo */}
        <rect
          x="120"
          y="40"
          width="180"
          height="260"
          fill={COLORS.paper}
          stroke={COLORS.ink}
          strokeWidth="1"
        />

        {/* Capa 0–10cm */}
        <rect
          x="120"
          y="40"
          width="180"
          height="60"
          fill={COLORS.ink}
          opacity={0.12 + om * 0.55}
        />
        {/* Capa 10–30cm */}
        <rect
          x="120"
          y="100"
          width="180"
          height="100"
          fill={COLORS.ink}
          opacity={0.08 + om * 0.3}
        />
        {/* Capa 30–profundidad */}
        <rect
          x="120"
          y="200"
          width="180"
          height="100"
          fill={COLORS.ink}
          opacity={0.04 + om * 0.15}
        />

        {/* Líneas de profundidad */}
        {[40, 100, 200, 300].map((y) => (
          <line
            key={y}
            x1="120"
            y1={y}
            x2="300"
            y2={y}
            stroke={COLORS.ink}
            strokeWidth="0.5"
            strokeDasharray="3 3"
            opacity="0.4"
          />
        ))}

        {/* Etiquetas de profundidad */}
        {[
          { y: 40, label: "0" },
          { y: 100, label: "10" },
          { y: 200, label: "30" },
          { y: 300, label: `${depth}` },
        ].map(({ y, label }) => (
          <text
            key={y}
            x="110"
            y={y + 4}
            textAnchor="end"
            fontSize="10"
            fontFamily="monospace"
            fill={COLORS.ink}
            opacity="0.6"
          >
            {label} cm
          </text>
        ))}

        {/* Raíces */}
        {Array.from({ length: 7 }).map((_, i) => {
          const angle = (i - 3) * 15;
          const rad = (angle * Math.PI) / 180;
          const len = 130 + (i % 2) * 30;
          const x1 = 210;
          const y1 = 40;
          const x2 = 210 + Math.sin(rad) * len * 0.6;
          const y2 = 40 + Math.cos(rad) * len;
          return (
            <path
              key={i}
              d={`M ${x1} ${y1} Q ${(x1 + x2) / 2 + (i - 3) * 5} ${(y1 + y2) / 2} ${x2} ${y2}`}
              fill="none"
              stroke={COLORS.chloro}
              strokeWidth="1"
              opacity={0.3 + om * 0.5}
            />
          );
        })}

        {/* Micelio */}
        {Array.from({ length: 12 }).map((_, i) => {
          const y = 60 + i * 18;
          const amp = 15 + (i % 3) * 8;
          return (
            <path
              key={`myc-${i}`}
              d={`M 125 ${y} Q 210 ${y - amp} 295 ${y}`}
              fill="none"
              stroke={COLORS.solar}
              strokeWidth="0.6"
              opacity={mycOpacity}
            />
          );
        })}

        {/* Sensores */}
        {[
          { y: 70, label: "S1" },
          { y: 150, label: "S2" },
          { y: 240, label: "S3" },
        ].map(({ y, label }) => (
          <g key={label}>
            <circle
              cx="240"
              cy={y}
              r="5"
              fill={COLORS.paper}
              stroke={COLORS.ink}
              strokeWidth="1.5"
            />
            <circle cx="240" cy={y} r="2" fill={COLORS.chloro} />
            <text
              x="255"
              y={y + 4}
              fontSize="9"
              fontFamily="monospace"
              fill={COLORS.ink}
              opacity="0.6"
            >
              {label}
            </text>
          </g>
        ))}

        {/* Barra de humedad */}
        <rect x="320" y="40" width="6" height="260" fill={COLORS.border} />
        {moisture != null && (
          <rect
            x="320"
            y={40 + 260 * (1 - moist)}
            width="6"
            height={260 * moist}
            fill={COLORS.blue}
          />
        )}
        <text
          x="342"
          y="46"
          fontSize="9"
          fontFamily="monospace"
          fill={COLORS.blue}
          opacity="0.9"
        >
          {moistureLabel}
        </text>

        {/* Etiqueta inferior */}
        <rect
          x="150"
          y="316"
          width="120"
          height="18"
          fill={COLORS.paper}
          stroke={COLORS.border}
        />
        <text
          x="210"
          y="329"
          textAnchor="middle"
          fontSize="8"
          fontFamily="monospace"
          fill={COLORS.ink}
          opacity="0.6"
          letterSpacing="1.5"
        >
          SECCIÓN DEL SUELO
        </text>
      </svg>
    </div>
  );
}
