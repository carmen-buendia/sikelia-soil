// apps/web/components/features/auth/ClearCacheOnMount.tsx
"use client";

import { useEffect } from "react";
import { invalidateAllClientCaches } from "@/lib/cache/clientCacheRegistry";

/**
 * Limpia todas las cachés de módulo al montar la página.
 * Se usa en /login y /register para garantizar que el siguiente
 * usuario arranca con el estado en blanco.
 */
export function ClearCacheOnMount() {
  useEffect(() => {
    invalidateAllClientCaches();
  }, []);
  return null;
}
