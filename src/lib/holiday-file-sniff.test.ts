import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { test } from "node:test";
import { holidayBytesMatch } from "./holiday-file-sniff.ts";

test("image and document signatures match their extensions", () => {
  assert.equal(holidayBytesMatch("a.jpg", Buffer.from([0xff, 0xd8, 0xff, 0xdb])), true);
  assert.equal(
    holidayBytesMatch("a.png", Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
    true,
  );
  assert.equal(holidayBytesMatch("a.gif", Buffer.from("GIF89a")), true);
  assert.equal(holidayBytesMatch("a.webp", Buffer.from("RIFF0000WEBP")), true);
  assert.equal(holidayBytesMatch("a.bmp", Buffer.from("BM")), true);
  assert.equal(holidayBytesMatch("a.tif", Buffer.from([0x49, 0x49, 0x2a, 0x00])), true);
  assert.equal(holidayBytesMatch("a.pdf", Buffer.from("%PDF-1.7")), true);
  assert.equal(
    holidayBytesMatch("a.doc", Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])),
    true,
  );

  const avif = Buffer.alloc(16);
  avif.writeUInt32BE(16, 0);
  avif.write("ftyp", 4);
  avif.write("avif", 8);
  assert.equal(holidayBytesMatch("a.avif", avif), true);
});

test("a renamed program, markup, or SVG does not pass", () => {
  assert.equal(holidayBytesMatch("a.jpg", Buffer.from([0x4d, 0x5a, 0x00])), false);
  assert.equal(holidayBytesMatch("a.pdf", Buffer.from("<html></html>")), false);
  assert.equal(holidayBytesMatch("a.svg", Buffer.from("<svg></svg>")), false);
  assert.equal(holidayBytesMatch("a.jpg", Buffer.from("%PDF-1.4")), false);
  assert.equal(holidayBytesMatch("a.exe", Buffer.from([0xff, 0xd8, 0xff])), false);
});
