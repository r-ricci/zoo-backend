// ============================================================================
//  asyncHandler.js  —  Cattura gli errori delle funzioni async
// ============================================================================
//  In Express 4 un errore dentro un handler async non viene intercettato da
//  solo: la richiesta resta appesa. Invece di mettere try/catch ovunque,
//  "avvolgiamo" l'handler e colleghiamo il .catch() al next() di Express, cosi'
//  ogni errore finisce nell'errorHandler centralizzato.
// ============================================================================

import type { RequestHandler } from "express";

export default function asyncHandler(fn: any): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
