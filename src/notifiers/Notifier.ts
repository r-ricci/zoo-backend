import pino from "pino";

const logger = pino();

// 1) L'ASTRAZIONE (il "contratto").
//    È una classe base che NON fa il lavoro vero: serve solo a fissare la regola
//    "chi notifica deve avere un metodo invia(messaggio)".
//    Se qualcuno crea un notificatore e si dimentica di scrivere invia(),
//    erediterà questo metodo che lancia un errore: un promemoria che dice
//    "devi implementarmi". (In Java/C# questa sarebbe una interface.)
export class Notifier {
  invia(_messaggio: string) {
    throw new Error("Metodo invia() non implementato in questa sottoclasse");
  }
}

// 2) UN'IMPLEMENTAZIONE CONCRETA.
//    "extends Notifier" = "è un tipo di Notifier", quindi rispetta il contratto.
//    Qui il "come" è semplice: scrive il messaggio nella console del server.
export class ConsoleNotifier extends Notifier {
  override invia(messaggio: string) {
    logger.info(`[NOTIFICA] ${messaggio}`);
  }
}
