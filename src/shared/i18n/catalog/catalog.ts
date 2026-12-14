import {
  check,
  lazy,
  parse,
  pipe,
  record,
  regex,
  string,
  union,
  type GenericSchema,
} from "valibot";

export interface LocaleCatalog {
  [key: string]: string | LocaleCatalog;
}

const catalogSchema: GenericSchema<unknown, LocaleCatalog> = pipe(
  record(
    pipe(string(), regex(/^[A-Za-z][\w-]*$/u)),
    union([pipe(string(), regex(/\S/u)), lazy(() => catalogSchema)]),
  ),
  check((catalog) => Object.keys(catalog).length > 0, "Empty translation catalog"),
);

export const parseLocaleCatalog = (value: unknown): LocaleCatalog =>
  parse(catalogSchema, value);
