import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';
import heicConvert from 'heic-convert';

const MEDIA_DIR = path.resolve('public/media');
const POSTERS_DIR = path.join(MEDIA_DIR, 'posters');
const IMAGE_DIRS = ['hero', 'barry-harris', 'galeria'];
const VIDEO_DIRS = ['testimonios', 'clases-vivo', 'alumnos-accion'];

await fs.mkdir(POSTERS_DIR, { recursive: true });

for (const dir of IMAGE_DIRS) {
  const fullDir = path.join(MEDIA_DIR, dir);
  const files = await fs.readdir(fullDir);

  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    if (!['.jpg', '.jpeg', '.png', '.heic'].includes(ext)) continue;

    const inputPath = path.join(fullDir, file);
    const baseName = path.basename(file, path.extname(file));
    const outputPath = path.join(fullDir, `${baseName}.webp`);

    let inputBuffer = await fs.readFile(inputPath);
    if (ext === '.heic') {
      inputBuffer = Buffer.from(
        await heicConvert({ buffer: inputBuffer, format: 'JPEG', quality: 0.92 })
      );
    }

    const image = sharp(inputBuffer).rotate();
    const meta = await image.metadata();
    const isLandscape = (meta.width ?? 0) >= (meta.height ?? 0);
    const maxWidth = isLandscape ? 1600 : 1000;

    await image
      .resize({ width: maxWidth, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(outputPath);

    await fs.unlink(inputPath);
    console.log(`[OK] Imagen optimizada: ${dir}/${baseName}.webp`);
  }
}

let hasFfmpeg = true;
try {
  execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
} catch {
  hasFfmpeg = false;
  console.warn('[AVISO] ffmpeg no detectado. Instalalo con: winget install Gyan.FFmpeg');
}

if (hasFfmpeg) {
  for (const dir of VIDEO_DIRS) {
    const fullDir = path.join(MEDIA_DIR, dir);
    const files = await fs.readdir(fullDir);

    for (const file of files) {
      if (path.extname(file).toLowerCase() !== '.mp4') continue;
      const inputPath = path.join(fullDir, file);
      const baseName = path.basename(file, '.mp4');
      const posterPath = path.join(POSTERS_DIR, `${baseName}.webp`);

      execFileSync('ffmpeg', [
        '-y',
        '-ss', '00:00:00.5',
        '-i', inputPath,
        '-vframes', '1',
        '-vf', 'scale=720:-1',
        '-c:v', 'libwebp',
        '-quality', '80',
        posterPath,
      ], { stdio: 'ignore' });

      console.log(`[OK] Poster generado: posters/${baseName}.webp`);
    }
  }
}

console.log('\nListo: toda la media quedo optimizada.');
