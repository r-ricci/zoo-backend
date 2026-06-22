// ============================================================================
//  EnclosureRepository.js  —  Accesso dati per i recinti
// ============================================================================
//  Stesso pattern di AnimalRepository. Usiamo 'include: animals' per riportare
//  anche gli animali ospitati: cosi' la classe Enclosure calcola occupazione e
//  posti liberi.
// ============================================================================

import { prisma } from "../lib/prisma.js";
import Enclosure from "../models/Enclosure.js";

export default class EnclosureRepository {
  async findAll() {
    const rows = await prisma.enclosure.findMany({
      include: { animals: true },
      orderBy: { id: "asc" },
    });
    return rows.map(Enclosure.fromPrisma);
  }

  async findById(id: number) {
    const row = await prisma.enclosure.findUnique({
      where: { id },
      include: { animals: true },
    });
    return Enclosure.fromPrisma(row);
  }

  // Cerca per nome: serve a impedire recinti duplicati (name e' @unique).
  async findByName(name: string) {
    const row = await prisma.enclosure.findUnique({ where: { name } });
    return Enclosure.fromPrisma(row);
  }

  async create(data: Enclosure) {
    const row = await prisma.enclosure.create({
      data: {
        name: data.name,
        habitat: data.habitat,
        capacity: data.capacity,
      },
      include: { animals: true },
    });
    return Enclosure.fromPrisma(row);
  }

  async update(id: number, data: Enclosure) {
    const row = await prisma.enclosure.update({
      where: { id },
      data: data as any,
      include: { animals: true },
    });
    return Enclosure.fromPrisma(row);
  }

  async delete(id: number) {
    // Grazie a onDelete: SetNull, gli animali NON vengono cancellati.
    await prisma.enclosure.delete({ where: { id } });
  }
}
