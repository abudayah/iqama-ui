#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');
const SLIDES_TS_PATH = path.join(ROOT, 'src/data/how-to-slides.ts');
const PUBLIC_DIR = path.join(ROOT, 'public');
const OUTPUT_PDF_PATH = path.join(PUBLIC_DIR, 'how-to/partner-masjid-admin-guide.pdf');

async function loadPlaywright() {
  try {
    return await import('playwright');
  } catch {
    // Fallback to cached npx playwright if not installed in local node_modules
    const npxRoot = path.join(process.env.HOME ?? '', '.npm/_npx');
    if (fs.existsSync(npxRoot)) {
      for (const entry of fs.readdirSync(npxRoot)) {
        const candidate = path.join(npxRoot, entry, 'node_modules/playwright/index.mjs');
        if (fs.existsSync(candidate)) {
          return await import(pathToFileURL(candidate).href);
        }
      }
    }
    throw new Error(
      'Playwright not found. Install playwright or run with npx playwright available.',
    );
  }
}

async function loadSlides() {
  const source = fs.readFileSync(SLIDES_TS_PATH, 'utf8');
  const jsSource = source
    .replace(/export interface \w+\s*\{[\s\S]*?\}\s*/g, '')
    .replace(/:\s*readonly\s+HowToSlide\[\]/g, '');
  const dataUrl = `data:text/javascript;base64,${Buffer.from(jsSource).toString('base64')}`;
  const mod = await import(dataUrl);
  return mod.HOW_TO_SLIDES;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function imageToDataUrl(imageWebPath) {
  const filePath = path.join(PUBLIC_DIR, imageWebPath.replace(/^\//, ''));
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing slide image: ${filePath}`);
  }
  const ext = path.extname(filePath).toLowerCase().replace('.', '');
  const mime = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : `image/${ext}`;
  const base64 = fs.readFileSync(filePath).toString('base64');
  return `data:${mime};base64,${base64}`;
}

function buildHtml(slides) {
  const total = slides.length;
  const pages = slides
    .map((slide, idx) => {
      const imgDataUrl = imageToDataUrl(slide.image);
      const stepsHtml = slide.steps
        .map(
          (step, sIdx) => `
          <li>
            <span class="badge">${sIdx + 1}</span>
            <span>${step.label ? `<strong>${escapeHtml(step.label)}:</strong> ` : ''}${escapeHtml(step.text)}</span>
          </li>`,
        )
        .join('');

      const exampleHtml =
        slide.exampleInputs && slide.exampleInputs.length > 0
          ? `
          <div class="example-box">
            <div class="box-title">Example Input</div>
            <div class="example-grid">
              ${slide.exampleInputs
                .map(
                  (ex) => `
                <div class="example-item">
                  <div class="example-label">${escapeHtml(ex.label)}</div>
                  <div class="example-value">${escapeHtml(ex.value)}</div>
                </div>`,
                )
                .join('')}
            </div>
          </div>`
          : '';

      const tipHtml = slide.tip
        ? `<div class="tip-box"><strong>Tip:</strong> ${escapeHtml(slide.tip)}</div>`
        : '';

      const linksHtml =
        slide.links && slide.links.length > 0
          ? `<div class="links-row">${slide.links
              .map((l) => `<span class="link-pill">${escapeHtml(l.label)}: ${escapeHtml(l.to)}</span>`)
              .join('')}</div>`
          : '';

      return `
      <section class="slide-page${idx === total - 1 ? ' last-page' : ''}">
        <header class="page-header">
          <div class="brand">
            <span class="logo">I</span>
            <span>Partner Masjid Admin Guide</span>
          </div>
          <span class="section-pill">${escapeHtml(slide.section)}</span>
        </header>

        <div class="page-body">
          <div class="image-col">
            <img src="${imgDataUrl}" alt="${escapeHtml(slide.imageAlt)}" />
          </div>
          <div class="text-col">
            <h1>${escapeHtml(slide.title)}</h1>
            ${slide.summary ? `<p class="summary">${escapeHtml(slide.summary)}</p>` : ''}
            <ol class="steps">${stepsHtml}</ol>
            ${exampleHtml}
            ${tipHtml}
            ${linksHtml}
          </div>
        </div>

        <footer class="page-footer">
          <span>https://iqama.theisbc.ca/how-to</span>
          <span>Page ${idx + 1} of ${total}</span>
        </footer>
      </section>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8" />
  <title>Partner Masjid Admin Guide</title>
  <style>
    @page {
      size: letter landscape;
      margin: 0.38in;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #111827;
      background: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .slide-page {
      width: 100%;
      height: 7.74in;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-after: always;
      break-after: page;
    }
    .slide-page.last-page {
      page-break-after: auto;
      break-after: auto;
    }
    .page-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #e5e7eb;
      padding-bottom: 8px;
      margin-bottom: 12px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      font-weight: 600;
      color: #1f2937;
    }
    .logo {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      border-radius: 6px;
      background: #465fff;
      color: #ffffff;
      font-weight: 700;
      font-size: 12px;
    }
    .section-pill {
      background: #ecf3ff;
      color: #3641f5;
      font-size: 11px;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 999px;
    }
    .page-body {
      flex: 1;
      display: grid;
      grid-template-columns: 1.25fr 1fr;
      gap: 18px;
      align-items: start;
      min-height: 0;
    }
    .image-col {
      background: #f9fafb;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      padding: 8px;
      height: 100%;
      max-height: 5.95in;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .image-col img {
      max-width: 100%;
      max-height: 5.7in;
      object-fit: contain;
      border-radius: 8px;
    }
    .text-col {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    h1 {
      font-size: 17px;
      line-height: 1.3;
      font-weight: 700;
      color: #111827;
    }
    .summary {
      font-size: 11.5px;
      line-height: 1.45;
      color: #4b5563;
    }
    .steps {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 2px;
    }
    .steps li {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      font-size: 11.5px;
      line-height: 1.45;
      color: #374151;
    }
    .badge {
      flex-shrink: 0;
      width: 19px;
      height: 19px;
      border-radius: 999px;
      background: #465fff;
      color: #ffffff;
      font-size: 10px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-top: 1px;
    }
    .example-box {
      background: #f2f7ff;
      border: 1px solid #dde9ff;
      border-radius: 10px;
      padding: 9px 11px;
    }
    .box-title {
      font-size: 9.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #2a31d8;
      margin-bottom: 6px;
    }
    .example-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 5px;
    }
    .example-item {
      background: #ffffff;
      border-radius: 6px;
      padding: 5px 8px;
    }
    .example-label {
      font-size: 9.5px;
      color: #6b7280;
    }
    .example-value {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 10.5px;
      font-weight: 600;
      color: #111827;
    }
    .tip-box {
      background: #fffbeb;
      border: 1px solid #fde68a;
      border-radius: 10px;
      padding: 9px 11px;
      font-size: 11px;
      line-height: 1.45;
      color: #78350f;
    }
    .links-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 2px;
    }
    .link-pill {
      font-size: 10px;
      background: #f3f4f6;
      border: 1px solid #e5e7eb;
      border-radius: 6px;
      padding: 4px 8px;
      color: #374151;
    }
    .page-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-top: 1px solid #e5e7eb;
      padding-top: 7px;
      margin-top: 10px;
      font-size: 10px;
      color: #6b7280;
    }
  </style>
</head>
<body>
  ${pages}
</body>
</html>`;
}

async function main() {
  const slides = await loadSlides();
  const html = buildHtml(slides);
  const { chromium } = await loadPlaywright();

  fs.mkdirSync(path.dirname(OUTPUT_PDF_PATH), { recursive: true });

  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    // Re-encode WebP images to JPEG 82% via canvas so Chromium embeds compact DCT streams in PDF
    await page.evaluate(async () => {
      const imgs = Array.from(document.querySelectorAll('.image-col img'));
      await Promise.all(
        imgs.map(
          (img) =>
            new Promise((resolve) => {
              if (!img.complete) {
                img.onload = () => resolve();
                img.onerror = () => resolve();
              } else {
                resolve();
              }
            }),
        ),
      );
      for (const img of imgs) {
        const w = img.naturalWidth || 1280;
        const h = img.naturalHeight || 800;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          img.src = canvas.toDataURL('image/jpeg', 0.82);
        }
      }
    });
    await page.pdf({
      path: OUTPUT_PDF_PATH,
      format: 'Letter',
      landscape: true,
      printBackground: true,
    });
  } finally {
    await browser.close();
  }

  const stat = fs.statSync(OUTPUT_PDF_PATH);
  const sizeMb = (stat.size / (1024 * 1024)).toFixed(2);
  console.log(`Generated ${OUTPUT_PDF_PATH} (${sizeMb} MB, ${slides.length} pages)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
