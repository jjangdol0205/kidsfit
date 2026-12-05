/**
 * scripts/build.js
 * Production build script for KidsFit Growth Studio (kisfitglobal.com)
 * Deterministic, zero-external-dependencies, cross-platform.
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const UNUSED_DOMESTIC_JS = new Set([
  'pinpoint-curator.js',
  'admin-db-dashboard.js',
  'admin-osmu.js',
  'admin-studio.js'
]);

// Strict active allowlist for kisfitglobal.com production serving dirs (zero dead legacy v1 clinical files)
const ACTIVE_GLOBAL_CSS = new Set([
  'kfg-boutique-atelier.css'
]);
const ACTIVE_GLOBAL_JS = new Set([
  'bone-age-interpreter.js',
  'dc-share-card.js',
  'dc-ux-addons.js',
  'dc-vault-ui-wrapper.js',
  'dc-winter-growth-tool.js',
  'global-paywall-edition.js',
  'growth-engine.js',
  'hq_member_crm_client.js',
  'kfg-boutique-atelier.js',
  'kfg-cdc-lms-hub.js',
  'kfg-payment-waitlist.js',
  'kfg-personalized-pdf.js',
  'pseo-mini-calc.js',
  'vip-monthly-checkin.js'
]);

function syncStrictAllowlistSrc(srcRoot, targetRoot) {
  const targetSrc = path.join(targetRoot, 'src');
  // Remove dead legacy src/data from serving directory
  const staleData = path.join(targetSrc, 'data');
  if (fs.existsSync(staleData)) {
    fs.rmSync(staleData, { recursive: true, force: true });
  }
  // Sync allowlisted CSS & purge legacy CSS
  const cssSrc = path.join(srcRoot, 'css');
  const cssDest = path.join(targetSrc, 'css');
  fs.mkdirSync(cssDest, { recursive: true });
  fs.readdirSync(cssDest).forEach((fn) => {
    if (!ACTIVE_GLOBAL_CSS.has(fn)) {
      fs.rmSync(path.join(cssDest, fn), { recursive: true, force: true });
    }
  });
  ACTIVE_GLOBAL_CSS.forEach((fn) => {
    const sf = path.join(cssSrc, fn);
    if (fs.existsSync(sf)) copyRecursiveSync(sf, path.join(cssDest, fn));
  });
  // Sync allowlisted JS & purge legacy JS
  const jsSrc = path.join(srcRoot, 'js');
  const jsDest = path.join(targetSrc, 'js');
  fs.mkdirSync(jsDest, { recursive: true });
  fs.readdirSync(jsDest).forEach((fn) => {
    if (!ACTIVE_GLOBAL_JS.has(fn)) {
      fs.rmSync(path.join(jsDest, fn), { recursive: true, force: true });
    }
  });
  ACTIVE_GLOBAL_JS.forEach((fn) => {
    const sf = path.join(jsSrc, fn);
    if (fs.existsSync(sf)) copyRecursiveSync(sf, path.join(jsDest, fn));
  });
  // Sync static fonts/images if present
  ['fonts', 'images'].forEach((sub) => {
    const s = path.join(srcRoot, sub);
    if (fs.existsSync(s)) copyRecursiveSync(s, path.join(targetSrc, sub));
  });
}

function copyRecursiveSync(src, dest) {
  const exists = fs.existsSync(src);
  const stats = exists && fs.statSync(src);
  const isDirectory = exists && stats.isDirectory();

  if (isDirectory) {
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }
    fs.readdirSync(src).forEach((childItemName) => {
      if (UNUSED_DOMESTIC_JS.has(childItemName)) return;
      if (/^(_work|shorts_10eps|10_naver_clip_videos|9_naver_brand_assets)$/i.test(childItemName)) return;
      copyRecursiveSync(path.join(src, childItemName), path.join(dest, childItemName));
    });
  } else {
    const parentDir = path.dirname(dest);
    if (!fs.existsSync(parentDir)) {
      fs.mkdirSync(parentDir, { recursive: true });
    }
    for (let attempt = 1; attempt <= 8; attempt++) {
      try {
        fs.copyFileSync(src, dest);
        break;
      } catch (_err) {
        try {
          if (fs.existsSync(dest)) {
            try { fs.unlinkSync(dest); } catch (_) {}
          }
          fs.writeFileSync(dest, fs.readFileSync(src));
          break;
        } catch (writeErr) {
          if (attempt === 8) {
            console.warn('  [build] Skipping locked file:', dest);
            break;
          }
          const waitTill = Date.now() + 150;
          while (Date.now() < waitTill) {}
        }
      }
    }
  }
}

function build() {
  console.log('--- KidsFit Growth Studio Build Pipeline ---');
  const startTime = Date.now();

  // 1. Prepare dist/ (in-place overwrite to prevent Windows EPERM & race conditions)
  fs.mkdirSync(DIST_DIR, { recursive: true });
  console.log('[1/5] Prepared dist/ directory.');

  // 2. Preserve & Copy CNAME + .nojekyll
  const cnameSrc = path.join(ROOT_DIR, 'CNAME');
  const cnameDest = path.join(DIST_DIR, 'CNAME');
  if (fs.existsSync(cnameSrc)) {
    fs.copyFileSync(cnameSrc, cnameDest);
    fs.writeFileSync(path.join(DIST_DIR, '.nojekyll'), '', 'utf8');
    const domain = fs.readFileSync(cnameDest, 'utf8').trim();
    console.log(`[2/5] Copied CNAME (${domain}) + .nojekyll -> dist/`);
  } else {
    throw new Error('Missing CNAME file at project root!');
  }

  // 3. Synchronize live accumulated paper count across HTML & JS source files, then generate data-bundle.js
  syncLiveResearchCountToSourceFiles();
  generateDataBundle();

  // 4. Build / Copy index.html with automatic cache-busting stamp
  const buildStamp = `20261128sw_${Date.now().toString(36)}`;
  const indexSrc = path.join(ROOT_DIR, 'index.html');
  const indexDest = path.join(DIST_DIR, 'index.html');
  if (fs.existsSync(indexSrc)) {
    const rawHtml = fs.readFileSync(indexSrc, 'utf8');
    const stampedHtml = rawHtml.replace(/\?v=2026[0-9a-zA-Z_]+/g, `?v=${buildStamp}`);
    try {
      fs.writeFileSync(indexSrc, stampedHtml, 'utf8');
    } catch (_) {
      // Ignore transient Windows file lock on root index.html during rapid test rebuilds
    }
    for (let attempt = 1; attempt <= 6; attempt++) {
      try {
        if (attempt > 1 && fs.existsSync(indexDest)) {
          try { fs.unlinkSync(indexDest); } catch (_) {}
        }
        fs.writeFileSync(indexDest, stampedHtml, 'utf8');
        break;
      } catch (err) {
        if (attempt === 6) {
          console.warn('  [build] Could not overwrite dist/index.html (transient lock), keeping existing dist/index.html');
          break;
        }
        const waitTill = Date.now() + 150;
        while (Date.now() < waitTill) {}
      }
    }
    console.log(`[3/5] Copied index.html -> dist/index.html (cache-bust: ?v=${buildStamp})`);
  }

  // 5. Copy strict-allowlist Assets / Source & Samples directories if present
  const srcDir = path.join(ROOT_DIR, 'src');
  if (fs.existsSync(srcDir)) {
    syncStrictAllowlistSrc(srcDir, DIST_DIR);
    console.log('[4/5] Synced strict-allowlist src/ -> dist/src/ (zero legacy clinical files)');
  }

  const assetsDir = path.join(ROOT_DIR, 'assets');
  if (fs.existsSync(assetsDir)) {
    copyRecursiveSync(assetsDir, path.join(DIST_DIR, 'assets'));
    console.log('Copied assets/ -> dist/assets/');
  }

  const samplesDir = path.join(ROOT_DIR, 'samples');
  if (fs.existsSync(samplesDir)) {
    copyRecursiveSync(samplesDir, path.join(DIST_DIR, 'samples'));
    console.log('[5/5] Copied samples/ -> dist/samples/');
  }

  const qnaDir = path.join(ROOT_DIR, 'qna');
  if (fs.existsSync(qnaDir)) {
    copyRecursiveSync(qnaDir, path.join(DIST_DIR, 'qna'));
    console.log('Copied qna/ -> dist/qna/');
  }

  ['cdc-height-chart', 'tools', 'pins', '.well-known'].forEach((subDir) => {
    const srcSub = fs.existsSync(path.join(ROOT_DIR, 'src', subDir))
      ? path.join(ROOT_DIR, 'src', subDir)
      : path.join(ROOT_DIR, subDir);
    if (fs.existsSync(srcSub)) {
      copyRecursiveSync(srcSub, path.join(DIST_DIR, subDir));
      console.log(`Copied ${subDir}/ -> dist/${subDir}/`);
    }
  });

  const rootApiDir = path.join(ROOT_DIR, 'api');
  const distApiDir = path.join(DIST_DIR, 'api');
  fs.mkdirSync(distApiDir, { recursive: true });
  if (fs.existsSync(rootApiDir)) {
    copyRecursiveSync(rootApiDir, distApiDir);
  }
  const staticCheckoutPayload = JSON.stringify({
    provider: 'polar_sh',
    store_live_ready: true,
    merchant_of_record: 'Polar.sh',
    checkout_urls: {
      single_899: 'https://buy.polar.sh/polar_cl_v2pLSQbvj13RJxb57w8fqVjZ4h2C7YopmPUDr3vxfG6?locale=en',
      pass_1999: 'https://buy.polar.sh/polar_cl_p8DAvlbz7wPj6SOPKhHjT5aaNyA2F3I528A3c15nBND?locale=en',
      premium_4900: 'https://buy.polar.sh/polar_cl_iCvFT7ApBXaG7fRlOqjqbrRwXx0caCgnuITrW3TKk0e?locale=en'
    }
  }, null, 2);
  fs.writeFileSync(path.join(distApiDir, 'polar-checkout'), staticCheckoutPayload, 'utf8');
  fs.writeFileSync(path.join(distApiDir, 'polar-checkout.json'), staticCheckoutPayload, 'utf8');
  ['lemonsqueezy-checkout', 'lemonsqueezy-checkout.json'].forEach((stale) => {
    const sp = path.join(distApiDir, stale);
    if (fs.existsSync(sp)) { try { fs.unlinkSync(sp); } catch (_) {} }
  });

  // Normalize sitemap.xml to Cloudflare Pages Clean URLs (0 .html 308 redirects) & preserve /cdc-height-chart/*
  const rootSitemapPath = path.join(ROOT_DIR, 'sitemap.xml');
  if (fs.existsSync(rootSitemapPath)) {
    try {
      let smXml = fs.readFileSync(rootSitemapPath, 'utf8');
      const todayIso = new Date().toISOString().slice(0, 10);
      const rawLocs = [...smXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
      const cleanSet = new Set();
      const normalizeLoc = (u) => {
        if (u.endsWith('/index.html')) return u.slice(0, -'index.html'.length);
        if (u.endsWith('.html')) return u.slice(0, -5);
        return u;
      };
      const EXCLUDED_KFG_SITEMAP = new Set([
        'https://kisfitglobal.com/qna/kfg-s2-proof-2026-11-23',
        'https://kisfitglobal.com/qna/kfg-s2-proof-2026-11-25',
        'https://kisfitglobal.com/qna/kfg-dec-holiday-bedtime-2026-11-30',
      ]);
      // Standing Directive #55: Auto-exclude any qna/*.html marked noindex from sitemap.xml
      const qnaRootDir = path.join(ROOT_DIR, 'qna');
      if (fs.existsSync(qnaRootDir)) {
        fs.readdirSync(qnaRootDir).forEach((fn) => {
          if (!fn.endsWith('.html') || fn === 'index.html') return;
          try {
            const headChunk = fs.readFileSync(path.join(qnaRootDir, fn), 'utf8').slice(0, 2200);
            if (/<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(headChunk)) {
              EXCLUDED_KFG_SITEMAP.add(`https://kisfitglobal.com/qna/${fn.slice(0, -5)}`);
            }
          } catch (_) {}
        });
      }
      rawLocs.forEach((u) => {
        const norm = normalizeLoc(u);
        if (!EXCLUDED_KFG_SITEMAP.has(norm)) cleanSet.add(norm);
      });
      ['terms', 'privacy', 'refund', 'about', 'contact'].forEach((slug) => {
        if (fs.existsSync(path.join(ROOT_DIR, `${slug}.html`))) {
          cleanSet.add(`https://kisfitglobal.com/${slug}`);
        }
      });
      const cdcDir = path.join(DIST_DIR, 'cdc-height-chart');
      if (fs.existsSync(cdcDir)) {
        cleanSet.add('https://kisfitglobal.com/cdc-height-chart/');
        fs.readdirSync(cdcDir).sort().forEach((fn) => {
          if (fn.endsWith('.html') && fn !== 'index.html') {
            cleanSet.add(`https://kisfitglobal.com/cdc-height-chart/${fn.slice(0, -5)}`);
          }
        });
      }
      const blocks = [...cleanSet].map(
        (loc) => `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${todayIso}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${loc === 'https://kisfitglobal.com/' ? '1.0' : '0.80'}</priority>\n  </url>`
      );
      smXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${blocks.join('\n')}\n</urlset>\n`;
      fs.writeFileSync(rootSitemapPath, smXml, 'utf8');
    } catch (_) {}
  }

  // Copy robots.txt, sitemap.xml, rss.xml, pinterest-rss.xml, _headers, feed.json, llms.txt, llms-full.txt, manifest.json, sw.js, and legal policy pages if they exist (with EBUSY retry)
  ['404.html', 'about.html', 'privacy.html', 'terms.html', 'refund.html', 'contact.html', 'robots.txt', 'sitemap.xml', 'rss.xml', 'pinterest-rss.xml', '_headers', 'feed.json', 'llms.txt', 'llms-full.txt', 'manifest.json', 'sw.js', 'bb7865143f912a88c04d31d3921a0988.txt', 'dc7a91e4f28b4c6ea513d809b7c2f418.txt', 'googleb8e8cac59903eaa8.html', '_redirects', '_routes.json', 'hq-mailing-endpoint.json'].forEach((file) => {
    const srcAlt = path.join(ROOT_DIR, 'src', file);
    const fPath = fs.existsSync(srcAlt) ? srcAlt : path.join(ROOT_DIR, file);
    if (fs.existsSync(fPath)) {
      copyRecursiveSync(fPath, path.join(DIST_DIR, file));
      console.log(`Copied ${file} -> dist/${file}`);
    }
  });

  normalizeDistCleanUrlsKfg(DIST_DIR);

  // Sync lightweight Global English assets to local dist-global/ & GitHub Pages staging repo ONLY (never touch sibling workspaces)
  [
    path.join(ROOT_DIR, 'dist-global'),
    path.join(ROOT_DIR, '.gh-pages-kisfitglobal')
  ].forEach((targetGlobalDir) => {
    try {
      const parentWorkspace = path.dirname(targetGlobalDir);
      if (!fs.existsSync(parentWorkspace)) return;
      if (targetGlobalDir.endsWith('.gh-pages-kisfitglobal') && !fs.existsSync(targetGlobalDir)) return;
      fs.mkdirSync(targetGlobalDir, { recursive: true });
      fs.writeFileSync(path.join(targetGlobalDir, '.nojekyll'), '', 'utf8');
      ['index.html', '404.html', 'about.html', 'privacy.html', 'terms.html', 'refund.html', 'contact.html', 'CNAME', 'robots.txt', 'sitemap.xml', 'rss.xml', 'pinterest-rss.xml', '_headers', 'feed.json', 'llms.txt', 'llms-full.txt', 'manifest.json', 'sw.js', 'bb7865143f912a88c04d31d3921a0988.txt', 'dc7a91e4f28b4c6ea513d809b7c2f418.txt', 'googleb8e8cac59903eaa8.html', '_redirects', '_routes.json', 'hq-mailing-endpoint.json'].forEach((f) => {
        const srcF = path.join(DIST_DIR, f);
        if (fs.existsSync(srcF)) copyRecursiveSync(srcF, path.join(targetGlobalDir, f));
      });
      syncStrictAllowlistSrc(path.join(DIST_DIR, 'src'), targetGlobalDir);
      ['assets', 'samples', 'qna', 'cdc-height-chart', 'tools', 'api', 'pins', '.well-known'].forEach((subDir) => {
        const srcSub = path.join(DIST_DIR, subDir);
        if (fs.existsSync(srcSub)) copyRecursiveSync(srcSub, path.join(targetGlobalDir, subDir));
      });
      normalizeDistCleanUrlsKfg(targetGlobalDir);
    } catch (_) {}
  });

  const duration = Date.now() - startTime;
  enforceGscCleanSeoFiles(DIST_DIR);
console.log(`Build complete in ${duration}ms! Target: ${DIST_DIR}`);
}

function normalizeDistCleanUrlsKfg(rootDir) {
  function cleanHtml(raw) {
    let out = raw;
    out = out.replace(/(href=["'])((?:https?:\/\/kisfitglobal\.com)?\/[^"'#?]+?)\.html((?:[?#][^"']*)?["'])/gi, (m, pre, base, post) => {
      if (/googleb8e8cac59903eaa8$/i.test(base)) return m;
      if (/\/index$/i.test(base)) return `${pre}${base.slice(0, -5)}${post}`;
      return `${pre}${base}${post}`;
    });
    out = out.replace(/(href=["'])((?!https?:\/\/|mailto:|tel:|javascript:|#|\/)[^"'#?]+?)\.html((?:[?#][^"']*)?["'])/gi, (m, pre, base, post) => {
      if (/googleb8e8cac59903eaa8$/i.test(base)) return m;
      if (base === 'index' || base === './index') return `${pre}./${post}`;
      return `${pre}${base}${post}`;
    });
    out = out.replace(/(https?:\/\/kisfitglobal\.com\/[^"'\s<>#?]+?)\.html(?=([?#"'<\s]))/gi, (m, base) => {
      if (/googleb8e8cac59903eaa8$/i.test(base)) return m;
      if (/\/index$/i.test(base)) return base.slice(0, -5);
      return base;
    });
    return out;
  }
  function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        if (/^(\.git|assets|samples|src|api|tiktok_insta_videos)$/i.test(ent.name)) continue;
        walk(full);
      } else if (ent.isFile() && ent.name.endsWith('.html') && ent.name !== 'googleb8e8cac59903eaa8.html') {
        const raw = fs.readFileSync(full, 'utf8');
        const cleaned = cleanHtml(raw);
        if (cleaned !== raw) fs.writeFileSync(full, cleaned, 'utf8');
      }
    }
  }
  walk(rootDir);
}

function syncLiveResearchCountToSourceFiles() {
  const researchPath = path.join(ROOT_DIR, 'src', 'data', 'research-knowledge-base.json');
  if (!fs.existsSync(researchPath)) return;
  try {
    const kb = JSON.parse(fs.readFileSync(researchPath, 'utf8'));
    let kbModified = false;
    if (Array.isArray(kb.papers)) {
      kb.papers.forEach((p) => {
        const yr = Number(p.year) || 2020;
        if (yr < 1960 || yr > 2026) {
          p.year = Math.max(1960, Math.min(2026, yr));
          kbModified = true;
        }
      });
    }
    if (kbModified) {
      fs.writeFileSync(researchPath, JSON.stringify(kb, null, 2) + '\n', 'utf8');
    }
    const meta = kb.metadata || {};
    const total = Number(meta.total_papers) || (Array.isArray(kb.papers) ? kb.papers.length : 0);
    if (!total || total < 100) return;

    const totalFormatted = total.toLocaleString('en-US'); // e.g., "2,723"
    const bal = (meta.learning_analytics && meta.learning_analytics.macro_pillar_balance) || {};
    let gCnt = Number(bal.growth_macro_count || 0);
    let lCnt = Number(bal.learning_macro_count || 0);
    if (!gCnt || !lCnt) {
      const pc = meta.pillar_counts || {};
      gCnt = Number(pc.growth_endocrinology || 0) + Number(pc.posture_biomechanics_exercise || 0);
      lCnt = Math.max(0, total - gCnt);
    }
    const gStr = gCnt.toLocaleString('en-US');
    const lStr = lCnt.toLocaleString('en-US');

    const targetFiles = [
      path.join(ROOT_DIR, 'index.html'),
      path.join(ROOT_DIR, 'src', 'js', 'i18n.js'),
      path.join(ROOT_DIR, 'src', 'js', 'onboarding-wizard.js'),
      path.join(ROOT_DIR, 'src', 'js', 'haptic-typewriter.js'),
      path.join(ROOT_DIR, 'src', 'js', 'app.js')
    ];

    targetFiles.forEach((fp) => {
      if (!fs.existsSync(fp)) return;
      let content = fs.readFileSync(fp, 'utf8');
      const updated = content
        .replace(/[1-9],[0-9]{3} (Clinical Papers|Cognitive|Pediatric|peer-reviewed|research papers|papers)/g, `${totalFormatted} $1`)
        .replace(/[1-9],[0-9]{3}-Paper DB/g, `${totalFormatted}-Paper DB`);
      if (updated !== content) {
        try {
          fs.writeFileSync(fp, updated, 'utf8');
        } catch (_) {}
      }
    });
    console.log(`[Build] Synced live accumulated paper count (${totalFormatted} papers: Growth ${gStr} / Learning ${lStr}) across UI files.`);
  } catch (e) {
    console.warn('[Build] Could not sync live paper count:', e.message);
  }
}

function generateDataBundle() {
  const growthPath = path.join(ROOT_DIR, 'src', 'data', 'growth-standards.json');
  const kdstPath = path.join(ROOT_DIR, 'src', 'data', 'kdst-rubrics.json');
  const catalogPath = path.join(ROOT_DIR, 'src', 'data', 'curation-catalog.json');
  const authPath = path.join(ROOT_DIR, 'src', 'data', 'official-authorities.json');
  const researchPath = path.join(ROOT_DIR, 'src', 'data', 'research-knowledge-base.json');
  const cohortPath = path.join(ROOT_DIR, 'src', 'data', 'user-cohort-db.json');

  if (!fs.existsSync(growthPath) || !fs.existsSync(kdstPath) || !fs.existsSync(catalogPath)) {
    return;
  }

  const growthJson = fs.readFileSync(growthPath, 'utf8').trim();
  const kdstJson = fs.readFileSync(kdstPath, 'utf8').trim();
  const catalogJson = fs.readFileSync(catalogPath, 'utf8').trim();
  const authJson = fs.existsSync(authPath) ? fs.readFileSync(authPath, 'utf8').trim() : '{}';
  const researchJson = fs.existsSync(researchPath) ? fs.readFileSync(researchPath, 'utf8').trim() : '{}';
  const cohortJson = fs.existsSync(cohortPath) ? fs.readFileSync(cohortPath, 'utf8').trim() : '{}';

  const bundleContent = `/**
 * KidsFit Growth Studio - Client-Side Data Bundle
 * Generated by scripts/build.js
 * Inlines official KDCA growth standards, K-DST rubrics, 40 regional curation catalog,
 * official authorities, 1,100+ peer-reviewed academic research knowledge base,
 * and User Input Cohort DB for browser runtime (window.KIDSFIT_*) and Node.js CommonJS (module.exports).
 */

(function (global) {
  'use strict';

  var growthData = ${growthJson};
  var kdstData = ${kdstJson};
  var catalogData = ${catalogJson};
  var authoritiesData = ${authJson};
  var researchData = ${researchJson};
  var userCohortData = ${cohortJson};

  if (typeof window !== 'undefined') {
    window.KIDSFIT_GROWTH_DATA = growthData;
    window.KIDSFIT_KDST_DATA = kdstData;
    window.KIDSFIT_CATALOG_DATA = catalogData;
    window.KIDSFIT_AUTHORITIES_DATA = authoritiesData;
    window.KIDSFIT_RESEARCH_DATA = researchData;
    window.KIDSFIT_USER_COHORT_DB = userCohortData;
  }
  if (typeof global !== 'undefined' && typeof window === 'undefined') {
    global.KIDSFIT_GROWTH_DATA = growthData;
    global.KIDSFIT_KDST_DATA = kdstData;
    global.KIDSFIT_CATALOG_DATA = catalogData;
    global.KIDSFIT_AUTHORITIES_DATA = authoritiesData;
    global.KIDSFIT_RESEARCH_DATA = researchData;
    global.KIDSFIT_USER_COHORT_DB = userCohortData;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { growthData, kdstData, catalogData, authoritiesData, researchData, userCohortData };
  }
})(typeof window !== 'undefined' ? window : (typeof global !== 'undefined' ? global : this));
`;

  const srcBundle = path.join(ROOT_DIR, 'src', 'data', 'data-bundle.js');
  let needWriteSrc = true;
  if (fs.existsSync(srcBundle)) {
    try {
      const existing = fs.readFileSync(srcBundle, 'utf8');
      if (existing === bundleContent) needWriteSrc = false;
    } catch (_) {}
  }
  if (needWriteSrc) {
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        fs.writeFileSync(srcBundle, bundleContent, 'utf8');
        break;
      } catch (e) {
        if (attempt === 4) throw e;
      }
    }
  }

  const distBundleDir = path.join(DIST_DIR, 'src', 'data');
  if (!fs.existsSync(distBundleDir)) {
    fs.mkdirSync(distBundleDir, { recursive: true });
  }
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      fs.writeFileSync(path.join(distBundleDir, 'data-bundle.js'), bundleContent, 'utf8');
      break;
    } catch (e) {
      if (attempt === 4) throw e;
    }
  }
  console.log('[Build] Generated client-side data-bundle.js with inlined datasets (including official-authorities.json)');
}

try {
  build();
  process.exit(0);
} catch (err) {
  console.error('Build failed:', err);
  process.exit(1);
}


/* GSC_PRETTY_URL_GUARD_20261203 */
function enforceGscCleanSeoFiles(targetDir) {
  ['rss.xml', 'llms.txt'].forEach((fn) => {
    const fp = path.join(targetDir, fn);
    if (!fs.existsSync(fp)) return;
    let txt = fs.readFileSync(fp, 'utf-8');
    txt = txt.replace(/(https:\/\/kisfitglobal\.com(?:\/[^\s"'<>?#)]*)?)\/index\.html\b/g, '$1/');
    txt = txt.replace(/(https:\/\/kisfitglobal\.com\/[^\s"'<>?#)]+)\.html(?=$|[\s"'<>?#)\]])/g, '$1');
    fs.writeFileSync(fp, txt, 'utf-8');
  });
  const rp = path.join(targetDir, 'robots.txt');
  if (fs.existsSync(rp)) {
    let rtxt = fs.readFileSync(rp, 'utf-8');
    if (!rtxt.includes('Disallow: /go/')) {
      rtxt = rtxt.replace(/(Disallow:[^\r\n]*)/, '$1\nDisallow: /go/');
      fs.writeFileSync(rp, rtxt, 'utf-8');
    }
  }
}
