import { prisma } from "../lib/prisma.js";
import Keeper from "../models/Keeper.js";

export default class KeeperRepository {
  async findAll() {
    const rows = await prisma.keeper.findMany({
      include: { animals: true },
      orderBy: { id: "asc" },
    });
    return rows.map(Keeper.fromPrisma);
  }

  async findById(id: number) {
    const row = await prisma.keeper.findUnique({
      where: { id },
      include: { animals: true },
    });
    return Keeper.fromPrisma(row);
  }

  async create(data: Keeper) {
    const row = await prisma.keeper.create({
      data: {
        name: data.name,
        shift: data.shift,
      },
      include: { animals: true },
    });
    return Keeper.fromPrisma(row);
  }

  async update(id: number, data: Keeper) {
    const row = await prisma.keeper.update({
      where: { id },
      data: data as any,
      include: { animals: true },
    });
    return Keeper.fromPrisma(row);
  }

  async delete(id: number) {
    await prisma.keeper.delete({ where: { id } });
  }
}
