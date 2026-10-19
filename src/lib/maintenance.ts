import fs from 'fs';
import path from 'path';

const STARTUP_TIME = Date.now();

interface EnvSnapshot {
  suspended?: string;
  renewalUrl?: string;
  maxMtime: number;
}

function parseEnvContent(content: string): Record<string, string> {
  const result: Record<string, string> = {};
  const lines = content.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    result[key] = val.trim();
  }
  return result;
}

function readEnvFilesSnapshot(): EnvSnapshot {
  const snapshot: EnvSnapshot = { maxMtime: 0 };
  try {
    const cwd = process.cwd();
    // Order from lowest to highest precedence (.env -> .env.development/.env.production -> .env.local)
    const nodeEnv = process.env['NODE_ENV'] || 'development';
    const candidateFiles = [
      path.join(cwd, '.env'),
      path.join(cwd, `.env.${nodeEnv}`),
      path.join(cwd, '.env.local'),
    ];

    for (const filePath of candidateFiles) {
      if (!fs.existsSync(filePath)) continue;
      const stat = fs.statSync(filePath);
      if (stat.mtimeMs > snapshot.maxMtime) {
        snapshot.maxMtime = stat.mtimeMs;
      }
      const parsed = parseEnvContent(fs.readFileSync(filePath, 'utf8'));
      const rawSuspended =
        parsed['SITE_SUSPENDED'] ?? parsed['NEXT_PUBLIC_SITE_SUSPENDED'];
      if (rawSuspended !== undefined && rawSuspended !== '') {
        snapshot.suspended = rawSuspended;
      }
      const rawRenewal =
        parsed['HOSTING_RENEWAL_URL'] ??
        parsed['NEXT_PUBLIC_HOSTING_RENEWAL_URL'];
      if (rawRenewal !== undefined) {
        snapshot.renewalUrl = rawRenewal;
      }
    }
  } catch {
    // Ignore filesystem errors in restricted runtimes
  }
  return snapshot;
}

function parseBool(raw: string | undefined, fallback: boolean): boolean {
  if (raw === undefined || raw === '') return fallback;
  const normalized = raw.trim().replace(/^["']|["']$/g, '').toLowerCase();
  if (
    normalized === 'false' ||
    normalized === '0' ||
    normalized === 'no' ||
    normalized === 'off' ||
    normalized === 'null' ||
    normalized === 'undefined'
  ) {
    return false;
  }
  if (
    normalized === 'true' ||
    normalized === '1' ||
    normalized === 'yes' ||
    normalized === 'on'
  ) {
    return true;
  }
  return fallback;
}

/**
 * Dynamically checks whether the website is currently in suspended / hosting-expired mode.
 *
 * Controlled by `SITE_SUSPENDED=true` (or `SITE_SUSPENDED=false` to restore full site access).
 * Supports both runtime process.env overrides and live .env / .env.local edits without rebuilding.
 */
export function isSiteSuspended(): boolean {
  const diskSnapshot = readEnvFilesSnapshot();

  // If an env file on disk was edited after the server started, prioritize the live disk edit
  if (diskSnapshot.maxMtime > STARTUP_TIME + 50 && diskSnapshot.suspended !== undefined) {
    return parseBool(diskSnapshot.suspended, false);
  }

  // Otherwise use runtime process.env (which respects CLI overrides like SITE_SUSPENDED=false),
  // falling back to the disk snapshot or false by default.
  const runtimeVal =
    process.env['SITE_SUSPENDED'] ??
    process.env['NEXT_PUBLIC_SITE_SUSPENDED'] ??
    diskSnapshot.suspended;

  return parseBool(runtimeVal, false);
}

/**
 * Returns the configured hosting renewal / contact URL if provided via environment variables.
 * Never invents a payment link if none is configured.
 */
export function getHostingRenewalUrl(): string {
  const diskSnapshot = readEnvFilesSnapshot();

  if (diskSnapshot.maxMtime > STARTUP_TIME + 50 && diskSnapshot.renewalUrl !== undefined) {
    return diskSnapshot.renewalUrl.trim();
  }

  const raw =
    process.env['HOSTING_RENEWAL_URL'] ??
    process.env['NEXT_PUBLIC_HOSTING_RENEWAL_URL'] ??
    diskSnapshot.renewalUrl ??
    '';

  return raw.trim().replace(/^["']|["']$/g, '');
}
