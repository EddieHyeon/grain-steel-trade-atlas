// PostgreSQL view metadata marks projected columns nullable even when the
// underlying columns are required. Fail closed rather than inventing log data.
export function requiredHistoryValue<T>(value: T | null): T {
  if (value === null) throw new Error("Stored history is unavailable.");
  return value;
}