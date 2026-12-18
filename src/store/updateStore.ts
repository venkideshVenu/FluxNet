import { create } from "zustand";
import { check, type Update } from "@tauri-apps/plugin-updater";

export type UpdateStatus =
  "idle" | "checking" | "upToDate" | "available" | "installing" | "error";

type UpdateStore = {
  status: UpdateStatus;
  update: Update | null;
  /** The banner was closed; it stays closed until the next app start. */
  dismissed: boolean;
  check: () => Promise<void>;
  install: () => Promise<void>;
  dismiss: () => void;
};

/** In-app updates from GitHub releases, shared by the banner and Settings. */
export const useUpdateStore = create<UpdateStore>((set, get) => ({
  status: "idle",
  update: null,
  dismissed: false,
  check: async () => {
    if (get().status === "checking" || get().status === "installing") return;
    set({ status: "checking", update: null, dismissed: false });
    try {
      const update = await check();
      set({ update, status: update ? "available" : "upToDate" });
    } catch (err) {
      console.warn("Update check failed", err);
      set({ status: "error" });
    }
  },
  install: async () => {
    const { update } = get();
    if (!update) return;
    set({ status: "installing" });
    try {
      // On Windows the installer closes FluxNet and starts the new version.
      await update.downloadAndInstall();
    } catch (err) {
      console.warn("Update install failed", err);
      set({ status: "error" });
    }
  },
  dismiss: () => set({ dismissed: true }),
}));
