import { execa } from "execa";
import type { ResultPromise } from "execa";
import { findFreePort } from "./port.js";
import { getProject, upsertProject } from "./registry.js";
import type { ProjectRecord } from "./types.js";

/**
 * Handles dos processos vivos ficam só em memória (não dá pra serializar
 * um ChildProcess em JSON). Se o servidor principal reiniciar, os processos
 * filhos continuam órfãos — por isso ao subir o server a gente reconcilia
 * o registry marcando tudo como "stopped".
 */
const liveProcesses = new Map<string, ResultPromise>();

export async function startProject(name: string): Promise<ProjectRecord> {
  const record = await getProject(name);
  if (!record) throw new Error(`Projeto "${name}" não encontrado`);

  if (record.status === "running" && liveProcesses.has(name)) {
    return record; // já rodando, idempotente
  }

  const port = await findFreePort();
  record.status = "starting";
  record.port = port;
  await upsertProject(record);

  const child = execa(
    "npm",
    ["run", "dev", "--", "--port", String(port), "--strictPort", "--host"],
    {
      cwd: record.path,
      env: { ...process.env, FORCE_COLOR: "0" },
      forceKillAfterDelay: 3000,
    },
  );

  liveProcesses.set(name, child);
  record.pid = child.pid ?? null;

  child.stdout?.on("data", (chunk: Buffer | string) => {
    console.log(`[${name}] ${chunk.toString().trim()}`);
  });
  child.stderr?.on("data", (chunk: Buffer | string) => {
    console.error(`[${name}] ${chunk.toString().trim()}`);
  });

  child
    .then(() => markStopped(name))
    .catch(async (err: unknown) => {
      const rec = await getProject(name);
      if (rec) {
        rec.status = "error";
        rec.lastError = err instanceof Error ? err.message : String(err);
        rec.pid = null;
        await upsertProject(rec);
      }
      liveProcesses.delete(name);
    });

  // pequena espera pra dar tempo do processo falhar cedo (porta ocupada, etc.)
  await new Promise((r) => setTimeout(r, 800));

  const current = await getProject(name);
  const isProjectRunning = current !== null && current.status === "running";
  if (isProjectRunning) {
    current.status = "running";
    await upsertProject(current);
    return current;
  }
  return (await getProject(name)) ?? record;
}

export async function stopProject(name: string): Promise<void> {
  const child = liveProcesses.get(name);
  if (child) {
    child.kill("SIGTERM");
    liveProcesses.delete(name);
  }
  await markStopped(name);
}

async function markStopped(name: string): Promise<void> {
  const rec = await getProject(name);
  if (rec) {
    rec.status = "stopped";
    rec.port = null;
    rec.pid = null;
    await upsertProject(rec);
  }
}

/** Chamar uma vez ao iniciar o servidor: nenhum processo filho sobrevive a um restart nosso */
export async function reconcileOnBoot(all: ProjectRecord[]): Promise<void> {
  for (const rec of all) {
    const isProjectStopped = rec.status !== "stopped";
    if (isProjectStopped) {
      rec.status = "stopped";
      rec.port = null;
      rec.pid = null;
      await upsertProject(rec);
    }
  }
}
