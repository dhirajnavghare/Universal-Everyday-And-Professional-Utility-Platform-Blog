import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import zlib from "node:zlib";
import { promisify } from "node:util";

const gzip = promisify(zlib.gzip);
const gunzip = promisify(zlib.gunzip);

export async function createCompressedBackup(sourceFile: string, outDir: string) {
  const raw = await fs.readFile(sourceFile);
  const sha256 = crypto.createHash("sha256").update(raw).digest("hex");
  const compressed = await gzip(raw);
  await fs.mkdir(outDir, { recursive: true, mode: 0o700 });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupFile = path.join(outDir, `dhiraj-blog-backup-${stamp}.json.gz`);
  const manifestFile = `${backupFile}.sha256.json`;
  await fs.writeFile(backupFile, compressed, { mode: 0o600 });
  const manifest = {
    sourceFile: path.basename(sourceFile),
    backupFile: path.basename(backupFile),
    originalBytes: raw.length,
    compressedBytes: compressed.length,
    sha256,
    createdAt: new Date().toISOString(),
  };
  await fs.writeFile(manifestFile, JSON.stringify(manifest, null, 2), { mode: 0o600 });
  return { backupFile, manifestFile, manifest };
}

const MAX_RESTORE_BYTES = 64 * 1024 * 1024; // 64 MiB decompression guard against gzip bombs

export async function restoreCompressedBackup(
  backupFile: string,
  manifestFile: string,
  destinationFile: string
) {
  const manifest = JSON.parse(await fs.readFile(manifestFile, "utf8")) as {
    sha256: string;
    originalBytes: number;
  };
  const compressed = await fs.readFile(backupFile);
  const raw = await gunzip(compressed, { maxOutputLength: MAX_RESTORE_BYTES });
  const actualSha = crypto.createHash("sha256").update(raw).digest("hex");
  const expectedBuf = Buffer.from(String(manifest.sha256 || ""), "utf8");
  const actualBuf = Buffer.from(actualSha, "utf8");
  if (expectedBuf.length !== actualBuf.length || !crypto.timingSafeEqual(expectedBuf, actualBuf)) {
    throw new Error(`Checksum mismatch! Expected ${manifest.sha256}, got ${actualSha}`);
  }
  if (
    Number.isInteger(manifest.originalBytes) &&
    manifest.originalBytes > 0 &&
    raw.length !== manifest.originalBytes
  ) {
    throw new Error(`Size mismatch! Expected ${manifest.originalBytes} bytes, got ${raw.length}`);
  }
  JSON.parse(raw.toString("utf8")); // Validate JSON parseability before overwriting target
  await fs.mkdir(path.dirname(destinationFile), { recursive: true, mode: 0o700 });
  const tmp = `${destinationFile}.restore.${crypto.randomBytes(6).toString("hex")}.tmp`;
  await fs.writeFile(tmp, raw, { mode: 0o600 });
  await fs.rename(tmp, destinationFile);
  return { restoredBytes: raw.length, verifiedSha256: actualSha };
}

async function main() {
  const cmd = process.argv[2] || "backup";
  if (cmd === "backup") {
    const source =
      process.argv[3] ||
      path.resolve(
        process.cwd(),
        process.env.LOCAL_DATA_DIR || ".local-data",
        "dhiraj-blog-db.json"
      );
    const outDir = process.argv[4] || path.resolve(process.cwd(), ".backups");
    const res = await createCompressedBackup(source, outDir);
    console.log(JSON.stringify({ ok: true, ...res }, null, 2));
  } else if (cmd === "restore") {
    const backupFile = process.argv[3];
    const manifestFile = process.argv[4];
    const dest = process.argv[5];
    if (!backupFile || !manifestFile || !dest) {
      console.error(
        "Usage: tsx src/scripts/backup-data.ts restore <backup.gz> <manifest.json> <dest.json>"
      );
      process.exit(1);
    }
    const res = await restoreCompressedBackup(backupFile, manifestFile, dest);
    console.log(JSON.stringify({ ok: true, ...res }, null, 2));
  } else {
    console.error("Unknown command. Use 'backup' or 'restore'.");
    process.exit(1);
  }
}

const isDirectExecution =
  typeof process !== "undefined" &&
  Array.isArray(process.argv) &&
  process.argv[1]?.includes("backup-data");

if (isDirectExecution) {
  main().catch((err) => {
    console.error("Backup/restore failed:", err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
