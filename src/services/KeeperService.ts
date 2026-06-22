import Keeper from "../models/Keeper.js";
import { NotFoundError, ValidationError } from "../errors/AppError.js";
import type KeeperRepository from "../repositories/KeeperRepository.js";

export default class KeeperService {
  keeperRepository: KeeperRepository;

  constructor(keeperRepository: KeeperRepository) {
    this.keeperRepository = keeperRepository;
  }

  async getAll() {
    return this.keeperRepository.findAll();
  }

  async getById(id: number) {
    const keeper = await this.keeperRepository.findById(id);
    if (!keeper) {
      throw new NotFoundError(`Keeper con id ${id} non trovato.`);
    }
    return keeper;
  }

  async create(payload: any) {
    const keeper = new Keeper(payload);
    const errors = keeper.validate();
    if (errors.length > 0) {
      throw new ValidationError(errors.join(" "));
    }

    return this.keeperRepository.create(keeper);
  }

  async update(id: number, payload: any) {
    const existing = await this.keeperRepository.findById(id);
    if (!existing) {
      throw new NotFoundError(`Keepere con id ${id} non trovato.`);
    }

    const merged = new Keeper({ ...existing, ...payload, id });
    const errors = merged.validate();
    if (errors.length > 0) {
      throw new ValidationError(errors.join(" "));
    }

    return this.keeperRepository.update(id, {
      name: merged.name,
      shift: merged.shift,
    } as any);
  }

  async delete(id: number) {
    const existing = await this.keeperRepository.findById(id);
    if (!existing) {
      throw new NotFoundError(`Keeper con id ${id} non trovato.`);
    }
    await this.keeperRepository.delete(id);
  }
}
