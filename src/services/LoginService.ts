import { AuthenticationError } from "../errors/AppError.js";
import type { Notifier } from "../notifiers/Notifier.js";
import type UserRepository from "../repositories/UserRepository.js";
import type AuditLogger from "./AuditLogger.js";

import jwt from "jsonwebtoken";

const secretKey = process.env.JWT_KEY;

function hashPassword(password: string): string {
  // senza hash per ora
  return password;
}

export default class LoginService {
  userRepository: UserRepository;
  auditLogger: AuditLogger;
  notifier: Notifier;

  constructor(
    userRepository: UserRepository,
    auditLogger: AuditLogger,
    notifier: Notifier,
  ) {
    this.userRepository = userRepository;
    this.auditLogger = auditLogger;
    this.notifier = notifier;
  }

  async authenticate(name: string, password: string): Promise<string> {
    const passwordHash = hashPassword(password);

    const user = await this.userRepository.getUserByName(name);
    if (!user) {
      throw new AuthenticationError();
    }

    if (!user.validatePassword(passwordHash)) {
      throw new AuthenticationError();
    }

    const token = jwt.sign("", secretKey, {});
  }
}
