import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { test } from "node:test";
import { PLAN_MAX_BYTES, PLAN_MAX_FILES } from "../data/holiday-certificates.ts";
import { preparePlanFile, stripJpegMetadata, stripPngMetadata } from "./holiday-plan-files.ts";

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function jpegWithExif() {
  const exif = Buffer.from("Exif-secret-gps");
  const segment = Buffer.alloc(4 + exif.length);
  segment[0] = 0xff;
  segment[1] = 0xe1;
  segment.writeUInt16BE(exif.length + 2, 2);
  exif.copy(segment, 4);
  return Buffer.concat([
    Buffer.from([0xff, 0xd8]),
    segment,
    Buffer.from([0xff, 0xda, 0x00, 0x02, 0xff, 0xd9]),
  ]);
}

test("plan upload checks type, size, mime, and ignores the browser file name", () => {
  assert.equal(PLAN_MAX_FILES, 3);
  assert.equal(PLAN_MAX_BYTES, 15 * 1024 * 1024);

  const jpeg = preparePlanFile({
    name: "../../secret\\current.jpg",
    type: "image/jpeg",
    size: 8,
    bytes: Buffer.from([0xff, 0xd8, 0xff, 0xd9]),
  });
  assert.equal(jpeg.ok, true);
  if (!jpeg.ok) return;
  assert.match(jpeg.plan.storageName, /^[0-9a-f-]{36}\.jpg$/);
  assert.equal(jpeg.plan.storageName.includes("secret"), false);
  assert.equal(jpeg.plan.storageName.includes("current"), false);
  assert.equal(jpeg.plan.contentType, "image/jpeg");

  const tooBig = preparePlanFile({
    name: "plan.pdf",
    type: "application/pdf",
    size: PLAN_MAX_BYTES + 1,
    bytes: Buffer.from("%PDF-1.7"),
  });
  assert.equal(tooBig.ok, false);

  const wrongMime = preparePlanFile({
    name: "plan.jpg",
    type: "application/pdf",
    size: 4,
    bytes: Buffer.from([0xff, 0xd8, 0xff, 0xd9]),
  });
  assert.equal(wrongMime.ok, false);

  const word = preparePlanFile({
    name: "notes.docx",
    type: "application/zip",
    size: 8,
    bytes: Buffer.from("word/"),
  });
  assert.equal(word.ok, false);

  const fakeDwg = preparePlanFile({
    name: "house.dwg",
    type: "application/acad",
    size: 4,
    bytes: Buffer.from("PK\u0003\u0004"),
  });
  assert.equal(fakeDwg.ok, false);

  const dwg = preparePlanFile({
    name: "house.dwg",
    type: "application/octet-stream",
    size: 6,
    bytes: Buffer.from("AC1027"),
  });
  assert.equal(dwg.ok, true);
  if (dwg.ok) assert.match(dwg.plan.storageName, /\.dwg$/);

  const png = preparePlanFile({
    name: "plan.png",
    type: "image/png",
    size: PNG.length,
    bytes: PNG,
  });
  assert.equal(png.ok, true);
});

test("jpeg and png metadata segments are removed", () => {
  const jpeg = jpegWithExif();
  const stripped = stripJpegMetadata(jpeg);
  assert.equal(stripped.includes(Buffer.from("Exif-secret-gps")), false);
  assert.equal(stripped[0], 0xff);
  assert.equal(stripped[1], 0xd8);

  const text = Buffer.from("Comment");
  const chunk = Buffer.alloc(12 + text.length);
  chunk.writeUInt32BE(text.length, 0);
  chunk.write("tEXt", 4);
  text.copy(chunk, 8);
  const png = Buffer.concat([PNG, chunk]);
  const clean = stripPngMetadata(png);
  assert.equal(clean.includes(Buffer.from("tEXt")), false);
  assert.equal(clean.subarray(0, 8).equals(PNG), true);
});
