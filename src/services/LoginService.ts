import crypto from "node:crypto";

import { AuthenticationError, ValidationError } from "../errors/AppError.js";
import type UserRepository from "../repositories/UserRepository.js";
import type AuditLogger from "./AuditLogger.js";
import { generateToken } from "../helpers/jwt.js";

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

  constructor(userRepository: UserRepository, auditLogger: AuditLogger) {
    this.userRepository = userRepository;
    this.auditLogger = auditLogger;
  }

  static hashPassword(password: string, salt: string): string {
    return crypto
      .createHash("sha512")
      .update(password + salt)
      .digest("hex");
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

  async getNewToken(payload: unknown): Promise<LoginResponse> {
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
      token: generateToken(user.name),
    };
  }
}
