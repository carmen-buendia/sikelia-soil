// apps/web/components/features/onboarding/OnboardingGuard.tsx
"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

interface FetchResult {
  ok: boolean;
  status: number;
  data: unknown;
}

async function fetchJSON(url: string): Promise<FetchResult> {
  try {
    const res = await fetch(url);
    if (!res.ok) return { ok: false, status: res.status, data: null };
    const data = await res.json().catch(() => null);
    return { ok: true, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

const SKIP_PREFIXES = ["/onboarding", "/configuration"];

export function OnboardingGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (SKIP_PREFIXES.some((p) => pathname.startsWith(p))) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setReady(true);
      return;
    }

    let cancelled = false;

    Promise.all([
      fetchJSON("/api/user/copernicus-credentials"),
      fetchJSON("/api/farm/boundary"),
    ]).then(([credsRes, boundaryRes]) => {
      if (cancelled) return;

      // Contrato del endpoint /api/user/copernicus-credentials:
      //   { configured: boolean, instanceId?: string, clientId?: string, updatedAt?: string }
      //   → NO tiene `secretSet`. Usa `configured`.
      const hasCreds =
        credsRes.ok &&
        Boolean((credsRes.data as { configured?: boolean } | null)?.configured);

      // Contrato de /api/farm/boundary:
      //   null → sin parcela
      //   GeoJSON Feature → { type: "Feature", geometry: {...} }
      const hasBoundary =
        boundaryRes.ok &&
        Boolean((boundaryRes.data as { type?: string } | null)?.type);

      const credsMissing = credsRes.ok && !hasCreds;
      const boundaryMissing = boundaryRes.ok && !hasBoundary;

      if (credsMissing || boundaryMissing) {
        router.replace("/onboarding");
        return;
      }

      setReady(true);
    });

    return () => {
      cancelled = true;
    };
  }, [pathname, router]);

  if (!ready) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="font-mono text-xs uppercase tracking-widest text-ink/50">
          Cargando…
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
