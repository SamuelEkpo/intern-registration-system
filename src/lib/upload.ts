import { randomBytes } from "crypto";

export const CV_MAX_BYTES = 5 * 1024 * 1024;

// PDF files start with the "%PDF-" magic signature. Checking the actual
// bytes (not the client-supplied name/MIME) blocks renamed executables etc.
export function isPdfBytes(bytes: Uint8Array): boolean {
  return (
    bytes.length > 5 &&
    bytes[0] === 0x25 && // %
    bytes[1] === 0x50 && // P
    bytes[2] === 0x44 && // D
    bytes[3] === 0x46 && // F
    bytes[4] === 0x2d // -
  );
}

export function randomCvStorageName(): string {
  return `${randomBytes(24).toString("hex")}.pdf`;
}

// Declared MIME must also be PDF-like. Some browsers send an empty type or
// application/octet-stream for genuine PDFs, so those are allowed through
// to the (authoritative) magic-signature check above.
export function isAllowedCvMime(type: string | undefined | null): boolean {
  return !type || type === "application/pdf" || type === "application/octet-stream"
    || type === "application/x-pdf";
}
