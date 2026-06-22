import Adoption from "../models/Adoption.js";
import { NotFoundError, ValidationError } from "../errors/AppError.js";
import type AdoptionRepository from "../repositories/AdoptionRepository.js";
import type AnimalRepository from "../repositories/AnimalRepository.js";
import type { Notifier } from "../notifiers/Notifier.js";

export default class AdoptionService {
  adoptionRepository: AdoptionRepository;
  animalRepository: AnimalRepository;
  notifier: Notifier;

  constructor(
    adoptionRepository: AdoptionRepository,
    animalRepository: AnimalRepository,
    notifier: Notifier,
  ) {
    this.adoptionRepository = adoptionRepository;
    this.animalRepository = animalRepository;
    this.notifier = notifier;
  }

  async getAll() {
    return this.adoptionRepository.findAll();
  }

  async getById(id: number) {
    const adoption = await this.adoptionRepository.findById(id);
    if (!adoption) {
      throw new NotFoundError(`Adozione con id ${id} non trovata.`);
    }
    return adoption;
  }

  async create(payload: any) {
    const adoption = new Adoption(payload);
    const errors = adoption.validate();
    if (errors.length > 0) {
      throw new ValidationError(errors.join(" "));
    }

    await this.#assertAnimalExists(adoption.animalId);

    const creato = await this.adoptionRepository.create(adoption);
    const animale = await this.animalRepository.findById(creato!.animalId);
    this.notifier.invia(
      `ciao ${adoption.sponsorName}. hai fatto un'adozione di tipo ${adoption.type} per ${animale!.name}`,
    );
    return creato;
  }

  async delete(id: number) {
    const existing = await this.adoptionRepository.findById(id);
    if (!existing) {
      throw new NotFoundError(`adozione con id ${id} non trovata`);
    }
    await this.adoptionRepository.delete(id);
  }

  async #assertAnimalExists(animalId: number) {
    const animal = await this.animalRepository.findById(animalId);
    if (!animal) {
      throw new NotFoundError(`L'animale con id ${animalId} non esiste.`);
    }
  }
}
