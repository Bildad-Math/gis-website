import { ENV } from "./env";
import { exportBackupSnapshot } from "../scripts/exportBackup";

function shouldEnableBackupAutomation() {
  if (process.env.BACKUP_AUTOMATION_ENABLED === "true") return true;
  if (process.env.BACKUP_AUTOMATION_ENABLED === "false") return false;
  return ENV.isProduction;
}

export function startBackupScheduler() {
  if (!shouldEnableBackupAutomation()) {
    return;
  }

  const intervalHours = Math.max(
    1,
    Number.parseInt(process.env.BACKUP_INTERVAL_HOURS ?? "24", 10) || 24
  );
  const intervalMs = intervalHours * 60 * 60 * 1000;

  const runBackup = async () => {
    try {
      await exportBackupSnapshot();
    } catch (error) {
      console.error("[BackupScheduler] Backup failed:", error);
    }
  };

  void runBackup();
  const timer = setInterval(() => {
    void runBackup();
  }, intervalMs);
  timer.unref();
}
