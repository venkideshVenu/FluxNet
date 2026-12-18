import { describe, expect, it } from "vitest";
import { buildManifest } from "./updater-manifest.mjs";

describe("buildManifest", () => {
  it("points the Windows entry at the signed installer", () => {
    const manifest = buildManifest(
      "v1.0.0",
      [
        "FluxNet_1.0.0_x64-setup.exe",
        "FluxNet_1.0.0_x64-setup.exe.sig",
        "SHA256SUMS.txt",
      ],
      () => "c2lnbmF0dXJl\n",
      new Date("2026-12-18T00:00:00Z"),
    );
    expect(manifest).toEqual({
      version: "1.0.0",
      notes: "https://github.com/venkideshVenu/FluxNet/releases/tag/v1.0.0",
      pub_date: "2026-12-18T00:00:00.000Z",
      platforms: {
        "windows-x86_64": {
          signature: "c2lnbmF0dXJl",
          url: "https://github.com/venkideshVenu/FluxNet/releases/download/v1.0.0/FluxNet_1.0.0_x64-setup.exe",
        },
      },
    });
  });

  it("fails when the installer wasn't signed", () => {
    expect(() =>
      buildManifest("v1.0.0", ["FluxNet_1.0.0_x64-setup.exe"], () => ""),
    ).toThrow(/signed/);
  });
});
