// ============================================================================
//  Animal.js  —  Il MODELLO DI DOMINIO "Animale" (una classe pura)
// ============================================================================
//  Differenza chiave:
//   - Il "model" di Prisma (schema.prisma) descrive la TABELLA del database.
//   - Questa classe Animal descrive l'animale nella LOGICA dell'app: dati +
//     comportamenti (validazione, regole, come si presenta verso l'esterno).
// ============================================================================

import type { AnimalModel } from "../generated/prisma/models.js";
import Enclosure from "./Enclosure.js";

export default class Animal {
  id: AnimalModel["id"] | null = null;
  name: AnimalModel["name"];
  species: AnimalModel["species"];
  age: AnimalModel["age"];
  enclosureId: AnimalModel["enclosureId"] | null = null;
  weightKg: AnimalModel["weightKg"] | null = null;
  enclosure: Enclosure | null = null;

  constructor({ id, name, species, age, enclosureId, weightKg }: any) {
    if (id !== undefined) {
      this.id = id;
    }

    this.name = name;
    this.species = species;
    this.age = age;

    if (enclosureId !== undefined) {
      this.enclosureId = enclosureId;
    }

    if (weightKg !== undefined) {
      this.weightKg = weightKg;
    }
  }

  validate() {
    const errors = [];

    if (!this.name || typeof this.name !== "string") {
      errors.push("Il campo 'name' e' obbligatorio e deve essere una stringa.");
    }
    if (!this.species || typeof this.species !== "string") {
      errors.push(
        "Il campo 'species' e' obbligatorio e deve essere una stringa.",
      );
    }
    if (!Number.isInteger(this.age) || this.age < 0) {
      errors.push("Il campo 'age' deve essere un intero >= 0.");
    }
    if (
      this.weightKg !== null &&
      (typeof this.weightKg !== "number" || this.weightKg <= 0)
    ) {
      errors.push("weightKg, se presente, deve essere > 0");
    }

    return errors;
  }

  isAdult(): boolean {
    return this.age >= 2;
  }

  isYoung(): boolean {
    return this.age < 2;
  }

  toJSON() {
    return {
      id: this.id!,
      name: this.name,
      species: this.species,
      age: this.age,
      enclosureId: this.enclosureId,
      weightKg: this.weightKg,
      isAdult: this.isAdult(),
    };
  }

  static fromPrisma(record: any) {
    if (!record) return null;
    const animal = new Animal({
      id: record.id,
      name: record.name,
      species: record.species,
      age: record.age,
      enclosureId: record.enclosureId,
      weightKg: record.weightKg,
    });
    if (record.enclosure) {
      animal.enclosure = record.enclosure;
    }
    return animal;
  }
}
