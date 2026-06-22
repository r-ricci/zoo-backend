// ============================================================================
//  Enclosure.js  —  Il MODELLO DI DOMINIO "Recinto"
// ============================================================================
//  Stessa filosofia di Animal.js: una classe che unisce dati e comportamenti.
//  Qui mostriamo anche regole piu' interessanti: posti liberi e capienza.
// ============================================================================

import type { EnclosureModel } from "../generated/prisma/models.js";
import Animal from "./Animal.js";

export default class Enclosure {
  id: EnclosureModel["id"] | null = null;
  name: EnclosureModel["name"];
  habitat: EnclosureModel["habitat"];
  capacity: EnclosureModel["capacity"];
  animals: Animal[];

  constructor({ id = null, name, habitat, capacity, animals = [] }: any) {
    this.id = id;
    this.name = name;
    this.habitat = habitat;
    this.capacity = capacity;
    this.animals = animals; // puo' arrivare dalla join di Prisma
  }

  // --- VALIDAZIONE ---
  validate() {
    const errors = [];

    if (!this.name || typeof this.name !== "string") {
      errors.push("Il campo 'name' e' obbligatorio e deve essere una stringa.");
    }
    if (!this.habitat || typeof this.habitat !== "string") {
      errors.push(
        "Il campo 'habitat' e' obbligatorio e deve essere una stringa.",
      );
    }
    if (!Number.isInteger(this.capacity) || this.capacity <= 0) {
      errors.push("Il campo 'capacity' deve essere un intero > 0.");
    }

    return errors;
  }

  // --- LOGICA DI DOMINIO ---
  get occupancy() {
    return this.animals ? this.animals.length : 0;
  }

  get availableSpots() {
    return this.capacity - this.occupancy;
  }

  isFull() {
    return this.occupancy >= this.capacity;
  }

  // --- RAPPRESENTAZIONE PUBBLICA ---
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      habitat: this.habitat,
      capacity: this.capacity,
      occupancy: this.occupancy,
      availableSpots: this.availableSpots,
      isFull: this.isFull(),
      animals: this.animals?.map((a) => ({
        id: a.id,
        name: a.name,
        species: a.species,
        age: a.age,
      })),
    };
  }

  // --- FACTORY da Prisma ---
  static fromPrisma(record: any) {
    if (!record) return null;
    return new Enclosure({
      id: record.id,
      name: record.name,
      habitat: record.habitat,
      capacity: record.capacity,
      animals: record.animals ?? [],
    });
  }
}
