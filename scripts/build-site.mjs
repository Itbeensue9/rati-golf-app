// Builds what Cloudflare Pages serves on stripeysociety.com (build command: `npm run build:site`,
// output folder: `out`).
//
// - Production (the main branch) shows the coming-soon page until launch. To launch, set the
//   Cloudflare Pages environment variable SITE_LIVE=1 for Production and redeploy.
// - Every other branch (preview links like <branch>.stripeysociety.pages.dev) gets the full
//   members' web app, so it can be tested before launch.
import { cpSync, existsSync, rmSync } from 'node:fs';
import { execSync } from 'node:child_process';

const out = 'out';
const branch = process.env.CF_PAGES_BRANCH ?? '';
const live = process.env.SITE_LIVE === '1' || branch !== 'main';

rmSync(out, { recursive: true, force: true });

if (!live) {
  cpSync('site/coming-soon', out, { recursive: true });
  console.log('Built the coming-soon page.');
} else {
  // Both values are public (the publishable key is meant to ship inside the app).
  const env = {
    ...process.env,
    EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://prchpfhrqawuinxtfdzs.supabase.co',
    EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_Ryzczr36soPL2THo2Bai6g_cbeA8mDi',
  };
  execSync(`npx expo export --platform web --output-dir ${out}`, { stdio: 'inherit', env });
  // Keep the legal pages at the same addresses as before.
  for (const page of ['privacy.html', 'terms.html', 'support.html', 'logo.png', 'Inter_400Regular.ttf', 'Inter_600SemiBold.ttf']) {
    if (existsSync(`site/coming-soon/${page}`)) cpSync(`site/coming-soon/${page}`, `${out}/${page}`);
  }
  // No 404.html on purpose: Cloudflare Pages then serves index.html for app addresses like
  // /course/driver, so links and refreshes work. /privacy and /terms find their .html files.
  console.log(`Built the full web app (${branch || 'local'}).`);
}
