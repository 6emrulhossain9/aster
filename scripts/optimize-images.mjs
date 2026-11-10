#!/usr/bin/env node
/**
 * Recompress the bundled demo photography so the feed and landing page ship
 * far fewer bytes. Cloudflare Workers Free has no image-transformation
 * entitlement, so `next/image` serves these files as-is; making the files
 * smaller is the only optimisation available.
 *
 * Usage:
 *   node scripts/optimize-images.mjs [--dry-run] [--max-width 1600] [--quality 76]
 *
 * Originals stay in git history. The script only replaces a file when the
 * recompressed version is smaller.
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const valueOf = (flag, fallback) => {
  const index = args.indexOf(flag);
  return index >= 0 ? Number(args[index + 1]) : fallback;
};
const maxWidth = valueOf("--max-width", 1600);
const quality = valueOf("--quality", 76);

const root = path.join(process.cwd(), "public", "demo");

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else if (/\.(jpe?g)$/i.test(entry.name)) files.push(full);
  }
  return files;
}

const files = await walk(root);
let before = 0;
let after = 0;
let changed = 0;

for (const file of files) {
  const original = await readFile(file);
  const metadata = await sharp(original).metadata();
  const pipeline = sharp(original).rotate();
  if (metadata.width && metadata.width > maxWidth) {
    pipeline.resize({ width: maxWidth, withoutEnlargement: true });
  }
  const output = await pipeline
    .jpeg({ quality, mozjpeg: true, progressive: true })
    .toBuffer();

  before += original.length;
  if (output.length >= original.length) {
    after += original.length;
    continue;
  }

  after += output.length;
  changed += 1;
  const saved = ((1 - output.length / original.length) * 100).toFixed(0);
  console.log(
    `${dryRun ? "would shrink" : "shrink"} ${path.relative(root, file).padEnd(34)} ` +
      `${(original.length / 1024).toFixed(0)} -> ${(output.length / 1024).toFixed(0)} KB (-${saved}%)`,
  );
  if (!dryRun) await writeFile(file, output);
}

const megabytes = (bytes) => (bytes / 1024 / 1024).toFixed(1);
console.log(
  `\n${changed}/${files.length} images ${dryRun ? "would change" : "changed"}: ` +
    `${megabytes(before)} MB -> ${megabytes(after)} MB`,
);
