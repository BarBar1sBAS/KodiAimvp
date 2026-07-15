function required(name: string, fallback?: string): string {
  const v = process.env[name] ?? fallback;
  if (!v) throw new Error(`Missing env ${name}`);
  return v;
}

export const env = {
  port: Number(process.env.PORT ?? 3001),
  webOrigin: required("WEB_ORIGIN", "http://localhost:5173"),
  authSecret: required(
    "BETTER_AUTH_SECRET",
    "dev-only-secret-change-me-32chars!!",
  ),
  authUrl: required("BETTER_AUTH_URL", "http://localhost:3001"),
  deepseekApiKey: process.env.DEEPSEEK_API_KEY ?? "",
  deepseekBaseUrl: process.env.DEEPSEEK_BASE_URL ?? "https://api.deepseek.com",
  deepseekModel: process.env.DEEPSEEK_MODEL ?? "deepseek-chat",
  /** Offline landing fixtures when true, or when API key is empty. */
  demoMode: (process.env.DEMO_MODE ?? "true").toLowerCase() === "true",
  isProd: process.env.NODE_ENV === "production",
};
