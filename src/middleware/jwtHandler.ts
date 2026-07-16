import type { Request, Response } from "express";

//import {  } from "../helpers/jwt.js";
import { AuthenticationError } from "../errors/AppError.js";

export function jwtHandler(req: Request, _res: Response, next: any) {
  let token = req.header("Authorization");
  if (!token || !token.startsWith("Bearer ")) {
    throw new AuthenticationError();
  }
  token = token.split(" ")[1]!;

  /*
  if () {
    throw new AuthenticationError;
  }
  */

  // TODO: refresh
  //       how to send new token??

  next();
}
