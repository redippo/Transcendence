import { z } from "zod";

export const updateCompanySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Company name must be at least 2 characters")
      .max(100)
      .optional(),
    description: z.string().trim().max(500).nullable().optional(),
    location: z.string().trim().max(100).nullable().optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.name !== undefined ||
      data.description !== undefined ||
      data.location !== undefined,
    { message: "Provide at least one field to update (name, description, or location)" }
  );