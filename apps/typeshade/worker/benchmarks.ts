// The benchmark records the site once collected (worker/migrations/0008_benchmarks.sql). The
// Worker takes no new record; the daily cron deletes the stored records and rate entries as
// they expire, so the tables empty themselves.
export async function cleanupBenchmarks(db: D1Database, now = Date.now()): Promise<void> {
  await db.batch([
    db.prepare('DELETE FROM benchmark_records WHERE expires <= ?').bind(now),
    db.prepare('DELETE FROM benchmark_rates WHERE expires <= ?').bind(now),
  ]);
}
