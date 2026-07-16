export function getPrivateKey(): string {
  const privateKey = process.env.JWT_KEY;
  if (!privateKey || privateKey.length < 64) {
    throw new Error("invalid private key");
  }

  return privateKey;
}
