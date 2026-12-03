const fs = require('fs');
const path = require('path');

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (entry.name.endsWith('.html')) files.push(full);
  }
  return files;
}

const files = walk(process.cwd()).sort();
const issues = [];

for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  const rel = path.relative(process.cwd(), file).replace(/\\/g, '/');
  const f = [];

  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const desc = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i);
  const canonical = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']*)["']/i);
  const h1s = (html.match(/<h1[\s>]/gi) || []).length;
  const lang = html.match(/<html[^>]*\blang=["']([^"']+)["']/i);
  const robots = html.match(/<meta\s+name=["']robots["']\s+content=["']([^"']*)["']/i);
  const ogTitle = html.match(/<meta\s+property=["']og:title["']/i);
  const ogDesc = html.match(/<meta\s+property=["']og:description["']/i);
  const ogImg = html.match(/<meta\s+property=["']og:image["']/i);
  const twCard = html.match(/<meta\s+name=["']twitter:card["']/i);
  const viewport = html.match(/<meta\s+name=["']viewport["']/i);
  const ldJson = (html.match(/application\/ld\+json/gi) || []).length;

  if (!title || !title[1].trim()) f.push('NO title');
  if (!desc || !desc[1].trim()) f.push('NO meta description');
  else if (desc[1].length < 120 || desc[1].length > 165) f.push(`desc length ${desc[1].length} (aim 120-165)`);
  if (!canonical) f.push('NO canonical');
  if (h1s === 0) f.push('NO h1');
  if (h1s > 1) f.push(`MULTIPLE h1 (${h1s})`);
  if (!lang) f.push('NO lang attr');
  if (!ogTitle) f.push('NO og:title');
  if (!ogDesc) f.push('NO og:description');
  if (!ogImg) f.push('NO og:image');
  if (!twCard) f.push('NO twitter:card');
  if (!viewport) f.push('NO viewport');
  if (ldJson === 0) f.push('NO structured data (JSON-LD)');
  if (robots) f.push(`robots: ${robots[1]}`);

  if (f.length) issues.push({ file: rel, flags: f });
}

console.log(`Scanned ${files.length} HTML files.\n`);
for (const it of issues) {
  console.log(`\n=== ${it.file}`);
  it.flags.forEach(x => console.log('   - ' + x));
}
