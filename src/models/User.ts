import type { UserModel } from "../generated/prisma/models.js";

export default class User {
  id: UserModel["id"];
  name: UserModel["name"];
  passwordHash: UserModel["passwordHash"];
  passwordSalt: UserModel["passwordSalt"];

  constructor({
    id,
    name,
    passwordHash,
    passwordSalt,
  }: {
    id: UserModel["id"];
    name: UserModel["name"];
    passwordHash: UserModel["passwordHash"];
    passwordSalt: UserModel["passwordSalt"];
  }) {
    this.id = id;
    this.name = name;
    this.passwordHash = passwordHash;
    this.passwordSalt = passwordSalt;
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
      passwordSalt: record.passwordSalt,
    });

    return user;
  }
}
