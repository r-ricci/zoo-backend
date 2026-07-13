import { prisma } from "../lib/prisma.js";
import User from "../models/User.js";

export default class UserRepository {
  async getUserByName(name: string) {
    const row = await prisma.user.findUnique({
      where: { name },
    });
    return User.fromPrisma(row);
  }
}
