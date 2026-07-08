// ============================================================================
//  server.js  —  L'AVVIO vero e proprio del server HTTP
// ============================================================================
//  Unica responsabilita': creare l'app e metterla in ascolto su una porta.
//  Separato da app.js cosi' i test importano la logica senza aprire una porta.
// ============================================================================

import { prisma } from "./lib/prisma.js";
import pino from "pino";

import createApp from "./app.js";

const logger = pino();

const PORT = process.env.PORT || 3000;

const app = createApp();

const server = app.listen(PORT, () => {
  logger.info(`🦁 Zoo API in ascolto su http://localhost:${PORT}`);
  logger.info(`   Healthcheck: http://localhost:${PORT}/health`);
});

// --- GRACEFUL SHUTDOWN ---
// Quando il processo viene fermato chiudiamo ordinatamente: prima il server
// HTTP, poi la connessione al database.
async function shutdown(signal: string) {
  logger.info(`\n${signal} ricevuto: arresto in corso...`);
  server.close(async () => {
    await prisma.$disconnect();
    logger.info("Connessioni chiuse. Arrivederci! 👋");
    process.exit(0);
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
