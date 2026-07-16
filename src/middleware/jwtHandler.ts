import type { Request, Response } from "express";
import jwt from "jsonwebtoken";

import { ValidationError, AuthenticationError } from "../errors/AppError.js";
import { getPrivateKey } from "../helpers/jwt.js";

export function jwtHandler(req: Request, _res: Response, next: any) {
  let token = req.header("Authorization");
  if (!token) {
    throw new AuthenticationError();
  }
  if (!token.startsWith("Bearer ")) {
    throw new ValidationError();
  }
  token = token.replace("Bearer ", "");

  let decoded: unknown;
  try {
    decoded = jwt.verify(token, getPrivateKey(), {
      issuer: "zoo-backend",
      audience: "zoo-api",
    });
  } catch {
    throw new AuthenticationError();
  }

  if (
    !decoded ||
    typeof decoded !== "object" ||
    !("forRefresh" in decoded) ||
    typeof decoded.forRefresh !== "boolean"
  ) {
    throw new ValidationError();
  }

  if (decoded.forRefresh) {
    throw new AuthenticationError();
  }

  next();
}
