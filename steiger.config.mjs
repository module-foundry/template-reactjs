import fsd from "@feature-sliced/steiger-plugin";

export default [
  ...fsd.configs.recommended,
  {
    rules: {
      "fsd/import-locality": "error",
      "fsd/insignificant-slice": "warn",
      "fsd/no-wildcard-exports": "error",
    },
  },
  {
    files: ["./src/shared/styles/**"],
    rules: { "fsd/public-api": "off" },
  },
];
