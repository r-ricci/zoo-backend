import type { KeeperModel } from "../generated/prisma/models.js";
import Animal from "./Animal.js";

export default class Keeper {
  id: KeeperModel["id"] | null;
  name: KeeperModel["name"];
  shift: KeeperModel["shift"];
  animals: Animal[] = [];

  constructor({ id = null, name, shift }: any) {
    this.id = id;
    this.name = name;
    this.shift = shift;
  }

  validate() {
    const errors = [];

    if (!this.name || typeof this.name !== "string") {
      errors.push("Il campo 'name' e' obbligatorio e deve essere una stringa.");
    }
    if (!this.shift || typeof this.shift !== "string") {
      errors.push(
        "Il campo 'shift' e' obbligatorio e deve essere una stringa.",
      );
    }

    return errors;
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      shift: this.shift,
    };
  }

  static fromPrisma(record: any) {
    if (!record) return null;
    const keeper = new Keeper({
      id: record.id,
      name: record.name,
      shift: record.shift,
    });
    if (record.animals) {
      keeper.animals = record.animals;
    }
    return keeper;
  }
}
