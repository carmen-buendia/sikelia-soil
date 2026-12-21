// apps/web/app/(app)/onboarding/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Check,
  KeyRound,
  MapPin,
  ExternalLink,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { DataCard, Button } from "@sikelia-soil/ui";
import { invalidateAllClientCaches } from "@/lib/cache/clientCacheRegistry";

type Step = "loading" | "copernicus" | "parcel" | "done";

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("loading");
  const [hasCopernicus, setHasCopernicus] = useState(false);
  const [hasParcel, setHasParcel] = useState(false);

  // Form Copernicus
  const [instanceId, setInstanceId] = useState("");
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [savingCop, setSavingCop] = useState(false);
  const [copError, setCopError] = useState<string | null>(null);

  // Form Parcela
  const [lat, setLat] = useState("37.6353");
  const [lng, setLng] = useState("14.41153");
  const [radius, setRadius] = useState("150");
  const [parcelName, setParcelName] = useState("Mi Finca");
  const [savingParcel, setSavingParcel] = useState(false);
  const [parcelError, setParcelError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/user/copernicus-credentials")
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch("/api/farm/boundary")
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ]).then(([creds, boundary]) => {
      // El endpoint GET devuelve { instanceId, clientId, secretSet, updatedAt }
      // o null si no hay. `secretSet: true` significa "tiene credenciales guardadas".
      const hasCreds = Boolean(creds?.secretSet);
      const hasB = Boolean(boundary && boundary.type);

      setHasCopernicus(hasCreds);
      setHasParcel(hasB);

      if (hasCreds && hasB) {
        router.replace("/dashboard");
        return;
      }
      setStep(hasCreds ? "parcel" : "copernicus");
    });
  }, [router]);

  async function saveCopernicus() {
    setSavingCop(true);
    setCopError(null);
    try {
      const res = await fetch("/api/user/copernicus-credentials", {
        // ⚠️ PUT, no POST. El endpoint BYOK expone GET/PUT/DELETE.
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instanceId: instanceId.trim(),
          clientId: clientId.trim() || undefined,
          clientSecret: clientSecret.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCopError(data.error ?? "No se pudo guardar");
        return;
      }
      // El endpoint requiere los 3 campos; si el usuario no puso clientId/secret,
      // el PUT habrá devuelto 400. Aquí ya sabemos que ok === true.
      invalidateAllClientCaches();
      setHasCopernicus(true);
      setClientSecret("");
      setStep("parcel");
    } finally {
      setSavingCop(false);
    }
  }

  async function saveParcel() {
    setSavingParcel(true);
    setParcelError(null);
    try {
      const latN = Number(lat.replace(",", "."));
      const lngN = Number(lng.replace(",", "."));
      const radiusN = Math.max(20, Math.min(5000, Number(radius) || 150));

      if (!Number.isFinite(latN) || !Number.isFinite(lngN)) {
        setParcelError("Introduce coordenadas válidas");
        return;
      }

      const dLat = radiusN / 111320;
      const dLng = radiusN / (111320 * Math.cos((latN * Math.PI) / 180));

      const boundary = {
        type: "Feature",
        properties: {},
        geometry: {
          type: "Polygon",
          coordinates: [
            [
              [lngN - dLng, latN - dLat],
              [lngN + dLng, latN - dLat],
              [lngN + dLng, latN + dLat],
              [lngN - dLng, latN + dLat],
              [lngN - dLng, latN - dLat],
            ],
          ],
        },
      };

      const res = await fetch("/api/farm/boundary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: parcelName.trim() || "Mi Finca",
          boundary,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setParcelError(data.error ?? "No se pudo guardar la parcela");
        return;
      }
      invalidateAllClientCaches();
      setHasParcel(true);
      setStep("done");
      setTimeout(() => router.push("/dashboard"), 1200);
    } finally {
      setSavingParcel(false);
    }
  }

  if (step === "loading") {
    return (
      <div className="max-w-3xl mx-auto py-16 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-ink/50">
          Comprobando tu cuenta…
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <Sparkles className="w-6 h-6 text-chloro" />
          <h1 className="text-3xl font-serif font-bold text-ink">
            Bienvenido a SikeliaSoil
          </h1>
        </div>
        <p className="font-sans text-base text-ink/70">
          En 2 pasos tendrás tu cuenta lista para monitorizar tu suelo con datos
          satelitales reales.
        </p>
      </div>

      {/* Stepper */}
      <ol className="flex items-center gap-3">
        <StepDot
          number={1}
          label="Conectar Copernicus"
          done={hasCopernicus}
          active={step === "copernicus"}
        />
        <div
          className={`flex-1 h-0.5 ${hasCopernicus ? "bg-chloro" : "bg-ink/10"}`}
        />
        <StepDot
          number={2}
          label="Definir parcela"
          done={hasParcel}
          active={step === "parcel"}
        />
      </ol>

      {/* STEP 1: Copernicus */}
      {(step === "copernicus" || step === "parcel" || step === "done") && (
        <DataCard
          className={`p-6 transition-opacity ${
            step !== "copernicus" ? "opacity-60" : ""
          }`}
        >
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 bg-chloro/10 border border-chloro/30 flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5 text-chloro" />
            </div>
            <div className="flex-1">
              <h2 className="font-serif font-bold text-ink text-lg">
                {hasCopernicus
                  ? "Copernicus conectado ✓"
                  : "Conecta tu cuenta Copernicus"}
              </h2>
              <p className="font-mono text-xs text-ink/60 mt-1">
                {hasCopernicus
                  ? "Puedes cambiar tus credenciales cuando quieras desde Configuración."
                  : "Gratis, tarda ~1 min. Cada usuario usa su propia cuenta: tu privacidad y tu cuota son solo tuyas."}
              </p>
            </div>
          </div>

          {!hasCopernicus && (
            <>
              <ol className="text-sm text-ink/70 list-decimal pl-5 space-y-1 mb-4">
                <li>
                  Crea una cuenta gratuita en{" "}
                  <a
                    href="https://dataspace.copernicus.eu/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-chloro underline inline-flex items-center gap-1"
                  >
                    Copernicus Data Space <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
                <li>
                  En{" "}
                  <b>
                    Sentinel Hub → Configuration Utility → New configuration
                  </b>
                  , crea una con template <i>Simple</i>.
                </li>
                <li>
                  Copia el <b>Instance ID</b> (Service endpoints → ID) y pégalo
                  aquí abajo.
                </li>
              </ol>

              <div className="space-y-3">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-widest font-bold text-ink/60 mb-1">
                    Instance ID (obligatorio)
                  </label>
                  <input
                    type="text"
                    value={instanceId}
                    onChange={(e) => setInstanceId(e.target.value)}
                    placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                    className="w-full px-3 py-2 border border-ink/20 !rounded-none bg-paper text-ink font-mono text-sm focus:outline-none focus:border-ink"
                    autoComplete="off"
                  />
                </div>

                <details className="text-xs text-ink/60">
                  <summary className="cursor-pointer font-mono text-[10px] uppercase tracking-wider select-none">
                    + Añadir OAuth (para las gráficas de series temporales)
                  </summary>
                  <div className="space-y-3 pt-3">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest font-bold text-ink/60 mb-1">
                        client_id
                      </label>
                      <input
                        type="text"
                        value={clientId}
                        onChange={(e) => setClientId(e.target.value)}
                        placeholder="sh-xxxx..."
                        className="w-full px-3 py-2 border border-ink/20 !rounded-none bg-paper text-ink font-mono text-sm"
                        autoComplete="off"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest font-bold text-ink/60 mb-1">
                        client_secret
                      </label>
                      <input
                        type="password"
                        value={clientSecret}
                        onChange={(e) => setClientSecret(e.target.value)}
                        className="w-full px-3 py-2 border border-ink/20 !rounded-none bg-paper text-ink font-mono text-sm"
                        autoComplete="new-password"
                      />
                    </div>
                  </div>
                </details>
              </div>

              {copError && (
                <p className="font-mono text-xs text-red-600 font-bold mt-3">
                  {copError}
                </p>
              )}

              <div className="mt-4">
                <Button
                  onClick={saveCopernicus}
                  disabled={
                    savingCop ||
                    !instanceId.trim() ||
                    !clientId.trim() ||
                    !clientSecret.trim()
                  }
                  variant="cta"
                  icon={<ArrowRight className="w-4 h-4" />}
                >
                  {savingCop ? "Guardando…" : "Guardar y continuar"}
                </Button>
              </div>
            </>
          )}
        </DataCard>
      )}

      {/* STEP 2: Parcela */}
      {step === "parcel" && (
        <DataCard className="p-6">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 bg-chloro/10 border border-chloro/30 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5 text-chloro" />
            </div>
            <div className="flex-1">
              <h2 className="font-serif font-bold text-ink text-lg">
                Define tu parcela
              </h2>
              <p className="font-mono text-xs text-ink/60 mt-1">
                Copernicus usará este perímetro para darte los índices de
                vegetación y humedad de tu finca.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest font-bold text-ink/60 mb-1">
                Nombre
              </label>
              <input
                type="text"
                value={parcelName}
                onChange={(e) => setParcelName(e.target.value)}
                className="w-full px-3 py-2 border border-ink/20 !rounded-none bg-paper text-ink font-mono text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest font-bold text-ink/60 mb-1">
                  Latitud
                </label>
                <input
                  type="text"
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  className="w-full px-3 py-2 border border-ink/20 !rounded-none bg-paper text-ink font-mono text-sm"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest font-bold text-ink/60 mb-1">
                  Longitud
                </label>
                <input
                  type="text"
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
                  className="w-full px-3 py-2 border border-ink/20 !rounded-none bg-paper text-ink font-mono text-sm"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest font-bold text-ink/60 mb-1">
                  Radio (m)
                </label>
                <input
                  type="number"
                  value={radius}
                  onChange={(e) => setRadius(e.target.value)}
                  min="20"
                  max="5000"
                  className="w-full px-3 py-2 border border-ink/20 !rounded-none bg-paper text-ink font-mono text-sm"
                />
              </div>
            </div>
          </div>

          {parcelError && (
            <p className="font-mono text-xs text-red-600 font-bold mt-3">
              {parcelError}
            </p>
          )}

          <div className="mt-4 flex gap-4 items-center">
            <Button
              onClick={saveParcel}
              disabled={savingParcel}
              variant="cta"
              icon={<ArrowRight className="w-4 h-4" />}
            >
              {savingParcel ? "Guardando…" : "Guardar y empezar"}
            </Button>
            <Link
              href="/configuration"
              className="font-mono text-xs uppercase tracking-wider text-ink/60 hover:text-ink underline"
            >
              Pegar GeoJSON en su lugar
            </Link>
          </div>
        </DataCard>
      )}

      {/* DONE */}
      {step === "done" && (
        <DataCard className="p-6 border-chloro/40 bg-chloro/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-chloro text-white flex items-center justify-center rounded-full">
              <Check className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-ink text-lg">
                ¡Todo listo!
              </h2>
              <p className="font-mono text-xs text-ink/60 mt-1">
                Redirigiendo a tu panel…
              </p>
            </div>
          </div>
        </DataCard>
      )}
    </div>
  );
}

function StepDot({
  number,
  label,
  done,
  active,
}: {
  number: number;
  label: string;
  done: boolean;
  active: boolean;
}) {
  return (
    <li className="flex items-center gap-2 shrink-0">
      <span
        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
          done
            ? "bg-chloro text-white"
            : active
              ? "bg-ink text-paper"
              : "bg-ink/10 text-ink/40"
        }`}
      >
        {done ? <Check className="w-4 h-4" /> : number}
      </span>
      <span
        className={`font-mono text-xs uppercase tracking-wider font-bold ${
          active ? "text-ink" : done ? "text-chloro" : "text-ink/40"
        }`}
      >
        {label}
      </span>
    </li>
  );
}
