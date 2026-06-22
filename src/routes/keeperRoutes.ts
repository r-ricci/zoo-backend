import { Router } from "express";
import asyncHandler from "../middleware/asyncHandler.js";
import type KeeperController from "../controllers/KeeperController.js";

export default function createKeeperRouter(keeperController: KeeperController) {
  const router = Router();

  router.get("/", asyncHandler(keeperController.getAll));
  router.get("/:id", asyncHandler(keeperController.getById));
  router.post("/", asyncHandler(keeperController.create));
  router.put("/:id", asyncHandler(keeperController.update));
  router.delete("/:id", asyncHandler(keeperController.delete));

  return router;
}
