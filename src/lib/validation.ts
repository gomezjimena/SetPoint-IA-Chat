export const MODALITIES = ["INDOOR", "BEACH", "COMPARE"] as const;
export type ModalityValue = (typeof MODALITIES)[number];

export const MAX_MESSAGE_LENGTH = 2000;
export const MAX_CONTEXT_MESSAGES = 20;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string) {
  return UUID_RE.test(value);
}

export function parseModality(value: unknown): ModalityValue | null {
  return typeof value === "string" && (MODALITIES as readonly string[]).includes(value)
    ? (value as ModalityValue)
    : null;
}