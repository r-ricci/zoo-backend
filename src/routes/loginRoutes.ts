import { Router } from "express";
import asyncHandler from "../middleware/asyncHandler.js";
import type LoginController from "../controllers/LoginController.js";

export default function createLoginRouter(loginController: LoginController) {
  const router = Router();

  router.post("/", asyncHandler(loginController.login));

  return router;
}
