import { prisma } from "../lib/prisma.js";
import Adoption from "../models/Adoption.js";

export default class AdoptionRepository {
  async findAll() {
    const rows = await prisma.adoption.findMany({
      include: { animal: true },
      orderBy: { id: "asc" },
    });
    return rows.map(Adoption.fromPrisma);
  }

  async findById(id: number) {
    const row = await prisma.adoption.findUnique({
      where: { id },
      include: { animal: true },
    });
    return Adoption.fromPrisma(row);
  }

  async create(data: Adoption) {
    const row = await prisma.adoption.create({
      data: {
        sponsorName: data.sponsorName,
        type: data.type,
        animalId: data.animalId,
      },
    });
    return Adoption.fromPrisma(row);
  }

  async delete(id: number) {
    await prisma.adoption.delete({ where: { id } });
  }
}
