import { useEffect } from "react";
import { useUpdateStore } from "@/store";
import { Button, InfoBar } from "@/components/fluent";

/** Checks for a new version when the main window opens and offers to install it. */
export function UpdateBanner() {
  const { status, update, dismissed, check, install, dismiss } =
    useUpdateStore();

  useEffect(() => {
    void useUpdateStore.getState().check();
  }, []);

  // A failed check at startup stays quiet; Settings shows it when asked.
  if (!update || dismissed || status === "checking" || status === "upToDate")
    return null;

  const failed = status === "error";
  const installing = status === "installing";
  return (
    <div className="mx-auto w-full max-w-[1200px] px-10 pt-6">
      <InfoBar
        severity={failed ? "error" : "informational"}
        title={failed ? "Update failed" : "Update available"}
        message={
          failed
            ? `FluxNet couldn't install version ${update.version}. Check your connection and try again.`
            : installing
              ? `Installing version ${update.version}. FluxNet will restart.`
              : `FluxNet ${update.version} is ready to install.`
        }
        action={
          <Button
            variant="accent"
            disabled={installing}
            onClick={() => void (failed ? check() : install())}
          >
            {failed ? "Try again" : "Install and restart"}
          </Button>
        }
        onClose={installing ? undefined : dismiss}
      />
    </div>
  );
}
