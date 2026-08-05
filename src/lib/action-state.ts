import { ZodError } from "zod";

export interface ActionState<TErrors = Record<string, string>> {
  success: boolean;
  message: string;
  errors?: Partial<TErrors>;
}

export function zodErrorsToState<TErrors extends Record<string, unknown>>(
  error: ZodError,
): Partial<TErrors> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0]);
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors as Partial<TErrors>;
}

export function ok(message: string): ActionState {
  return { success: true, message };
}

export function fail(message: string, errors?: Partial<Record<string, string>>): ActionState {
  return { success: false, message, errors: errors as Record<string, string> | undefined };
}
