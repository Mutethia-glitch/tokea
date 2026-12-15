import { readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { createHash } from "node:crypto";

// Run only in a disposable checkout. Versions below come from the advisory
// ranges in run 49587619604; registry availability is checked before editing.
const plans = {
  api: {
    directory: "services/api",
    dependencies: { nodemailer: "10.1.4", sharp: "0.35.6" },
  },
  "web-critical": {
    directory: ".",
    overrides: { "cross-spawn": "7.1.1", "shell-quote": "1.11.0" },
  },
  "web-followup": {
    directory: ".",
    devDependencies: { vite: "8.1.6", vitest: "4.1.12" },
    overrides: {
      "cross-spawn": "7.1.1",
      "shell-quote": "1.11.0",
      "js-yaml": "4.3.2",
      "launch-editor": "2.14.2",
      nanoid: "3.3.18",
      seroval: "1.6.11",
      "source-map-js": "1.2.2",
      ws: "8.23.0",
    },
  },
  "mobile-experiment": {
    directory: "apps/mobile",
    // Expo fingerprint declares ^10.2.6. This intentionally crosses a major
    // version ONLY in an experimental artifact, never in the accepted lock.
    overrides: { minimatch: "11.0.8" },
  },
};

const scope = process.argv[2];
if (!Object.hasOwn(plans, scope)) throw new Error("Unknown candidate scope.");
if (process.env.TOKEA_DISPOSABLE_CANDIDATE !== "1")
  throw new Error("Use a disposable checkout; set TOKEA_DISPOSABLE_CANDIDATE=1 there only.");
const { directory, ...changes } = plans[scope];
const manifest = resolve(directory, "package.json");
const original = await readFile(manifest, "utf8");
const pkg = JSON.parse(original);
for (const [section, entries] of Object.entries(changes)) {
  for (const [name, version] of Object.entries(entries)) {
    const actual = JSON.parse(
      execFileSync("npm", ["view", name + "@" + version, "version", "--json"], {
        encoding: "utf8", timeout: 30_000, stdio: ["ignore", "pipe", "pipe"],
      }),
    );
    if (actual !== version) throw new Error("Registry did not confirm " + name + "@" + version);
    console.log("Registry confirmed " + name + "@" + actual);
  }
  pkg[section] = { ...pkg[section], ...entries };
}
await writeFile(manifest, JSON.stringify(pkg, null, 2) + "\n");
console.log("Prepared " + scope + " candidate from " + createHash("sha256").update(original).digest("hex"));
