const fs = require('node:fs');
const path = require('node:path');

const version = process.env.VERCEL_GIT_COMMIT_SHA || new Date().toISOString();
const outputPath = path.join(process.cwd(), 'dist', 'build-version.json');
const htmlPath = path.join(process.cwd(), 'dist', 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const headTags = [
  '<link rel="manifest" href="/manifest.json" />',
  '<meta name="apple-mobile-web-app-capable" content="yes" />',
  '<meta name="apple-mobile-web-app-title" content="AKDA" />',
  '<meta name="apple-mobile-web-app-status-bar-style" content="default" />',
  '<link rel="apple-touch-icon" href="/pwa-icon-192.png" />',
].join('\n');

if (!html.includes('</head>')) throw new Error('Expo export did not include a closing head tag.');
fs.writeFileSync(htmlPath, html.replace('</head>', `${headTags}\n</head>`), 'utf8');
fs.writeFileSync(outputPath, JSON.stringify({ version }), 'utf8');
