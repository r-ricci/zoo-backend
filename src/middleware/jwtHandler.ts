import type { Request, Response } from "express";
import jwt from "jsonwebtoken";

import { generateToken, readPrivateKey } from "../helpers/jwt.js";
import { AuthenticationError } from "../errors/AppError.js";

export function jwtHandler(req: Request, _res: Response, next: any) {
  let rawToken = req.header("Authorization");
  if (!rawToken || !rawToken.startsWith("Bearer ")) {
    throw new AuthenticationError();
  }
  rawToken = rawToken.replace("Bearer ", "");

  let decoded: unknown;
  try {
    decoded = jwt.verify(rawToken, readPrivateKey());
  } catch {
    throw new AuthenticationError();
  }

  if (
    !decoded ||
    typeof decoded !== "object" ||
    !("exp" in decoded) ||
    typeof decoded.exp !== "number" ||
    !("iat" in decoded) ||
    typeof decoded.iat !== "number" ||
    !("sub" in decoded) ||
    typeof decoded.sub !== "string"
  ) {
    throw new AuthenticationError();
  }

  // se è stato emesso da più della metà della durata totale
  if (Date.now() / 1000 - decoded.iat > (decoded.exp - decoded.iat) * 0.5) {
    const newToken = generateToken(decoded.sub);
    // come comunicare il nuovo token al client?
  }

  next();
}
