import db from "@/lib/db";

export const FREE_TRIAL_LIMIT = 2;

export function isFreePdfTrialEnabled() {
  return process.env.FREE_PDF_TRIAL_ENABLED === "true";
}

export async function getTrialCount(userId, connection = db) {
  const [[{ count }]] = await connection.query(
    "SELECT COUNT(*) AS count FROM download_history WHERE user_id = ? AND was_trial = 1",
    [userId]
  );
  return Number(count);
}

export async function redeemTrialDownload(userId, solutionId) {
  if (!isFreePdfTrialEnabled()) return false;

  const connection = await db.getConnection();
  let committed = false;
  try {
    await connection.beginTransaction();
    const [users] = await connection.query(
      "SELECT id FROM users WHERE id = ? FOR UPDATE",
      [userId]
    );
    if (!users.length) return false;

    const [redemptions] = await connection.query(
      "SELECT id FROM download_history WHERE user_id = ? AND solution_id = ? AND was_trial = 1 LIMIT 1",
      [userId, solutionId]
    );
    if (!redemptions.length) {
      if (await getTrialCount(userId, connection) >= FREE_TRIAL_LIMIT) return false;
      await connection.query(
        "INSERT INTO download_history (user_id, solution_id, was_trial) VALUES (?, ?, 1)",
        [userId, solutionId]
      );
    }
    await connection.commit();
    committed = true;
    return true;
  } finally {
    try {
      if (!committed) await connection.rollback();
    } finally {
      connection.release();
    }
  }
}
