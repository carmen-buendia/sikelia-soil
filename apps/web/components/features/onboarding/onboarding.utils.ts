export interface FetchResult {
  ok: boolean;
  status: number;
  data: unknown;
}

export function getMissingOnboardingSteps(
  credentials: FetchResult,
  boundary: FetchResult,
) {
  const hasCredentials =
    credentials.ok &&
    Boolean(
      (credentials.data as { configured?: boolean } | null)?.configured,
    );
  const hasBoundary =
    boundary.ok &&
    Boolean((boundary.data as { type?: string } | null)?.type);

  return {
    credentialsMissing: credentials.ok && !hasCredentials,
    boundaryMissing: boundary.ok && !hasBoundary,
  };
}
