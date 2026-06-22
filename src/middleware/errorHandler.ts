// ============================================================================
//  errorHandler.js  —  Gestione CENTRALIZZATA degli errori
// ============================================================================
//  Un solo posto dove decidiamo come rispondere quando qualcosa va storto:
//  risposte coerenti su tutta l'API e niente try/catch sparsi nei controller.
//  In Express un middleware di errore ha QUATTRO parametri (err, req, res, next).
// ============================================================================

import { AppError } from "../errors/AppError.js";
import type { Request, Response } from "express";

// 1) Rotte inesistenti (404). Va montato DOPO tutte le rotte.
export function notFoundHandler(req: Request, res: Response, _next: any) {
  res.status(404).json({
    error: "Not Found",
    message: `La rotta ${req.method} ${req.originalUrl} non esiste.`,
  });
}

// 2) Gestore di errori vero e proprio.
export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: any,
): void {
  // Se e' un nostro AppError, sappiamo gia' status e messaggio.
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.name,
      message: err.message,
    });
  }

  // Errori noti di Prisma tradotti in risposte sensate.
  if (err.code === "P2025") {
    res
      .status(404)
      .json({ error: "NotFound", message: "Risorsa non trovata." });
  }
  if (err.code === "P2002") {
    res.status(409).json({
      error: "Conflict",
      message: "Valore gia esistente (vincolo unique).",
    });
  }

  // Qualsiasi altra cosa = bug non previsto: log dello stack, 500 generico.
  console.error("💥 Errore non gestito:", err);
  res.status(500).json({
    error: "InternalServerError",
    message: "Si e verificato un errore imprevisto.",
  });
}
