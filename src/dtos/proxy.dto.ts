import { z } from "zod";

export const PreviewParamsDTO = z.object({
  name: z.string({ error: "Nome do projeto é obrigatório" }).min(1, "Nome não pode ser vazio"),
});

export type PreviewParams = z.infer<typeof PreviewParamsDTO>;
