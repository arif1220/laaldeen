import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const distDir = path.join(rootDir, 'dist');
const hostingerDir = path.join(rootDir, 'hostinger');
const outputDir = path.join(rootDir, 'deploy_public_html');

if (!fs.existsSync(distDir)) {
  console.error('Error: dist/ not found. Run "npm run build" first.');
  process.exit(1);
}

fs.rmSync(outputDir, { recursive: true, force: true });
fs.mkdirSync(outputDir, { recursive: true });

// 1. Copy compiled frontend assets into deploy_public_html/
fs.cpSync(distDir, outputDir, { recursive: true, force: true });

// 2. Copy Apache .htaccess
const htaccessSrc = path.join(hostingerDir, '.htaccess');
if (fs.existsSync(htaccessSrc)) {
  fs.copyFileSync(htaccessSrc, path.join(outputDir, '.htaccess'));
}

// 3. Copy PHP API router & config example (never overwriting/bundling live config.php or uploads)
const apiOutDir = path.join(outputDir, 'api');
const uploadsOutDir = path.join(apiOutDir, 'uploads');
fs.mkdirSync(uploadsOutDir, { recursive: true });

for (const file of ['index.php', 'config.example.php']) {
  const src = path.join(hostingerDir, 'api', file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(apiOutDir, file));
  }
}

const uploadsHtaccessSrc = path.join(hostingerDir, 'api', 'uploads', '.htaccess');
if (fs.existsSync(uploadsHtaccessSrc)) {
  fs.copyFileSync(uploadsHtaccessSrc, path.join(uploadsOutDir, '.htaccess'));
}

console.log(`Prepared Hostinger public_html bundle at: ${outputDir}`);
