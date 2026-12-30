import { finishCheck, lockCheck, unlockCheck } from "../database/check-state";
import { getProfile } from "../database/profile";
import { checkCompanies } from "./check-companies";
import { isCheckDue } from "./is-check-due";

/**
 * Runs the day's check, unless it has already finished or another tab or device
 * is running it. If the server stops halfway, the next call checks the jobs that
 * are left, because each verdict is saved as it arrives.
 */
export async function runDailyCheck(userId: number, today: string) {
  if (!(await lockCheck(userId))) {
    return "busy";
  }

  try {
    // Asked after locking, because another device may have just finished the check.
    if (await isCheckDue(userId, today)) {
      const { selectedCompanyIds } = await getProfile(userId);
      await checkCompanies({ userId, recheck: "outdated" });
      await finishCheck(userId, today, selectedCompanyIds!); // never empty when due
    }

    return "done";
  } finally {
    await unlockCheck(userId); // also after an error
  }
}
