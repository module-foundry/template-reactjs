const GENERATED_DIR = "./src/shared/api/generated";
const VALIDATION_FILE = "validation.ts";
const API_CONTRACT = "./src/shared/api/contract/starter-api.yaml";

export default {
  client: {
    input: API_CONTRACT,
    output: {
      target: `${GENERATED_DIR}/client.ts`,
      mode: "split",
      schemas: { path: `${GENERATED_DIR}/client-schemas.ts`, mode: "single" },
      client: "fetch",
      clean: [`!${VALIDATION_FILE}`],
      override: { fetch: { useRuntimeFetcher: true } },
    },
  },
  validation: {
    input: API_CONTRACT,
    output: {
      target: `${GENERATED_DIR}/${VALIDATION_FILE}`,
      client: "valibot",
      override: {
        valibot: {
          strict: { body: true },
          exactOptional: true,
          generateReusableSchemas: true,
          unsupported: "error",
        },
      },
    },
  },
};
