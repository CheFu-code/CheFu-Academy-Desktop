const fs = require('fs/promises');
const path = require('path');

const desktopRoot = path.resolve(__dirname, '..');
const webRoot = path.resolve(
  process.env.CHEFU_WEB_ROOT || path.resolve(desktopRoot, '..', 'CheFu-Academy-Web'),
);
const webOutDir = path.resolve(process.env.CHEFU_WEB_OUT_DIR || path.join(webRoot, 'out'));
const webStandaloneDir = path.join(webRoot, '.next', 'standalone');
const webStaticDir = path.join(webRoot, '.next', 'static');
const staticTargetDir = path.join(desktopRoot, 'out');
const serverTargetDir = path.join(desktopRoot, 'renderer-server');
const localEnvFiles = [
  '.env',
  '.env.development',
  '.env.development.local',
  '.env.local',
  '.env.production',
  '.env.production.local',
];

async function exists(target) {
  try {
    await fs.access(target);
    return true;
  } catch {
    return false;
  }
}

async function copyDir(from, to) {
  await fs.rm(to, { force: true, recursive: true });
  await fs.cp(from, to, { recursive: true });
}

async function removeLocalEnvFiles(root) {
  await Promise.all(
    localEnvFiles.map(fileName =>
      fs.rm(path.join(root, fileName), { force: true }),
    ),
  );
}

async function main() {
  await fs.rm(staticTargetDir, { force: true, recursive: true });
  await fs.rm(serverTargetDir, { force: true, recursive: true });

  if (await exists(path.join(webOutDir, 'index.html'))) {
    await copyDir(webOutDir, staticTargetDir);
    return;
  }

  if (await exists(path.join(webStandaloneDir, 'server.js'))) {
    await copyDir(webStandaloneDir, serverTargetDir);
    await removeLocalEnvFiles(serverTargetDir);
    await copyDir(webStaticDir, path.join(serverTargetDir, '.next', 'static'));
    await copyDir(path.join(webRoot, 'public'), path.join(serverTargetDir, 'public'));
    return;
  }

  throw new Error(
    `No importable CheFu web build found. Run "npm run build:static" or "npm run build:standalone" in ${webRoot}, then run this command again.`,
  );
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
