import { Config } from "jest";

const config: Config = {
  preset: "ts-jest",
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  moduleFileExtensions: ["ts", "tsx", "js", "jsx"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    "\\.(css|sass|scss)$": "<rootDir>/jest.styleMock.cjs",
    "^i18next$": "<rootDir>/node_modules/i18next/dist/cjs/i18next.js",
  },
};

export default config;
