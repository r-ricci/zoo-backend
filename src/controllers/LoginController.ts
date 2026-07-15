import type { Request, Response } from "express";
import type LoginService from "../services/LoginService.js";

export default class LoginController {
  loginService: LoginService;

  constructor(loginService: LoginService) {
    this.loginService = loginService;
  }

  async login(req: Request, res: Response): Promise<void> {
    const tokenResp = await this.loginService.getToken(
      req.body.user,
      req.body.password,
    );
    res.status(200).json(tokenResp);
  }
}
