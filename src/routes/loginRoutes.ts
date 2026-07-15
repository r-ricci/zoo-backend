import { Router } from "express";
import asyncHandler from "../middleware/asyncHandler.js";
import type LoginController from "../controllers/LoginController.js";

export default function createLoginRouter(loginController: LoginController) {
  const router = Router();

  // perché .bind è necessario solo qui e non sulle altre rotte (ad es. animals) ??
  router.post("/", asyncHandler(loginController.login.bind(loginController)));

  return router;
}
