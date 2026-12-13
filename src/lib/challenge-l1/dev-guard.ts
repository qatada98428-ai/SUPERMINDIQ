/**
 * SUPER MIND CHALLENGE — Level 1
 * Local Development Preview Gate
 *
 * Ensures dev preview routes and internal QA inspection endpoints are
 * STRICTLY unavailable on Vercel / public production hosts (returns 404).
 */

export function isLocalDevPreviewAllowed(hostHeader?: string | null): boolean {
  // Never allow on Vercel deployments or production builds
  if (
    process.env.VERCEL === "1" ||
    process.env.VERCEL_ENV === "production" ||
    process.env.NODE_ENV === "production"
  ) {
    return false;
  }

  const normalizedHost = (hostHeader || "").trim().toLowerCase();
  const isLocalHost =
    normalizedHost === "localhost" ||
    normalizedHost.startsWith("localhost:") ||
    normalizedHost === "127.0.0.1" ||
    normalizedHost.startsWith("127.0.0.1:") ||
    normalizedHost === "[::1]" ||
    normalizedHost.startsWith("[::1]:");

  return normalizedHost === "" || isLocalHost;
}
