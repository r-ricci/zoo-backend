import jwt from "jsonwebtoken";

export function readPrivateKey(): string {
  const privateKey = process.env.JWT_KEY;
  if (!privateKey || privateKey.length < 64) {
    throw new Error("invalid private key");
  }
  return privateKey;
}

export function generateToken(userName: string): string {
  return jwt.sign(
    {
      iss: "zoo-backend",
      sub: userName,
    },
    readPrivateKey(),
    {
      algorithm: "HS512",
      expiresIn: "7d",
    },
  );
}
