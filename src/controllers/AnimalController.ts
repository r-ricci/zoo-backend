// ============================================================================
//  AnimalController.js  —  Il "traduttore" tra HTTP e logica di business
// ============================================================================
//  Responsabilita' (e SOLO queste): leggere la richiesta (params, body, query),
//  chiamare il service, tradurre il risultato in risposta HTTP (status + json).
//  NESSUNA regola di business qui: quelle stanno nel service.
//
//  Usiamo arrow function come proprieta' di classe per "bloccare" il this,
//  cosi' possiamo passare this.getAll come callback a Express.
// ============================================================================

import type { Request, Response } from "express";
import type AnimalService from "../services/AnimalService.js";

export default class AnimalController {
  animalService: AnimalService;

  constructor(animalService: AnimalService) {
    this.animalService = animalService;
  }

  // GET /api/animals
  getAll = async (_req: Request, res: Response) => {
    const animals = await this.animalService.getAll();
    res.status(200).json(animals);
  };

  // GET /api/animals/:id
  getById = async (req: Request, res: Response) => {
    const id = Number(req.params.id); // i params sono stringhe: convertiamo
    const animal = await this.animalService.getById(id);
    res.status(200).json(animal);
  };

  // POST /api/animals
  create = async (req: Request, res: Response) => {
    const created = await this.animalService.create(req.body);
    res.status(201).json(created); // 201 = Created
  };

  // PUT /api/animals/:id
  update = async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const updated = await this.animalService.update(id, req.body);
    res.status(200).json(updated);
  };

  // DELETE /api/animals/:id
  delete = async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    await this.animalService.delete(id);
    res.status(204).send(); // 204 = No Content
  };

  // GET /api/animals/adults
  getAdults = async (_req: Request, res: Response) => {
    const animals = await this.animalService.getAdults();
    res.status(200).json(animals);
  };

  // GET /api/animals/youngs
  getYoungs = async (_req: Request, res: Response) => {
    const animals = await this.animalService.getYoungs();
    res.status(200).json(animals);
  };

  // GET /api/animals/:id/razione
  getRazione = async (req: Request, res: Response) => {
    const id = Number(req.params.id); // i params sono stringhe: convertiamo
    const razione = await this.animalService.getRazione(id);
    res.status(200).json(razione);
  };
}
