export interface RuntimeConfig {
  apiKey: string;
  apiSecret: string;
  appUrl: string;
  databaseUrl: string;
  scopes: string[];
}

export function requireEnv(
  env: NodeJS.ProcessEnv,
  name: string,
): string {
  const value = env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function parseScopes(raw: string | undefined): string[] {
  return (raw ?? "")
    .split(",")
    .map((scope) => scope.trim())
    .filter((scope) => scope.length > 0);
}

export function getRuntimeConfig(
  env: NodeJS.ProcessEnv = process.env,
): RuntimeConfig {
  return {
    apiKey: requireEnv(env, "SHOPIFY_API_KEY"),
    apiSecret: requireEnv(env, "SHOPIFY_API_SECRET"),
    appUrl: requireEnv(env, "SHOPIFY_APP_URL"),
    databaseUrl: requireEnv(env, "DATABASE_URL"),
    scopes: parseScopes(env.SCOPES),
  };
}
