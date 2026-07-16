import crypto from "node:crypto";

import jwt from "jsonwebtoken";

import { AuthenticationError, ValidationError } from "../errors/AppError.js";
import type UserRepository from "../repositories/UserRepository.js";
import AuditLogger from "./AuditLogger.js";
import { getPrivateKey } from "../helpers/jwt.js";

type LoginRequest = {
  user: string;
  password: string;
};

type RefreshRequest = {
  token: string;
  refreshToken: string;
};

type LoginResponse = {
  token: string;
  refreshToken: string;
};

export default class LoginService {
  userRepository: UserRepository;
  auditLogger: AuditLogger;
  private privateKey: string;

  constructor(userRepository: UserRepository, auditLogger: AuditLogger) {
    this.userRepository = userRepository;
    this.auditLogger = auditLogger;
    this.privateKey = getPrivateKey();
  }

  static hashPassword(password: string, salt: string): string {
    return crypto
      .createHash("sha512")
      .update(password + salt)
      .digest("hex");
  }

  static validateLoginRequest(payload: unknown): LoginRequest | null {
    if (
      !payload ||
      typeof payload !== "object" ||
      !("user" in payload) ||
      typeof payload.user !== "string" ||
      !("password" in payload) ||
      typeof payload.password !== "string"
    ) {
      return null;
    }

    return {
      user: payload.user,
      password: payload.password,
    };
  }

  static validateRefreshRequest(payload: unknown): RefreshRequest | null {
    if (
      !payload ||
      typeof payload !== "object" ||
      !("token" in payload) ||
      typeof payload.token !== "string" ||
      !("refreshToken" in payload) ||
      typeof payload.refreshToken !== "string"
    ) {
      return null;
    }

    return { token: payload.token, refreshToken: payload.refreshToken };
  }

  generateToken(
    userName: string,
    expiresIn: string,
    payload?: jwt.JwtPayload,
  ): string {
    return jwt.sign(payload ?? {}, this.privateKey, {
      algorithm: "HS512",
      expiresIn: expiresIn as any,
      audience: "zoo-api",
      issuer: "zoo-backend",
      subject: userName,
    });
  }

  async getNewToken(payload: unknown): Promise<LoginResponse> {
    const requestData = LoginService.validateLoginRequest(payload);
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

    this.auditLogger.log("NEW TOKEN", { user: requestData.user });

    return {
      token: this.generateToken(user.name, "15m", { forRefresh: false }),
      refreshToken: this.generateToken(user.name, "1d", { forRefresh: true }),
    };
  }

  async refreshToken(payload: unknown): Promise<LoginResponse> {
    const requestData = LoginService.validateRefreshRequest(payload);
    if (requestData === null) {
      throw new ValidationError();
    }

    let decoded: unknown;
    try {
      decoded = jwt.verify(requestData.token, this.privateKey, {
        ignoreExpiration: true,
        issuer: "zoo-backend",
        audience: "zoo-api",
      });
    } catch {
      throw new AuthenticationError();
    }

    if (
      !decoded ||
      typeof decoded !== "object" ||
      !("sub" in decoded) ||
      typeof decoded.sub !== "string" ||
      !("forRefresh" in decoded) ||
      typeof decoded.forRefresh !== "boolean"
    ) {
      throw new ValidationError();
    }

    let decodedRefresh: unknown;
    try {
      decodedRefresh = jwt.verify(requestData.refreshToken, this.privateKey, {
        issuer: "zoo-backend",
        audience: "zoo-api",
      });
    } catch {
      throw new AuthenticationError();
    }

    if (
      !decodedRefresh ||
      typeof decodedRefresh !== "object" ||
      !("sub" in decodedRefresh) ||
      typeof decodedRefresh.sub !== "string" ||
      !("forRefresh" in decodedRefresh) ||
      typeof decodedRefresh.forRefresh !== "boolean"
    ) {
      throw new ValidationError();
    }

    if (
      decoded.sub != decodedRefresh.sub ||
      decoded.forRefresh !== false ||
      decodedRefresh.forRefresh !== true
    ) {
      throw new AuthenticationError();
    }

    const user = await this.userRepository.getUserByName(decoded.sub);
    if (!user) {
      throw new AuthenticationError();
    }

    this.auditLogger.log("REFRESH TOKEN", { user: decoded.sub });

    return {
      token: this.generateToken(user.name, "15m", { forRefresh: false }),
      refreshToken: this.generateToken(user.name, "1d", { forRefresh: true }),
    };
  }
}
