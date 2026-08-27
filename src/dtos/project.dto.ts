import { z } from "zod";

export const CreateProjectDTO = z.object({
  name: z
    .string({ error: "Nome é obrigatório" })
    .min(2, "Nome deve ter no mínimo 2 caracteres")
    .max(60, "Nome deve ter no máximo 60 caracteres")
    .regex(
      /^[a-z0-9][a-z0-9-_]{1,60}$/i,
      "Nome deve conter apenas letras, números, '-' ou '_' e começar com letra ou número"
    ),
  template: z.string().optional().default("vanilla-ts"),
});

export type CreateProjectInput = z.infer<typeof CreateProjectDTO>;

export const ProjectParamsDTO = z.object({
  name: z.string({ error: "Nome do projeto é obrigatório" }).min(1, "Nome não pode ser vazio"),
});

export type ProjectParams = z.infer<typeof ProjectParamsDTO>;
