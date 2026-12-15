import { readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";

if (process.env.TOKEA_DISPOSABLE_CANDIDATE !== "1") {
  throw new Error("Run only inside a disposable mobile candidate.");
}
const pkg = JSON.parse(await readFile("package.json", "utf8"));
const fingerprint = JSON.parse(
  await readFile("node_modules/@expo/fingerprint/package.json", "utf8"),
);
if (fingerprint.version !== "0.21.10" || fingerprint.dependencies?.minimatch !== "^10.2.6") {
  throw new Error("Fingerprint parent has changed; inspect before experimenting.");
}
const version = "11.0.10";
const registry = (name, field) =>
  JSON.parse(
    execFileSync("npm", ["view", name, field, "--json"], {
      encoding: "utf8",
      timeout: 30_000,
      stdio: ["ignore", "pipe", "pipe"],
    }),
  );
if (registry("minimatch@" + version, "version") !== version) {
  throw new Error("Registry did not confirm proposed minimatch version.");
}
console.log("Registry confirmed minimatch@" + version);
console.log("Installed fingerprint requires:", fingerprint.dependencies.minimatch);
console.log(
  "Latest fingerprint registry metadata (informational, not installed):",
  JSON.stringify(registry("@expo/fingerprint@latest", "dependencies.minimatch")),
);
pkg.overrides = {
  ...pkg.overrides,
  "@expo/fingerprint>minimatch": version,
};
await writeFile("package.json", JSON.stringify(pkg, null, 2) + "\n");
console.log("Prepared experimental parent-scoped override only.");
