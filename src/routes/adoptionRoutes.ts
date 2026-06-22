import { Router } from "express";
import asyncHandler from "../middleware/asyncHandler.js";
import AdoptionController from "../controllers/AdoptionController.js";

export default function createAdoptionRouter(
  adoptionController: AdoptionController,
) {
  const router = Router();

  router.get("/", asyncHandler(adoptionController.getAll));
  router.get("/:id", asyncHandler(adoptionController.getById));
  router.post("/", asyncHandler(adoptionController.create));
  router.delete("/:id", asyncHandler(adoptionController.delete));

  return router;
}
