import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const home = readFileSync(join(root, 'home.html'), 'utf8');

const footerMatch = home.match(/<!-- Footer -->[\s\S]*?<\/footer>/);
if (!footerMatch) throw new Error('Could not extract footer from home.html');

const LOGO_LINE = home.match(/<img alt="NanaBana AI Minimalist Logo"[^>]+>/)[0];

function buildNav(active) {
  const links = [
    { id: 'home', label: 'Home', href: 'home.html' },
    { id: 'about', label: 'About', href: 'about.html' },
    { id: 'detail', label: 'Detail', href: 'prompt.html' },
    { id: 'library', label: 'Library', href: 'library.html' },
    { id: 'submit', label: 'Submit', href: 'submit.html' },
  ];
  const linkHtml = links
    .map(({ id, label, href }) => {
      const cls =
        id === active
          ? 'font-label-md text-label-md text-primary-container border-b-2 border-primary-container pb-1'
          : 'font-label-md text-label-md text-on-surface-variant hover:text-primary-container transition-all duration-300';
      return `<a class="${cls}" href="${href}">${label}</a>`;
    })
    .join('\n');

  return `<!-- TopAppBar -->
<nav class="fixed top-0 w-full z-50 flex justify-between items-center px-margin-desktop py-4 glass-nav border-b border-white/10">
<div class="flex items-center gap-4">
<a class="flex items-center gap-4" href="home.html">
${LOGO_LINE}
<span class="font-headline-md text-headline-md font-bold text-primary-container">NanaBana AI</span>
</a>
</div>
<div class="hidden md:flex items-center gap-xl">
${linkHtml}
</div>
<div class="flex items-center gap-md">
<span class="material-symbols-outlined text-primary-container cursor-pointer hover:scale-95 duration-200" data-icon="account_circle">account_circle</span>
</div>
</nav>`;
}

const footer = footerMatch[0];

const GLASS_NAV_STYLE = `    .glass-nav { background-color: rgba(19, 19, 19, 0.8); backdrop-filter: blur(32px); }`;

const pages = [
  { file: 'home.html', active: 'home' },
  { file: 'about.html', active: 'about' },
  { file: 'prompt.html', active: 'detail' },
  { file: 'library.html', active: 'library' },
  { file: 'submit.html', active: 'submit' },
];

const navPattern =
  /<!-- TopAppBar -->[\s\S]*?<\/nav>|<!-- Top Navigation Bar -->[\s\S]*?<\/nav>|<!-- TopNavBar -->[\s\S]*?<\/nav>|<!-- TopNavBar Shell -->[\s\S]*?<\/header>/;

const footerPattern = /<!-- Footer -->[\s\S]*?<\/footer>|<!-- Footer Shell -->[\s\S]*?<\/footer>/;

for (const { file, active } of pages) {
  let html = readFileSync(join(root, file), 'utf8');
  const nav = buildNav(active);

  html = html.replace(navPattern, nav);
  html = html.replace(footerPattern, footer);

  if (!html.includes('.glass-nav {')) {
    html = html.replace(/<style>/, `<style>\n${GLASS_NAV_STYLE}`);
  }

  if (!html.includes('background-color: #050505')) {
    html = html.replace(/body\s*\{[^}]*\}/, 'body { background-color: #050505; color: #e5e2e1; }');
  }

  html = html.replace(
    /<body[^>]*>/,
    '<body class="font-body-md text-on-background bg-background selection:bg-primary-container selection:text-on-primary-container">'
  );

  html = html.replace(/<main class="[^"]*">/, '<main class="pt-24 overflow-x-hidden">');

  writeFileSync(join(root, file), html, 'utf8');
  console.log('Updated', file);
}
