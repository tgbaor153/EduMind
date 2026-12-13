import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { createWorker } from 'tesseract.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const DEFAULT_INPUT = 'D:\\EduMind_Backend\\RAG';
const DEFAULT_OUTPUT = path.join(ROOT, 'corpus', 'ocr-pages-300');
const DEFAULT_WORKERS = 6;
const RENDER_BATCH_PAGES = 10;

function argValue(name, fallback) {
  const index = process.argv.indexOf(name);
  return index >= 0 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
}

function getBookMetadata(filename) {
  const stem = path.basename(filename, '.pdf').toLowerCase();
  const gradeMatch = stem.match(/10|11|12/);
  const grade = gradeMatch ? Number(gradeMatch[0]) : null;
  const subject = stem.startsWith('toan') ? 'toan' : stem.startsWith('ly') ? 'ly' : stem.startsWith('hoa') ? 'hoa' : 'unknown';
  const volumeMatch = stem.match(/tap([12])/);
  const volume = volumeMatch ? Number(volumeMatch[1]) : null;
  const names = { toan: 'Toán học', ly: 'Vật lí', hoa: 'Hóa học' };
  const bookTitle = `${names[subject] || 'Tài liệu'} ${grade || ''}${volume ? ` · Tập ${volume}` : ''}`.trim();
  return { bookId: stem, subject, grade, volume, bookTitle };
}

function command(commandName, args) {
  const result = spawnSync(commandName, args, { encoding: 'utf8', windowsHide: true, maxBuffer: 10 * 1024 * 1024 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${commandName} failed: ${result.stderr || result.stdout}`);
  return result.stdout;
}

function pageCount(pdf) {
  const info = command('pdfinfo', [pdf]);
  const match = info.match(/^Pages:\s+(\d+)/m);
  if (!match) throw new Error(`Could not read page count for ${pdf}`);
  return Number(match[1]);
}

async function fileSha256(filename) {
  const hash = createHash('sha256');
  for await (const part of createReadStream(filename)) hash.update(part);
  return hash.digest('hex');
}

async function readCompletedPages(filename) {
  try {
    const text = await fs.readFile(filename, 'utf8');
    return new Set(text.split(/\r?\n/).filter(Boolean).flatMap((line) => {
      try { return [JSON.parse(line).pdfPage]; } catch { return []; }
    }));
  } catch { return new Set(); }
}

async function main() {
  const inputDir = path.resolve(argValue('--input-dir', DEFAULT_INPUT));
  const outputDir = path.resolve(argValue('--output-dir', DEFAULT_OUTPUT));
  const dpi = Math.max(100, Math.min(500, Number(argValue('--dpi', process.env.EDUMIND_OCR_DPI || '300')) || 300));
  const psm = Math.max(0, Math.min(13, Number(argValue('--psm', process.env.EDUMIND_OCR_PSM || '3')) || 3));
  const only = argValue('--only', '').toLowerCase();
  const maxPages = Number(argValue('--max-pages', '0')) || 0;
  const fromPage = Math.max(1, Number(argValue('--from-page', '1')) || 1);
  const explicitPages = argValue('--pages', '').split(',').map((value) => Number(value.trim())).filter((value) => Number.isInteger(value) && value > 0);
  const bookPagesPath = argValue('--book-pages-json', '');
  const bookPages = bookPagesPath ? JSON.parse(await fs.readFile(path.resolve(bookPagesPath), 'utf8')) : null;
  const workerCount = Math.max(1, Math.min(6, Number(argValue('--workers', String(DEFAULT_WORKERS))) || DEFAULT_WORKERS));
  const requestedBookIds = bookPages ? new Set(Object.keys(bookPages)) : null;
  const pdfs = (await fs.readdir(inputDir)).filter((name) => name.toLowerCase().endsWith('.pdf') && (!only || name.toLowerCase().includes(only)) && (!requestedBookIds || requestedBookIds.has(path.basename(name, '.pdf').toLowerCase()))).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  if (!pdfs.length) throw new Error(`No PDF files found in ${inputDir}`);
  await fs.mkdir(outputDir, { recursive: true });

  const viePath = require('@tesseract.js-data/vie').langPath;
  const engPath = require('@tesseract.js-data/eng').langPath;
  const langDir = path.join(outputDir, '_lang');
  await fs.mkdir(langDir, { recursive: true });
  await Promise.all([
    fs.copyFile(path.join(viePath, 'vie.traineddata.gz'), path.join(langDir, 'vie.traineddata.gz')),
    fs.copyFile(path.join(engPath, 'eng.traineddata.gz'), path.join(langDir, 'eng.traineddata.gz')),
  ]);

  console.log(`Found ${pdfs.length} PDFs · OCR language: Vietnamese + English · ${dpi} DPI · PSM ${psm} · ${workerCount} workers`);
  const workers = await Promise.all(Array.from({ length: workerCount }, () => createWorker(['vie', 'eng'], 1, {
    langPath: langDir,
    gzip: true,
    cachePath: path.join(outputDir, '_cache'),
    cacheMethod: 'none',
  })));
  await Promise.all(workers.map((worker) => worker.setParameters({ tessedit_pageseg_mode: String(psm) })));

  try {
    for (const filename of pdfs) {
      const pdfPath = path.join(inputDir, filename);
      const metadata = getBookMetadata(filename);
      const pages = pageCount(pdfPath);
      const sourceSha256 = await fileSha256(pdfPath);
      const outputPath = path.join(outputDir, `${metadata.bookId}.jsonl`);
      const completed = await readCompletedPages(outputPath);
      const requestedPages = bookPages ? bookPages[metadata.bookId] : explicitPages;
      if (bookPages && (!Array.isArray(requestedPages) || requestedPages.some((page) => !Number.isInteger(page) || page <= 0))) {
        throw new Error(`Invalid requested page list for ${metadata.bookId}`);
      }
      const toPage = maxPages > 0 ? Math.min(pages, fromPage + maxPages - 1) : pages;
      if (fromPage > pages) throw new Error(`Start page ${fromPage} exceeds ${filename} page count ${pages}`);
      const pageNumbers = [...new Set(requestedPages?.length ? requestedPages : Array.from({ length: toPage - fromPage + 1 }, (_, index) => fromPage + index))].sort((a, b) => a - b);
      const invalidPage = pageNumbers.find((page) => page > pages);
      if (invalidPage) throw new Error(`Requested page ${invalidPage} exceeds ${filename} page count ${pages}`);
      const missingPages = pageNumbers.filter((page) => !completed.has(page));
      const limit = pageNumbers.length;
      const missing = missingPages.length;
      const pageDescription = requestedPages?.length ? pageNumbers.join(', ') : `${fromPage}-${toPage}`;
      console.log(`\n${filename} · pages ${pageDescription}${maxPages ? ` of ${pages}` : ''} · ${missing} remaining · ${metadata.subject} grade ${metadata.grade}`);
      if (missing <= 0) continue;

      const renderRuns = [];
      for (const page of missingPages) {
        const previous = renderRuns.at(-1);
        if (previous && previous.end + 1 === page && page - previous.start < RENDER_BATCH_PAGES) previous.end = page;
        else renderRuns.push({ start: page, end: page });
      }

      const output = createWriteStream(outputPath, { flags: 'a', encoding: 'utf8' });
      let processed = 0;
      try {
        for (const run of renderRuns) {
          for (let renderStart = run.start; renderStart <= run.end; renderStart += RENDER_BATCH_PAGES) {
          const renderEnd = Math.min(run.end, renderStart + RENDER_BATCH_PAGES - 1);
          const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'edumind-scan-'));
          try {
            const prefix = path.join(tempDir, 'page');
            command('pdftoppm', ['-f', String(renderStart), '-l', String(renderEnd), '-r', String(dpi), '-gray', '-png', pdfPath, prefix]);
            const imageNames = (await fs.readdir(tempDir)).filter((name) => name.endsWith('.png')).sort((a, b) => {
              const an = Number(a.match(/-(\d+)\.png$/)?.[1] || 0);
              const bn = Number(b.match(/-(\d+)\.png$/)?.[1] || 0);
              return an - bn;
            });
            for (let index = 0; index < imageNames.length; index += workerCount) {
              const batch = imageNames.slice(index, index + workerCount).map((imageName, offset) => ({
                imageName,
                pdfPage: Number(imageName.match(/-(\d+)\.png$/)?.[1]) || renderStart + index + offset,
              })).filter((item) => missingPages.includes(item.pdfPage) && !completed.has(item.pdfPage));
              const recognized = await Promise.all(batch.map((item, workerIndex) => workers[workerIndex % workerCount].recognize(path.join(tempDir, item.imageName), {}, { text: true })));
              for (let itemIndex = 0; itemIndex < batch.length; itemIndex += 1) {
                const { data } = recognized[itemIndex];
                const { imageName, pdfPage } = batch[itemIndex];
                const text = String(data.text || '').replace(/\u0000/g, '').trim();
                const lastNumericLine = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).slice(-4).find((line) => /^\d{1,3}$/.test(line));
                const row = {
                  ...metadata,
                  sourceFile: filename,
                  sourceSha256,
                  pdfPage,
                  printedPage: null,
                  printedPageCandidate: lastNumericLine ? Number(lastNumericLine) : null,
                  width: data.imageSize?.width ?? null,
                  height: data.imageSize?.height ?? null,
                  ocrText: text,
                  ocrConfidence: Number.isFinite(data.confidence) ? Math.round(data.confidence * 100) / 100 : null,
                  ocrEngine: 'tesseract.js-7',
                  ocrLanguages: ['vie', 'eng'],
                  ocrDpi: dpi,
                  ocrPsm: psm,
                  ocrStatus: 'needs_review',
                };
                output.write(`${JSON.stringify(row)}\n`);
                completed.add(pdfPage);
                processed += 1;
                await fs.rm(path.join(tempDir, imageName), { force: true });
              }
            }
            const doneCount = pageNumbers.filter((page) => completed.has(page)).length;
            const lastPage = [...completed].filter((page) => page >= renderStart && page <= renderEnd).sort((a, b) => b - a)[0] ?? renderEnd;
            console.log(`  ${doneCount}/${limit} pages · through PDF page ${lastPage}`);
          } finally {
            await fs.rm(tempDir, { recursive: true, force: true });
          }
          }
        }
      } finally {
        await new Promise((resolve) => { output.end(resolve); });
      }
    }
  } finally {
    await Promise.all(workers.map((worker) => worker.terminate()));
  }
  console.log(`\nRaw page OCR saved under ${outputDir}`);
  console.log('All pages are marked needs_review. Run npm run chunk:ocr to build the RAG JSON inventory.');
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
