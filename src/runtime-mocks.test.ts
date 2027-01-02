import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const files = ["src", "app"].flatMap((root) =>
  readdirSync(root, { recursive: true, encoding: "utf8" })
    .filter((name) => /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name))
    .map((name) => join(root, name)),
);

it("keeps mock switches, demo accounts and patient storage out of the app", () => {
  const banned =
    /NEXT_PUBLIC_(USE|ENABLE)_\w*MOCK|DEMO_CREDENTIALS|chd-demo-session|localStorage|sessionStorage|indexedDB|\b(mockStore|mockMode|withMockFallback)\b/;
  expect(files.length).toBeGreaterThan(200);
  expect(files.filter((file) => banned.test(readFileSync(file, "utf8")))).toEqual([]);
});

it("has no sign-in or data route of its own", () => {
  expect(existsSync("app/api")).toBe(false);
});
