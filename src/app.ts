// ============================================================================
//  app.js  —  Il "COMPOSITION ROOT": qui montiamo tutti i pezzi insieme
// ============================================================================
//  Flusso dall'interno verso l'esterno:
//    Repository (DB) -> Service (regole) -> Controller (HTTP) -> Routes (URL) -> App
//
//  Costruire qui tutte le dipendenze (Composition Root) rende l'app testabile:
//  per i test basta ricreare questa catena con dei mock. E' separato da
//  server.js apposta, cosi' i test importano l'app senza aprire una porta.
// ============================================================================

import express from "express";
import { pinoHttp } from "pino-http";
import { register, httpRequests } from "./metrics.js";

import AnimalRepository from "./repositories/AnimalRepository.js";
import EnclosureRepository from "./repositories/EnclosureRepository.js";
import KeeperRepository from "./repositories/KeeperRepository.js";
import AdoptionRepository from "./repositories/AdoptionRepository.js";

import AnimalService from "./services/AnimalService.js";
import EnclosureService from "./services/EnclosureService.js";
import KeeperService from "./services/KeeperService.js";
import AuditLogger from "./services/AuditLogger.js";
import { ConsoleNotifier } from "./notifiers/Notifier.js";
import AdoptionService from "./services/AdoptionService.js";

import AnimalController from "./controllers/AnimalController.js";
import EnclosureController from "./controllers/EnclosureController.js";
import KeeperController from "./controllers/KeeperController.js";
import AdoptionController from "./controllers/AdoptionController.js";

import createAnimalRouter from "./routes/animalRoutes.js";
import createEnclosureRouter from "./routes/enclosureRoutes.js";
import createKeeperRouter from "./routes/keeperRoutes.js";
import createAdoptionRouter from "./routes/adoptionRoutes.js";

import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";
import { jwtHandler } from "./middleware/jwtHandler.js";
import createLoginRouter from "./routes/loginRoutes.js";
import LoginController from "./controllers/LoginController.js";
import LoginService from "./services/LoginService.js";
import UserRepository from "./repositories/UserRepository.js";

export default function createApp() {
  const app = express();

  // express.json() legge il body JSON e lo mette in req.body.
  app.use(express.json());

  // Logga automaticamente OGNI richiesta: metodo, url, status e durata, in JSON.
  app.use(pinoHttp());

  // Conta ogni richiesta quando finisce.
  app.use((req, res, next) => {
    res.on("finish", () => {
      httpRequests.inc({
        method: req.method,
        route: req.path,
        status: res.statusCode,
      });
    });
    next();
  });

  // --- COSTRUZIONE DELLE DIPENDENZE (dall'interno verso l'esterno) ---
  const animalRepository = new AnimalRepository();
  const enclosureRepository = new EnclosureRepository();
  const keeperRepository = new KeeperRepository();
  const adoptionRepository = new AdoptionRepository();
  const userRepository = new UserRepository();

  const auditLogger = new AuditLogger();
  const notifier = new ConsoleNotifier();
  const animalService = new AnimalService(
    animalRepository,
    enclosureRepository,
    auditLogger,
    notifier,
  );
  const enclosureService = new EnclosureService(enclosureRepository);
  const keeperService = new KeeperService(keeperRepository);
  const adoptionService = new AdoptionService(
    adoptionRepository,
    animalRepository,
    notifier,
  );
  const loginService = new LoginService(userRepository, auditLogger);

  const animalController = new AnimalController(animalService);
  const enclosureController = new EnclosureController(enclosureService);
  const keeperController = new KeeperController(keeperService);
  const adoptionController = new AdoptionController(adoptionService);
  const loginController = new LoginController(loginService);

  // --- HEALTHCHECK ---
  app.get("/health", (_req, res) => {
    res.status(200).json({
      status: "ok",
      timestamp: new Date().toISOString(),
      env: process.env.APP_ENV ?? "local",
    });
  });

  // Endpoint che espone le metriche (lo leggerà Prometheus).
  app.get("/metrics", async (_req, res) => {
    res.set("Content-Type", register.contentType);
    res.end(await register.metrics());
  });

  app.use("/login", createLoginRouter(loginController));

  // le rotte montate sopra non sono autenticate
  //app.use("/api", jwtHandler);
  // tutte le rotte montate da qui in poi richiedono autenticazione

  // --- MONTAGGIO DELLE ROTTE ---
  if (process.env.APP_ENV !== "production") {
    app.use("/api/animals", createAnimalRouter(animalController));
  }
  app.use("/api/enclosures", createEnclosureRouter(enclosureController));
  app.use("/api/keepers", createKeeperRouter(keeperController));
  app.use("/api/adoptions", createAdoptionRouter(adoptionController));

  // --- GESTIONE ERRORI (sempre per ULTIMI) ---
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
