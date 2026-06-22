import type { AdoptionModel } from "../generated/prisma/models.js";
import Animal from "./Animal.js";

export default class Adoption {
  id: AdoptionModel["id"] | null;
  sponsorName: AdoptionModel["sponsorName"];
  type: AdoptionModel["type"];
  animalId: AdoptionModel["animalId"];
  animal: Animal | null = null;

  constructor({ id = null, sponsorName, type, animalId }: any) {
    this.id = id;
    this.sponsorName = sponsorName;
    this.type = type;
    this.animalId = Number(animalId);
  }

  validate() {
    const errors = [];

    if (this.type !== "base" && this.type !== "premium") {
      errors.push("il tipo può essere solo o 'base' o 'premium'");
    }

    if (!Number.isInteger(this.animalId) || this.animalId < 0) {
      errors.push("animalId non valido");
    }

    return errors;
  }

  toJSON() {
    return {
      id: this.id,
      sponsorName: this.sponsorName,
      type: this.type,
      animalId: this.animalId,
    };
  }

  static fromPrisma(record: any) {
    if (!record) return null;
    const adoption = new Adoption({
      id: record.id,
      sponsorName: record.sponsorName,
      type: record.type,
      animalId: record.animalId,
    });
    if (record.animal) {
      adoption.animal = record.animal;
    }
    return adoption;
  }
}
