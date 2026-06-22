// ============================================================================
//  animalRoutes.js  —  Mappa gli URL agli handler del controller
// ============================================================================
//  Il "router" di Express associa metodo HTTP + percorso -> funzione.
//  Usiamo una FACTORY che riceve il controller gia' pronto (dependency
//  injection): chi monta il router decide quale controller usare.
// ============================================================================

import { Router } from "express";
import asyncHandler from "../middleware/asyncHandler.js";
import type AnimalController from "../controllers/AnimalController.js";

export default function createAnimalRouter(animalController: AnimalController) {
  const router = Router();

  router.get("/", asyncHandler(animalController.getAll));
  router.get("/:id", asyncHandler(animalController.getById));
  router.post("/", asyncHandler(animalController.create));
  router.put("/:id", asyncHandler(animalController.update));
  router.delete("/:id", asyncHandler(animalController.delete));
  router.get("/adults", asyncHandler(animalController.getAdults));
  router.get("/youngs", asyncHandler(animalController.getYoungs));
  router.get("/:id/razione", asyncHandler(animalController.getRazione));

  return router;
}
