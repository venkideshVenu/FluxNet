#!/usr/bin/env node
// Prints latest.json, the file the in-app updater downloads to learn about a
// new version. Used by the release workflow after `tauri bundle` has written
// the installer and its .sig file.
//
//   node scripts/updater-manifest.mjs v1.0.0 src-tauri/target/release/bundle/nsis > latest.json

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = "https://github.com/venkideshVenu/FluxNet";

/** Builds the manifest from the file names in the NSIS bundle folder. */
export function buildManifest(tag, files, readSignature, now = new Date()) {
  const version = tag.replace(/^v/, "");
  const installer = files.find((f) => f.endsWith("-setup.exe"));
  if (!installer || !files.includes(`${installer}.sig`)) {
    throw new Error(
      "No signed *-setup.exe found; is TAURI_SIGNING_PRIVATE_KEY set?",
    );
  }
  return {
    version,
    notes: `${REPO}/releases/tag/v${version}`,
    pub_date: now.toISOString(),
    platforms: {
      "windows-x86_64": {
        signature: readSignature(`${installer}.sig`).trim(),
        url: `${REPO}/releases/download/v${version}/${installer}`,
      },
    },
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [tag, dir] = process.argv.slice(2);
  if (!tag || !dir) {
    console.error(
      "Usage: node scripts/updater-manifest.mjs <tag> <bundle dir>",
    );
    process.exit(1);
  }
  const manifest = buildManifest(tag, readdirSync(dir), (name) =>
    readFileSync(join(dir, name), "utf8"),
  );
  process.stdout.write(`${JSON.stringify(manifest, null, 2)}\n`);
}
