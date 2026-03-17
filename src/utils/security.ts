export function validateSecretToken(
  queryToken: string | undefined,
  envSecret: string | undefined
): boolean {
  if (!envSecret) return true; // no secret configured = open (dev mode)
  if (!queryToken) return false;
  return queryToken === envSecret;
}
