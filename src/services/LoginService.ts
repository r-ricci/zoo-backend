import { AuthenticationError, BadReqError } from "../errors/AppError.js";
import type UserRepository from "../repositories/UserRepository.js";
import type AuditLogger from "./AuditLogger.js";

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

  static hashPassword(password: string): string {
    // senza hash per ora
    return password;
  }

  static validateRequest(payload: any): LoginRequest | null {
    return null;
  }

  // TODO: log with auditLogger
  async getToken(payload: any): Promise<LoginResponse> {
    const requestData = LoginService.validateRequest(payload);
    if (requestData === null) {
      throw new BadReqError();
    }

    const passwordHash = LoginService.hashPassword(requestData.password);

    const user = await this.userRepository.getUserByName(requestData.user);
    if (!user || !user.validatePassword(passwordHash)) {
      throw new AuthenticationError();
    }

    const token = jwt.sign(
      {
        iss: "zoo-backend",
        sub: user.name,
      },
      this.privateKey,
      {
        algorithm: "HS512",
        expiresIn: "7d",
      },
    );

    return {
      token: token,
    };
  }
}
