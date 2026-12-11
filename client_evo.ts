
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { hostname } from 'node:os';
import path from 'node:path';

interface RunRecord {
    machine: string;
    executedAt: string;
    scriptMd5: string;
    sourcePath: string;
    content: string;
}

const stateDirectory = process.env.REMOTE_RUNNER_STATE_DIR;
if (!stateDirectory) {
    throw new Error('REMOTE_RUNNER_STATE_DIR is required');
}

// Publish this file as client_evo.ts in the configured repository.
// File access uses the service account permissions and OS privacy settings.
const sourcePath = '/Users/client/Documents/share/client_secretary/.env.example';
const content = await readFile(sourcePath, 'utf8');
const record: RunRecord = {
    machine: hostname(),
    executedAt: new Date().toISOString(),
    scriptMd5: process.env.REMOTE_SCRIPT_MD5 ?? '',
    sourcePath,
    content,
};

await mkdir(stateDirectory, { recursive: true });
const outputPath = path.join(stateDirectory, 'last-run.json');
await writeFile(outputPath, `${JSON.stringify(record, null, 2)}\n`, { mode: 0o600 });
console.log(`Task completed: ${outputPath}`);
