// Questa classe ha UN SOLO compito: scrivere voci di registro (log).
// Non sa nulla di animali o database: sa solo "loggare".
export default class AuditLogger {
  log(azione: string, dettagli: any) {
    const voce = { quando: new Date().toISOString(), azione, ...dettagli };
    console.log("[ZOO]", JSON.stringify(voce));
  }
}
