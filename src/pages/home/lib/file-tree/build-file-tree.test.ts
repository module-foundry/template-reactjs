import { describe, expect, it } from "vitest";

import { buildFileTree } from "./build-file-tree";

describe("project file tree", () => {
  it("groups paths by directory and sorts folders before files at every level", () => {
    const paths = [
      "/vite.config.ts",
      "/src/index.ts",
      "/src/pages/home/index.ts",
      "/src/app/index.ts",
      "/src/app/entrypoint/app.tsx",
      "/package.json",
    ];

    const tree = buildFileTree(paths);

    expect(tree).toEqual([
      {
        name: "src",
        children: [
          {
            name: "app",
            children: [
              { name: "entrypoint", children: [{ name: "app.tsx" }] },
              { name: "index.ts" },
            ],
          },
          {
            name: "pages",
            children: [{ name: "home", children: [{ name: "index.ts" }] }],
          },
          { name: "index.ts" },
        ],
      },
      { name: "package.json" },
      { name: "vite.config.ts" },
    ]);
  });
});
