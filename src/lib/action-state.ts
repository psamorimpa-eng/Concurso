import { ZodError } from "zod";

export interface ActionState<TShape = Record<string, unknown>> {
  success: boolean;
  message: string;
  errors?: Partial<Record<keyof TShape, string>>;
}

export function zodErrorsToState<TShape extends Record<string, unknown>>(
  error: ZodError,
): Partial<Record<keyof TShape, string>> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0]);
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors as Partial<Record<keyof TShape, string>>;
}

export function ok(message: string): ActionState {
  return { success: true, message };
}

export function fail(message: string, errors?: Partial<Record<string, string>>): ActionState {
  return { success: false, message, errors };
}
