// Zod and <a href> both accept non-web protocols such as `javascript:`. Every
// URL we render is user-supplied (lesson links, uploaded materials), so check
// the protocol before turning it into a link.
export function isSafeUrl(value: string | null | undefined): value is string {
  if (!value) return false;

  try {
    const { protocol } = new URL(value, window.location.origin);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}
