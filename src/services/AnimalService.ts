// ============================================================================
//  AnimalService.js  —  La LOGICA DI BUSINESS degli animali
// ============================================================================
//  Il service e' il "cervello": sta tra il controller (HTTP) e il repository
//  (DB), e contiene le REGOLE (validazione, 404, capienza recinto).
//
//  Dependency Injection: riceve i repository nel costruttore invece di
//  crearseli da solo, cosi' nei test possiamo passargli dei mock.
// ============================================================================

import Animal from "../models/Animal.js";
import {
  NotFoundError,
  ValidationError,
  ConflictError,
} from "../errors/AppError.js";
import { dietaPerSpecie } from "../diets/Diet.js";
import type AnimalRepository from "../repositories/AnimalRepository.js";
import type EnclosureRepository from "../repositories/EnclosureRepository.js";
import AuditLogger from "./AuditLogger.js";
import type { Notifier } from "../notifiers/Notifier.js";

export default class AnimalService {
  animalRepository: AnimalRepository;
  enclosureRepository: EnclosureRepository;
  auditLogger: AuditLogger;
  notifier: Notifier;

  constructor(
    animalRepository: AnimalRepository,
    enclosureRepository: EnclosureRepository,
    auditLogger: AuditLogger,
    notifier: Notifier,
  ) {
    this.animalRepository = animalRepository;
    this.enclosureRepository = enclosureRepository;
    this.auditLogger = auditLogger;
    this.notifier = notifier;
  }

  async getAll() {
    return this.animalRepository.findAll();
  }

  async getById(id: number) {
    const animal = await this.animalRepository.findById(id);
    if (!animal) {
      throw new NotFoundError(`Animale con id ${id} non trovato.`);
    }
    return animal;
  }

  async getRazione(id: number) {
    const animal = await this.getById(id); // riusa il controllo 404 già scritto
    const dieta = dietaPerSpecie(animal.species as any);
    return {
      animale: animal.name,
      specie: animal.species,
      razione: dieta.razioneGiornaliera(animal),
    };
  }

  async getAdults() {
    return this.animalRepository.findAdults();
  }

  async getYoungs() {
    return this.animalRepository.findYoungs();
  }

  async create(payload: any) {
    const animal = new Animal(payload ?? {});
    const errors = animal.validate();
    if (errors.length > 0) {
      throw new ValidationError(errors.join(" "));
    }

    if (animal.enclosureId != null) {
      await this.#assertEnclosureHasRoom(animal.enclosureId);
    }

    const creato = await this.animalRepository.create(animal);
    if (creato!.enclosureId != null) {
      const recinto = await this.enclosureRepository.findById(
        creato!.enclosureId,
      );
      if (recinto && recinto.isFull()) {
        this.notifier.invia(`Il recinto "${recinto.name}" è ora pieno`);
      }
    }
    this.auditLogger.log("ANIMALE_CREATO", {
      id: creato!.id,
      nome: creato!.name,
    });
    return creato;
  }

  async update(id: number, payload: any) {
    const existing = await this.animalRepository.findById(id);
    if (!existing) {
      throw new NotFoundError(`Animale con id ${id} non trovato.`);
    }

    const merged = new Animal({ ...existing, ...payload, id });
    const errors = merged.validate();
    if (errors.length > 0) {
      throw new ValidationError(errors.join(" "));
    }

    if (
      payload.enclosureId != null &&
      payload.enclosureId !== existing.enclosureId
    ) {
      await this.#assertEnclosureHasRoom(payload.enclosureId);
    }

    return this.animalRepository.update(id, {
      name: merged.name,
      species: merged.species,
      age: merged.age,
      enclosureId: merged.enclosureId,
      weightKg: merged.weightKg,
    } as any);
  }

  async delete(id: number) {
    const existing = await this.animalRepository.findById(id);
    if (!existing) {
      throw new NotFoundError(`Animale con id ${id} non trovato.`);
    }
    await this.animalRepository.delete(id);
  }

  // Metodo privato (#): verifica che il recinto esista e non sia pieno.
  async #assertEnclosureHasRoom(enclosureId: number) {
    const enclosure = await this.enclosureRepository.findById(enclosureId);
    if (!enclosure) {
      throw new ValidationError(`Il recinto con id ${enclosureId} non esiste.`);
    }
    if (enclosure.isFull()) {
      throw new ConflictError(
        `Il recinto "${enclosure.name}" e' pieno (capienza ${enclosure.capacity}).`,
      );
    }
  }
}
