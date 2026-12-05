import { Buffer } from "node:buffer";

/**
 * Confirms the file bytes match the extension. The declared MIME type is not
 * trusted. SVG is rejected even though the consultation form allows it: a text
 * sniff cannot make SVG safe, and these files are emailed to staff.
 */

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const OLE = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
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
const AVIF_BRANDS = new Set(["avif", "avis"]);

function asBuffer(bytes: Uint8Array) {
  return Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes);
}

function startsWithBytes(bytes: Uint8Array, signature: readonly number[]) {
  if (bytes.length < signature.length) return false;
  for (let i = 0; i < signature.length; i += 1) {
    if (bytes[i] !== signature[i]) return false;
  }
  return true;
}

function startsWithText(bytes: Uint8Array, text: string, offset = 0) {
  if (bytes.length < offset + text.length) return false;
  return asBuffer(bytes).toString("latin1", offset, offset + text.length) === text;
}

function extensionOf(filename: string) {
  const dot = filename.lastIndexOf(".");
  if (dot <= 0 || dot === filename.length - 1) return "";
  return filename.slice(dot + 1).toLowerCase();
}

function looksExecutable(bytes: Uint8Array) {
  if (startsWithBytes(bytes, [0x4d, 0x5a])) return true;
  if (startsWithBytes(bytes, [0x7f, 0x45, 0x4c, 0x46])) return true;
  if (startsWithBytes(bytes, [0xfe, 0xed, 0xfa, 0xce])) return true;
  if (startsWithBytes(bytes, [0xfe, 0xed, 0xfa, 0xcf])) return true;
  if (startsWithBytes(bytes, [0xce, 0xfa, 0xed, 0xfe])) return true;
  if (startsWithBytes(bytes, [0xcf, 0xfa, 0xed, 0xfe])) return true;
  return false;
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
    sample.startsWith("<script") ||
    sample.startsWith("<head") ||
    sample.startsWith("<body")
  );
}

function hasPdfHeader(bytes: Uint8Array) {
  const head = asBuffer(bytes).subarray(0, 1024).toString("latin1");
  return head.includes("%PDF-");
}

function ftypBrands(bytes: Uint8Array) {
  if (bytes.length < 12 || !startsWithText(bytes, "ftyp", 4)) return [];
  const size = asBuffer(bytes).readUInt32BE(0);
  const end = Math.min(bytes.length, Math.max(size, 16), 128);
  const brands: string[] = [];
  for (let i = 8; i + 4 <= end; i += 4) {
    const brand = asBuffer(bytes)
      .toString("latin1", i, i + 4)
      .toLowerCase();
    if (/^[a-z0-9]{4}$/.test(brand)) brands.push(brand);
  }
  return brands;
}

function hasBrand(bytes: Uint8Array, allowed: Set<string>) {
  return ftypBrands(bytes).some((brand) => allowed.has(brand));
}

function isZip(bytes: Uint8Array) {
  return (
    startsWithBytes(bytes, [0x50, 0x4b, 0x03, 0x04]) ||
    startsWithBytes(bytes, [0x50, 0x4b, 0x05, 0x06]) ||
    startsWithBytes(bytes, [0x50, 0x4b, 0x07, 0x08])
  );
}

function matchesExtension(ext: string, bytes: Uint8Array) {
  switch (ext) {
    case "jpg":
    case "jpeg":
    case "jpe":
      return startsWithBytes(bytes, [0xff, 0xd8, 0xff]);
    case "png":
      return startsWithBytes(bytes, PNG);
    case "gif":
      return startsWithText(bytes, "GIF87a") || startsWithText(bytes, "GIF89a");
    case "webp":
      return startsWithText(bytes, "RIFF") && startsWithText(bytes, "WEBP", 8);
    case "bmp":
      return startsWithText(bytes, "BM");
    case "tif":
    case "tiff":
      return (
        startsWithBytes(bytes, [0x49, 0x49, 0x2a, 0x00]) ||
        startsWithBytes(bytes, [0x4d, 0x4d, 0x00, 0x2a])
      );
    case "pdf":
      return hasPdfHeader(bytes);
    case "heic":
    case "heif":
      return hasBrand(bytes, HEIC_BRANDS);
    case "avif":
      return hasBrand(bytes, AVIF_BRANDS);
    case "doc":
      return startsWithBytes(bytes, OLE);
    case "docx":
      return isZip(bytes) && asBuffer(bytes).includes("word/");
    default:
      return false;
  }
}

export function holidayBytesMatch(filename: string, bytes: Uint8Array) {
  if (bytes.length === 0) return false;
  if (looksExecutable(bytes) || looksLikeMarkup(bytes)) return false;
  return matchesExtension(extensionOf(filename), bytes);
}

export function holidayByteError(filename: string) {
  const label = filename.replace(/[\r\n"]/g, "").slice(0, 180);
  return `"${label}" does not match an accepted file type. Attach an image, PDF, or Word document.`;
}
