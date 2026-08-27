import { createServer } from "node:net";

/**
 * Pede ao SO uma porta livre (bind na porta 0) e devolve o número escolhido.
 * Evita colisão quando vários projetos sobem ao mesmo tempo.
 */
export function findFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.unref();
    server.on("error", reject);
    server.listen(0, () => {
      const address = server.address();
      const isValidAddress =
        address !== null && typeof address === "object" && "port" in address;
      if (isValidAddress) {
        const port = address.port;
        server.close(() => resolve(port));
      } else {
        server.close();
        reject(new Error("Não foi possível obter uma porta livre"));
      }
    });
  });
}
