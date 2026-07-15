import { AuthenticationError, ValidationError } from "../errors/AppError.js";
import type UserRepository from "../repositories/UserRepository.js";
import type AuditLogger from "./AuditLogger.js";

import crypto from "node:crypto";

import jwt from "jsonwebtoken";

type LoginRequest = {
  user: string;
  password: string;
};

type LoginResponse = {
  token: string;
};

export default class LoginService {
  userRepository: UserRepository;
  auditLogger: AuditLogger;
  private privateKey: jwt.PrivateKey;

  constructor(userRepository: UserRepository, auditLogger: AuditLogger) {
    this.userRepository = userRepository;
    this.auditLogger = auditLogger;

    const privateKeyVar = process.env.JWT_KEY;
    if (!privateKeyVar || privateKeyVar.length < 64) {
      throw new Error("invalid private key");
    }
    this.privateKey = privateKeyVar;
  }

  static hashPassword(password: string, salt: string): string {
    return crypto.createHash("sha512").update(password + salt).digest("hex");
  }

  static validateRequest(payload: unknown): LoginRequest | null {
    if (
      payload &&
      typeof payload === "object" &&
      "user" in payload &&
      typeof payload.user === "string" &&
      "password" in payload &&
      typeof payload.password === "string"
    ) {
      return {
        user: payload.user,
        password: payload.password,
      };
    }

    return null;
  }

  async getToken(payload: unknown): Promise<LoginResponse> {
    const requestData = LoginService.validateRequest(payload);
    if (requestData === null) {
      throw new ValidationError();
    }

    const user = await this.userRepository.getUserByName(requestData.user);
    if (
      !user ||
      !user.validatePassword(
        LoginService.hashPassword(requestData.password, user.passwordSalt),
      )
    ) {
      throw new AuthenticationError();
    }

    this.auditLogger.log("LOGIN", { user: requestData.user });

    return {
      token: jwt.sign(
        {
          iss: "zoo-backend",
          sub: user.name,
        },
        this.privateKey,
        {
          algorithm: "HS512",
          expiresIn: "7d",
        },
      ),
    };
  }
}
