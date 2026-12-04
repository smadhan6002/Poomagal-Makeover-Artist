import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const PUBLIC_ROUTES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/about', changefreq: 'monthly', priority: '0.8' },
  { path: '/services', changefreq: 'weekly', priority: '0.9' },
  { path: '/portfolio', changefreq: 'weekly', priority: '0.9' },
  { path: '/gallery', changefreq: 'weekly', priority: '0.9' },
  { path: '/book', changefreq: 'monthly', priority: '0.9' },
  { path: '/contact', changefreq: 'monthly', priority: '0.8' },
  { path: '/privacy-policy', changefreq: 'yearly', priority: '0.3' },
];

function resolveSiteUrl(env: Record<string, string>): string {
  const configured = env.VITE_SITE_URL?.trim().replace(/\/+$/, '');
  if (configured) return configured;

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) return `https://${vercelProd.replace(/\/+$/, '')}`;

  const vercelPreview = process.env.VERCEL_URL?.trim();
  if (vercelPreview) return `https://${vercelPreview.replace(/\/+$/, '')}`;

  return '';
}

function buildSitemapXml(origin: string): string {
  const lastmod = new Date().toISOString().split('T')[0];
  const urlsXml = PUBLIC_ROUTES.map(
    (route) => `  <url>
    <loc>${origin}${route.path}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
  ).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>
`;
}

function seoStaticFilesPlugin(siteUrl: string): Plugin {
  let outDir = 'dist';

  return {
    name: 'poomagal-seo-static-files',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    configureServer(server) {
      server.middlewares.use('/sitemap.xml', (req, res) => {
        const host = req.headers.host || 'localhost:5173';
        const origin = siteUrl || `http://${host}`;
        res.setHeader('Content-Type', 'application/xml; charset=utf-8');
        res.end(buildSitemapXml(origin));
      });
    },
    closeBundle() {
      const distPath = path.resolve(process.cwd(), outDir);
      if (!fs.existsSync(distPath)) return;

      const robotsLines = [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /admin/',
      ];
      if (siteUrl) {
        robotsLines.push(`Sitemap: ${siteUrl}/sitemap.xml`);
      }
      fs.writeFileSync(path.join(distPath, 'robots.txt'), `${robotsLines.join('\n')}\n`, 'utf8');

      if (siteUrl) {
        fs.writeFileSync(path.join(distPath, 'sitemap.xml'), buildSitemapXml(siteUrl), 'utf8');
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const siteUrl = resolveSiteUrl(env);

  return {
    plugins: [react(), tailwindcss(), seoStaticFilesPlugin(siteUrl)],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (
              id.includes('node_modules/react/') ||
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/react-router')
            ) {
              return 'react-vendor';
            }
            if (id.includes('node_modules/@supabase/')) {
              return 'supabase-vendor';
            }
            if (
              id.includes('node_modules/react-hook-form/') ||
              id.includes('node_modules/zod/') ||
              id.includes('node_modules/@hookform/')
            ) {
              return 'forms-vendor';
            }
          },
        },
      },
    },
  };
});
