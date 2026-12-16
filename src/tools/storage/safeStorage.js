export function loadValidatedState(key, schema, fallbackValue) {
  if (typeof window === "undefined") {
    return fallbackValue;
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallbackValue;
    const parsedJson = JSON.parse(raw);
    const result = schema.safeParse(parsedJson);
    return result.success ? result.data : fallbackValue;
  } catch {
    return fallbackValue;
  }
}

export function saveValidatedState(key, schema, value) {
  if (typeof window === "undefined") {
    return false;
  }
  try {
    const result = schema.safeParse(value);
    if (!result.success) return false;
    window.localStorage.setItem(key, JSON.stringify(result.data));
    return true;
  } catch {
    return false;
  }
}
