import type { Request, Response } from "express";
import type KeeperService from "../services/KeeperService.js";

export default class KeeperController {
  keeperService: KeeperService;

  constructor(keeperService: KeeperService) {
    this.keeperService = keeperService;
  }

  // GET /api/keepers
  getAll = async (_req: Request, res: Response) => {
    const keepers = await this.keeperService.getAll();
    res.status(200).json(keepers);
  };

  // GET /api/keepers/:id
  getById = async (req: Request, res: Response) => {
    const id = Number(req.params.id); // i params sono stringhe: convertiamo
    const keeper = await this.keeperService.getById(id);
    res.status(200).json(keeper);
  };

  // POST /api/keepers
  create = async (req: Request, res: Response) => {
    const created = await this.keeperService.create(req.body);
    res.status(201).json(created); // 201 = Created
  };

  // PUT /api/keepers/:id
  update = async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const updated = await this.keeperService.update(id, req.body);
    res.status(200).json(updated);
  };

  // DELETE /api/keepers/:id
  delete = async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    await this.keeperService.delete(id);
    res.status(204).send(); // 204 = No Content
  };
}
