import { AuthenticationError } from "../errors/AppError.js";
import type UserRepository from "../repositories/UserRepository.js";
import type AuditLogger from "./AuditLogger.js";

import jwt from "jsonwebtoken";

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

  async getToken(name: string, password: string): Promise<LoginResponse> {
    const passwordHash = LoginService.hashPassword(password);

    const user = await this.userRepository.getUserByName(name);
    if (!user || !user.validatePassword(passwordHash)) {
      throw new AuthenticationError();
    }

    const token = jwt.sign(
      {
        iss: "zoo-backend",
        sub: name,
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
