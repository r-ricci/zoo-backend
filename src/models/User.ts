import type { UserModel } from "../generated/prisma/models.js";

export default class User {
  id: UserModel["id"];
  name: UserModel["name"];
  passwordHash: UserModel["passwordHash"];

  constructor({
    id,
    name,
    passwordHash,
  }: {
    id: number;
    name: string;
    passwordHash: string;
  }) {
    this.id = id;
    this.name = name;
    this.passwordHash = passwordHash;
  }

  validatePassword(passwordHash: string): boolean {
    return passwordHash === this.passwordHash;
  }

  static fromPrisma(record: any) {
    if (!record) {
      return null;
    }

    const user = new User({
      id: record.id,
      name: record.name,
      passwordHash: record.passwordHash,
    });

    return user;
  }
}
