import type z from "zod";
import type { updateOrganizationSchema } from "../validations/organization.validation.js";

export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>;
