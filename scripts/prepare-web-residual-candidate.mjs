import { readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";

if (process.env.TOKEA_DISPOSABLE_CANDIDATE !== "1") {
  throw new Error("Use a disposable web candidate checkout only.");
}

// Exact proposed floors from the committed-lock scan and the prior mobile
// experiment. Registry validation and a new scan are required; these are
// candidate versions, not claims that the advisories are fixed.
const targets = {
  "brace-expansion@1": ["brace-expansion", "1.1.21"],
  "brace-expansion@5": ["brace-expansion", "5.0.12"],
  "@typescript-eslint/typescript-estree>minimatch": ["minimatch", "11.0.10"],
  "zod@4": ["zod", "4.6.6"],
};

const manifest = JSON.parse(await readFile("package.json", "utf8"));
if (manifest.dependencies?.zod !== "^3.25.76") {
  throw new Error("Unexpected root Zod declaration; re-review the candidate.");
}
for (const [name, version] of Object.values(targets)) {
  const actual = JSON.parse(
    execFileSync("npm", ["view", name + "@" + version, "version", "--json"], {
      encoding: "utf8",
      timeout: 30_000,
      stdio: ["ignore", "pipe", "pipe"],
    }),
  );
  if (actual !== version) {
    throw new Error("Registry did not confirm " + name + "@" + version);
  }
  console.log("Registry confirmed " + name + "@" + actual);
}
manifest.overrides = { ...manifest.overrides };
for (const [selector, [, version]] of Object.entries(targets)) {
  manifest.overrides[selector] = version;
}
// Explicit direct web dependency major migration; do not override all Zod
// dependents. Keep ESLint's minimatch 3.x separate from the experimental
// 11.x resolution of the TypeScript ESLint tooling.
manifest.dependencies.zod = "4.6.6";
await writeFile("package.json", JSON.stringify(manifest, null, 2) + "\n");
console.log("Prepared isolated web residual candidate; review all lock changes.");
