import type AdoptionService from "../services/AdoptionService.js";
import type { Request, Response } from "express";

export default class AdoptionController {
  adoptionService: AdoptionService;

  constructor(adoptionService: AdoptionService) {
    this.adoptionService = adoptionService;
  }

  getAll = async (_: Request, res: Response) => {
    const adoptions = await this.adoptionService.getAll();
    res.status(200).json(adoptions);
  };

  getById = async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const adoption = await this.adoptionService.getById(id);
    res.status(200).json(adoption);
  };

  create = async (req: Request, res: Response) => {
    const created = await this.adoptionService.create(req.body);
    res.status(201).json(created);
  };

  delete = async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    await this.adoptionService.delete(id);
    res.status(204).send();
  };
}
