// Una classe base + una sottoclasse per ogni tipo di dieta (POLIMORFISMO).

import Animal from "../models/Animal.js";

export class Diet {
  // Metodo "contratto": ogni sottoclasse lo riscrive a modo suo.
  razioneGiornaliera(_animal: Animal) {
    throw new Error("Implementami in una sottoclasse");
  }
}

export class Carnivoro extends Diet {
  override razioneGiornaliera(animal: Animal) {
    return { tipo: "carne", kg: (animal.weightKg ?? 100) * 0.02 };
  }
}
export class Erbivoro extends Diet {
  override razioneGiornaliera(animal: Animal) {
    return { tipo: "fieno", kg: (animal.weightKg ?? 100) * 0.05 };
  }
}
export class Onnivoro extends Diet {
  override razioneGiornaliera(animal: Animal) {
    return { tipo: "misto", kg: (animal.weightKg ?? 100) * 0.03 };
  }
}
export class Pescivoro extends Diet {
  override razioneGiornaliera(animal: Animal) {
    return { tipo: "pesce", kg: (animal.weightKg ?? 50) * 0.03 };
  }
}

// Mappa: a ogni specie la sua dieta. Aggiungere una specie = aggiungere una riga.
const PER_SPECIE = {
  Leone: new Carnivoro(),
  Zebra: new Erbivoro(),
  Giraffa: new Erbivoro(),
  Gorilla: new Onnivoro(),
  Pappagallo: new Onnivoro(),
  Pinguino: new Pescivoro(),
};

export function dietaPerSpecie(species: keyof typeof PER_SPECIE) {
  return PER_SPECIE[species] ?? new Diet(); // errore se la specie è sconosciuta
}
