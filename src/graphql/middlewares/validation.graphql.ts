import type { ZodType } from "zod";
import { BadRequestException } from "../../utils/error.handle";

export const graphqlValidation = <T>(schema: ZodType<T>, args: unknown): T => {
  const validationRes = schema.safeParse(args);
  if (!validationRes.success) {
    throw new BadRequestException(JSON.stringify(validationRes.error.issues));
  }
  return validationRes.data;
};
