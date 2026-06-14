export function extractList<T>(response: unknown): T[] {
  if (Array.isArray(response)) return response as T[];

  if (!response || typeof response !== "object") return [];

  const record = response as Record<string, unknown>;
  const candidateKeys = ["data", "content", "items", "rows", "results", "list"];

  for (const key of candidateKeys) {
    const value = record[key];
    if (Array.isArray(value)) return value as T[];

    if (value && typeof value === "object") {
      const nested = value as Record<string, unknown>;
      for (const nestedKey of candidateKeys) {
        const nestedValue = nested[nestedKey];
        if (Array.isArray(nestedValue)) return nestedValue as T[];
      }
    }
  }

  return [];
}

export function extractValue<T>(response: unknown): T | null {
  if (response === null || response === undefined) return null;
  if (typeof response !== "object") return response as T;

  const record = response as Record<string, unknown>;
  const directKeys = ["data", "content", "item", "result"];

  for (const key of directKeys) {
    const value = record[key];
    if (value !== undefined && value !== null) return value as T;
  }

  return response as T;
}

export function pickStringValue(source: unknown, keys: string[]): string {
  if (!source || typeof source !== "object") return "";

  const record = source as Record<string, unknown>;
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value;
    if (typeof value === "number") return String(value);
  }

  return "";
}

export function pickNumberValue(source: unknown, keys: string[]): number {
  if (!source || typeof source !== "object") return 0;

  const record = source as Record<string, unknown>;
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string") {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) return parsed;
    }
  }

  return 0;
}

export function getCurrentUserId(user: unknown): string | number | null {
  if (!user || typeof user !== "object") return null;

  const record = user as Record<string, unknown>;
  const keys = ["id", "userId", "user_id", "profileId", "uuid"];

  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" || typeof value === "number") return value;
  }

  const nestedUser = record.user;
  if (nestedUser && typeof nestedUser === "object") {
    return getCurrentUserId(nestedUser);
  }

  return null;
}