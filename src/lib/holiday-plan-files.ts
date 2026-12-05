import { Buffer } from "node:buffer";
import { randomUUID } from "node:crypto";
import { PLAN_EXTENSIONS, PLAN_MAX_BYTES, PLAN_MAX_FILES } from "../data/holiday-certificates.ts";

/**
 * Plan files for the free draw entry.
 *
 * There is no private object store in this repo. @vercel/blob 2 only publishes
 * public URLs, so it is not used. Validated bytes are attached to the staff
 * email under a random name. No public URL is created.
 *
 * A future private store would use env HOLIDAY_PLAN_BLOB_TOKEN. Do not commit
 * a value. Until that store exists, the token is unused.
 */

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const HEIC_BRANDS = new Set([
  "heic",
  "heim",
  "heis",
  "heix",
  "hevc",
  "hevm",
  "hevs",
  "hevx",
  "mif1",
  "msf1",
]);

const ALLOWED = new Set<string>(PLAN_EXTENSIONS);

const MIME_OK: Record<string, readonly string[]> = {
  pdf: ["application/pdf", "application/x-pdf"],
  jpg: ["image/jpeg", "image/jpg", "image/pjpeg"],
  png: ["image/png"],
  heic: ["image/heic", "image/heif"],
  dwg: [
    "application/acad",
    "application/autocad_dwg",
    "application/dwg",
    "application/x-acad",
    "application/x-dwg",
    "image/vnd.dwg",
    "image/x-dwg",
  ],
};

export type PreparedPlan = {
  /** Random storage name. Never the name the browser sent. */
  storageName: string;
  contentType: string;
  bytes: Buffer;
  /** Sanitized label for the staff email body only. */
  label: string;
};

export type PlanRead =
  | { ok: true; fields: Record<string, string>; plans: PreparedPlan[] }
  | { ok: false; error: string };

function asBuffer(bytes: Uint8Array) {
  return Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes);
}

function startsWith(bytes: Uint8Array, signature: Uint8Array | readonly number[]) {
  if (bytes.length < signature.length) return false;
  for (let i = 0; i < signature.length; i += 1) {
    if (bytes[i] !== signature[i]) return false;
  }
  return true;
}

function extensionOf(name: string) {
  const base = name.replace(/\\/g, "/").split("/").pop() ?? "";
  const dot = base.lastIndexOf(".");
  if (dot <= 0 || dot === base.length - 1) return "";
  return base.slice(dot + 1).toLowerCase();
}

function labelOf(name: string) {
  const base = name.replace(/\\/g, "/").split("/").pop() ?? "";
  let cleaned = "";
  for (const char of base) {
    const code = char.charCodeAt(0);
    if (code > 31 && code !== 127) cleaned += char;
  }
  return cleaned.trim().slice(0, 120) || "unnamed";
}

function looksExecutable(bytes: Uint8Array) {
  return (
    startsWith(bytes, [0x4d, 0x5a]) ||
    startsWith(bytes, [0x7f, 0x45, 0x4c, 0x46]) ||
    startsWith(bytes, [0xfe, 0xed, 0xfa, 0xce]) ||
    startsWith(bytes, [0xfe, 0xed, 0xfa, 0xcf])
  );
}

function looksLikeMarkup(bytes: Uint8Array) {
  const sample = asBuffer(bytes)
    .subarray(0, 80)
    .toString("utf8")
    .replace(/^\uFEFF/, "")
    .trimStart()
    .toLowerCase();
  return (
    sample.startsWith("<!doctype") ||
    sample.startsWith("<html") ||
    sample.startsWith("<svg") ||
    sample.startsWith("<?xml") ||
    sample.startsWith("<script")
  );
}

function heicBrand(bytes: Uint8Array) {
  if (bytes.length < 12) return false;
  const brand = asBuffer(bytes).toString("latin1", 8, 12).toLowerCase();
  return asBuffer(bytes).toString("latin1", 4, 8) === "ftyp" && HEIC_BRANDS.has(brand);
}

function isDwg(bytes: Uint8Array) {
  if (bytes.length < 6) return false;
  return /^AC10\d{2}/.test(asBuffer(bytes).toString("latin1", 0, 6));
}

function kindOf(ext: string, bytes: Uint8Array): "pdf" | "jpg" | "png" | "heic" | "dwg" | null {
  if (looksExecutable(bytes) || looksLikeMarkup(bytes)) return null;
  if ((ext === "jpg" || ext === "jpeg") && startsWith(bytes, [0xff, 0xd8, 0xff])) return "jpg";
  if (ext === "png" && startsWith(bytes, PNG)) return "png";
  if (ext === "pdf" && asBuffer(bytes).subarray(0, 1024).toString("latin1").includes("%PDF-")) {
    return "pdf";
  }
  if ((ext === "heic" || ext === "heif") && heicBrand(bytes)) return "heic";
  if (ext === "dwg" && isDwg(bytes)) return "dwg";
  return null;
}

function mimeAllowed(kind: "pdf" | "jpg" | "png" | "heic" | "dwg", mime: string) {
  const value = mime.trim().toLowerCase();
  if (value === "" || value === "application/octet-stream") return true;
  return MIME_OK[kind].includes(value);
}

/** Drops JPEG APP1 (EXIF) and comment segments. Other image data stays. */
export function stripJpegMetadata(bytes: Buffer) {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return bytes;
  const parts: Buffer[] = [bytes.subarray(0, 2)];
  let i = 2;
  while (i + 3 < bytes.length) {
    if (bytes[i] !== 0xff) {
      parts.push(bytes.subarray(i));
      return Buffer.concat(parts);
    }
    const marker = bytes[i + 1];
    if (marker === 0xd9 || marker === 0xda) {
      parts.push(bytes.subarray(i));
      return Buffer.concat(parts);
    }
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) {
      parts.push(bytes.subarray(i, i + 2));
      i += 2;
      continue;
    }
    const length = bytes.readUInt16BE(i + 2);
    const end = i + 2 + length;
    if (length < 2 || end > bytes.length) {
      parts.push(bytes.subarray(i));
      return Buffer.concat(parts);
    }
    if (marker !== 0xe1 && marker !== 0xfe) parts.push(bytes.subarray(i, end));
    i = end;
  }
  parts.push(bytes.subarray(i));
  return Buffer.concat(parts);
}

/** Drops PNG text and EXIF chunks. The image chunks stay. */
export function stripPngMetadata(bytes: Buffer) {
  if (!bytes.subarray(0, 8).equals(PNG)) return bytes;
  const parts: Buffer[] = [bytes.subarray(0, 8)];
  let i = 8;
  while (i + 12 <= bytes.length) {
    const length = bytes.readUInt32BE(i);
    const end = i + 12 + length;
    if (end > bytes.length) break;
    const type = bytes.toString("latin1", i + 4, i + 8);
    if (type !== "eXIf" && type !== "tEXt" && type !== "iTXt" && type !== "zTXt") {
      parts.push(bytes.subarray(i, end));
    }
    i = end;
    if (type === "IEND") break;
  }
  return Buffer.concat(parts);
}

function stripMetadata(kind: "pdf" | "jpg" | "png" | "heic" | "dwg", bytes: Buffer) {
  if (kind === "jpg") return stripJpegMetadata(bytes);
  if (kind === "png") return stripPngMetadata(bytes);
  return bytes;
}

const STORED_EXT = { pdf: "pdf", jpg: "jpg", png: "png", heic: "heic", dwg: "dwg" } as const;
const STORED_TYPE = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  png: "image/png",
  heic: "image/heic",
  dwg: "application/acad",
} as const;

export function preparePlanFile(file: {
  name: string;
  type: string;
  size: number;
  bytes: Uint8Array;
}): { ok: true; plan: PreparedPlan } | { ok: false; error: string } {
  if (file.size > PLAN_MAX_BYTES || file.bytes.byteLength > PLAN_MAX_BYTES) {
    return { ok: false, error: "Each plan must be 15 MB or smaller." };
  }
  if (file.bytes.byteLength === 0) {
    return { ok: false, error: "That file is empty." };
  }
  const ext = extensionOf(file.name);
  if (!ALLOWED.has(ext)) {
    return {
      ok: false,
      error: "Attach a PDF, JPG, PNG, HEIC, or DWG plan. Word and other files are not accepted.",
    };
  }
  const kind = kindOf(ext, file.bytes);
  if (!kind) {
    return { ok: false, error: "That file does not match an accepted plan type." };
  }
  if (!mimeAllowed(kind, file.type)) {
    return { ok: false, error: "That file's type does not match its contents." };
  }
  const bytes = stripMetadata(kind, asBuffer(file.bytes));
  return {
    ok: true,
    plan: {
      storageName: `${randomUUID()}.${STORED_EXT[kind]}`,
      contentType: STORED_TYPE[kind],
      bytes,
      label: labelOf(file.name),
    },
  };
}

export async function readPlanEntry(formData: FormData): Promise<PlanRead> {
  const fields: Record<string, string> = {};
  const plans: PreparedPlan[] = [];
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") {
      fields[key] = value;
      continue;
    }
    if (key !== "attachments" || value.size === 0) continue;
    if (plans.length >= PLAN_MAX_FILES) {
      return { ok: false, error: `You can attach up to ${PLAN_MAX_FILES} plans.` };
    }
    const prepared = preparePlanFile({
      name: value.name,
      type: value.type,
      size: value.size,
      bytes: new Uint8Array(await value.arrayBuffer()),
    });
    if (!prepared.ok) return prepared;
    plans.push(prepared.plan);
  }
  return { ok: true, fields, plans };
}
