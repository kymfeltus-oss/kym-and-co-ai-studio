export type ApplicationFailureCode =
  | "validation"
  | "not_found"
  | "conflict"
  | "policy"
  | "invariant";

export class ApplicationFailure extends Error {
  readonly code: ApplicationFailureCode;

  constructor(code: ApplicationFailureCode, message: string) {
    super(message);
    this.name = "ApplicationFailure";
    this.code = code;
  }
}
