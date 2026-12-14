import { type InferOutput } from "valibot";

import { type FieldIssue } from "../generated/validation";

export type ApiIssue = InferOutput<typeof FieldIssue>;
export type ApiErrorKind =
  | "validation"
  | "network"
  | "http"
  | "contract"
  | "abort"
  | "timeout";

interface ApiErrorOptions {
  kind: ApiErrorKind;
  status?: number;
  code?: string;
  issues?: ApiIssue[];
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number | undefined;
  readonly code: string | undefined;
  readonly issues: readonly ApiIssue[];

  constructor({ kind, status, code, issues = [] }: ApiErrorOptions) {
    super(kind);
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
    this.code = code;
    this.issues = issues;
  }
}
