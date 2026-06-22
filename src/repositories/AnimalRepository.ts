// ============================================================================
//  AnimalRepository.js  —  L'UNICO posto che parla col DB (per gli animali)
// ============================================================================
//  Pattern "Repository": isoliamo l'accesso ai dati in una classe dedicata.
//  Vantaggi: il resto dell'app non sa nulla di Prisma; i metodi hanno nomi di
//  dominio (findAll, create...); ogni record che esce diventa un'istanza Animal.
// ============================================================================

import { prisma } from "../lib/prisma.js";
import Animal from "../models/Animal.js";

export default class AnimalRepository {
  async findAll() {
    const rows = await prisma.animal.findMany({
      include: { enclosure: true },
      orderBy: { id: "asc" },
    });
    return rows.map(Animal.fromPrisma);
  }

  async findById(id: number) {
    const row = await prisma.animal.findUnique({
      where: { id },
      include: { enclosure: true },
    });
    return Animal.fromPrisma(row);
  }

  async findAdults() {
    const all = await this.findAll();
    return all.filter((a: Animal) => a!.isAdult());
  }

  async findYoungs() {
    const all = await this.findAll();
    return all.filter((a: Animal) => a!.isAdult());
  }

  async create(data: Animal) {
    const row = await prisma.animal.create({
      data: {
        name: data.name,
        species: data.species,
        age: data.age,
        enclosureId: data.enclosureId ?? null,
        weightKg: data.weightKg ?? null,
      },
      include: { enclosure: true },
    });
    return Animal.fromPrisma(row);
  }

  async update(id: number, data: Animal) {
    const row = await prisma.animal.update({
      where: { id },
      data: data as any,
      include: { enclosure: true },
    });
    return Animal.fromPrisma(row);
  }

  async delete(id: number) {
    await prisma.animal.delete({ where: { id } });
  }

  async countByEnclosure(enclosureId: number) {
    return prisma.animal.count({ where: { enclosureId } });
  }
}
