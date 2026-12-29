import { appendFileSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';

// Zeus owns the three-day deadline. Do not renew it when the cache is read.
const version = createRequire(import.meta.url)('@zeppos/zeus-cli/package.json').version;
function expiry() {
  const dir = join(homedir(), '.zepp');
  try {
    if (readFileSync(join(dir, '.zeus_version'), 'utf8') !== version) return 0;
    const data = JSON.parse(readFileSync(join(dir, '.zeus_devices'), 'utf8'));
    if (data.version === version && data.devices && typeof data.devices === 'object'
        && Object.keys(data.devices).length && Number.isSafeInteger(data.expiredTime)
        && data.expiredTime > Date.now()) return data.expiredTime;
  } catch { /* Cold start or incomplete cache. Let Zeus fetch its own list. */ }
  return 0;
}
const value = expiry();
console.log(value ? 'Zeus device list is fresh' : 'No fresh Zeus device list');
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'expiry=' + value + '\n');
