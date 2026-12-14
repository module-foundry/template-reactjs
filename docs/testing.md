# Testing

Vitest is the single test runner and uses Node. Colocate meaningful behavioral unit tests with the module as `*.test.ts`. Cover trust boundaries, auth state, integration error handling and other logic where a defect changes public behavior. Use small fake transports or SDK callbacks inside unit tests.

1. State the public invariant. Add a focused test and run `pnpm test <path>` to observe the expected failure.
2. Make the smallest production change that passes the test. Rerun the targeted test and then `pnpm check`.
3. Keep test selection and existing assertions intact. Change an assertion only when the requirements changed. Explain the new contract and verify it independently.
4. Use relevant static checks for config, copy and styles. Avoid DOM emulation and browser test dependencies for this starter.

Type-level fixtures use native TS7. Only deliberate negative type fixtures use `@ts-expect-error`. Architecture and CSS negative fixtures can be run in temporary files and removed afterwards. CI checks a frozen install and a separate dependency audit. Repository maintainers can make CI jobs required and review changes to tests or quality rules before merging.
