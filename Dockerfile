# =============================================================================
#  Dockerfile  —  La "ricetta" per costruire l'immagine del nostro servizio
# =============================================================================
#  PROGETTO TypeScript eseguito con "tsx".
#  Scelta importante: in sviluppo eseguiamo i file .ts DIRETTAMENTE con tsx
#  (niente passo di compilazione, niente cartella dist). Per coerenza, facciamo
#  la stessa cosa anche qui dentro Docker: il container avvia l'app con tsx.
#  Cosi' l'immagine si comporta esattamente come l'ambiente di sviluppo e non
#  introduciamo concetti nuovi (build, dist) che il progetto non usa.
#
#  SCELTA DELL'IMMAGINE: usiamo "node:20-slim" (Debian) invece di "alpine".
#  Motivo: Prisma usa un motore nativo che dipende da OpenSSL e dalla libc di
#  sistema. Alpine usa "musl libc" e spesso Prisma non rileva OpenSSL -> errori
#  "Could not parse schema engine response". Debian (glibc) e' piu' liscia.
# =============================================================================

# Base: Linux + Node.js 20 (versione "slim", leggera). Versione fissata per build
# riproducibili.
FROM node:22-slim

# Prisma ha bisogno di openssl per il suo motore; ca-certificates per scaricare in
# sicurezza. Puliamo la cache di apt nello stesso RUN per non gonfiare l'immagine.
RUN apt-get update && apt-get install -y --no-install-recommends \
      openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Cartella di lavoro dentro l'immagine.
WORKDIR /app

# Copiamo PRIMA solo i package*.json: cosi' Docker riusa il layer dell'install se le
# dipendenze non cambiano (build piu' veloci).
COPY package*.json ./

# Installiamo TUTTE le dipendenze (anche le devDependencies): qui ci serve "tsx", con
# cui eseguiamo i .ts. (Non usiamo --omit=dev proprio perche' tsx ci serve a runtime.)
RUN npm install

# Schema Prisma + generazione del client (e dei suoi tipi).
COPY prisma ./prisma
RUN npx prisma generate

# Tutto il resto del codice sorgente (.ts, src/, ...).
COPY . .

# SICUREZZA: non eseguiamo come root. L'immagine node ha gia' l'utente "node".
# Diamo i permessi sulla cartella (SQLite deve poter scrivere il file del DB).
RUN chmod +x docker-entrypoint.sh && chown -R node:node /app
USER node

EXPOSE 3000

# Docker controlla periodicamente che l'app risponda su /health.
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://localhost:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

ARG APP_ENV=local
ENV APP_ENV=$APP_ENV
# ENTRYPOINT: lo script applica le migrazioni del DB, poi lancia il CMD.
# CMD: avvia il server con tsx, eseguendo direttamente il .ts (come in sviluppo).
ENTRYPOINT ["./docker-entrypoint.sh"]
CMD ["npx", "tsx", "src/server.ts"]
