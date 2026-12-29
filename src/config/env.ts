import 'server-only';

/** Reads configuration at request time, so one image can run in every environment. */
function read(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

export const env = {
  /** "production", "staging" or "local". Only used for display and robots.txt. */
  get appEnv() {
    return read('APP_ENV') ?? 'local';
  },
  get commitSha() {
    return read('COMMIT_SHA');
  },
  get githubToken() {
    return read('GITHUB_TOKEN');
  },
  get githubApiUrl() {
    return read('GITHUB_API_URL') ?? 'https://api.github.com';
  },
  /** Contact delivery is all-or-nothing: without every value the form is not offered. */
  get contact() {
    const apiKey = read('RESEND_API_KEY');
    const from = read('RESEND_FROM_EMAIL');
    const to = read('CONTACT_TO_EMAIL');
    if (!apiKey || !from || !to) return undefined;
    return { apiKey, from, to, apiUrl: read('RESEND_API_URL') ?? 'https://api.resend.com' };
  },
  /** How many reverse proxies append to X-Forwarded-For. An AWS load balancer is one. */
  get trustedProxies() {
    const hops = Number(read('TRUSTED_PROXY_HOPS') ?? '0');
    return Number.isInteger(hops) && hops >= 0 ? hops : 0;
  },
};
