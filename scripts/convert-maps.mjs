// 将 GeoTIFF 转成 PNG + 投影坐标 JSON
// 用法: node scripts/convert-maps.mjs

import { fromFile } from 'geotiff';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import proj4 from 'proj4';
import { PNG } from 'pngjs';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MAPS_DIR = join(__dirname, '..', 'data');
const OUT_DIR = join(__dirname, '..', 'public', 'maps', 'png');
const CONFIG_PATH = join(__dirname, '..', 'public', 'maps', 'layers.json');

const DST_PROJ = '+proj=longlat +datum=WGS84 +no_defs';

// 根据 EPSG 码获取源投影字符串
function getSrcProj(epsgCode) {
  if (epsgCode === 3857) {
    // Web Mercator
    return '+proj=merc +a=6378137 +b=6378137 +lat_ts=0 +lon_0=0 +x_0=0 +y_0=0 +k=1 +units=m +no_defs';
  }
  if (epsgCode === 4527) {
    // CGCS2000 / 3-degree Gauss-Kruger zone 39 (CM 117E)
    return '+proj=tmerc +lat_0=0 +lon_0=117 +k=1 +x_0=39500000 +y_0=0 +ellps=GRS80 +units=m +no_defs';
  }
  return null;
}

function projectBounds(bbox, srcProj) {
  const [xMin, yMin, xMax, yMax] = bbox;
  const nw = proj4(srcProj, DST_PROJ, [xMin, yMax]);
  const ne = proj4(srcProj, DST_PROJ, [xMax, yMax]);
  const se = proj4(srcProj, DST_PROJ, [xMax, yMin]);
  const sw = proj4(srcProj, DST_PROJ, [xMin, yMin]);
  return [nw, ne, se, sw];
}

if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });

const tifFiles = [
  '1896.tif', '1899.tif', '1905.tif', '1906.tif', '1906(2).tif',
  '1907.tif', '1909.tif', '1913.tif', '1921.tif', '1927.tif',
  '1931.tif', "1931'.tif",
];

const layers = [];

for (const filename of tifFiles) {
  const tifPath = join(MAPS_DIR, filename);
  if (!existsSync(tifPath)) {
    console.log(`跳过 ${filename} (不存在)`);
    continue;
  }

  const pngName = filename.replace(/\.tif$/i, '.png').replace(/['()]/g, '_');
  const pngPath = join(OUT_DIR, pngName);

  let coords;
  try {
    const tiff = await fromFile(tifPath);
    const image = await tiff.getImage();
    const keys = image.getGeoKeys();
    const epsg = keys.ProjectedCSTypeGeoKey || 4527; // 默认 EPSG:4527
    const srcProj = getSrcProj(epsg);
    if (!srcProj) {
      console.error(`  不支持的投影: EPSG:${epsg}, 跳过 ${filename}`);
      continue;
    }
    const bbox = image.getBoundingBox();
    coords = projectBounds(bbox, srcProj);
    console.log(`  EPSG:${epsg} coords=(${coords[0][0].toFixed(4)},${coords[0][1].toFixed(4)})`);
  } catch (err) {
    console.error(`读取坐标失败: ${filename}`, err.message);
    continue;
  }

  // 强制重转（修复灰度/16-bit 问题）
  console.log(`转换 ${filename}...`);
  try {
    const tiff = await fromFile(tifPath);
    const image = await tiff.getImage();

    const imgW = image.getWidth();
    const imgH = image.getHeight();
    const samples = image.getSamplesPerPixel();
    const bits = Array.isArray(image.getBitsPerSample())
      ? image.getBitsPerSample()[0]
      : image.getBitsPerSample();

    const maxDim = 2048;
    const scale = Math.min(1, maxDim / Math.max(imgW, imgH));
    const readW = Math.round(imgW * scale);
    const readH = Math.round(imgH * scale);

    console.log(`  ${imgW}x${imgH} → ${readW}x${readH}, samples=${samples}, bits=${bits}`);

    const data = await image.readRasters({
      width: readW,
      height: readH,
      interleave: true,
    });

    const raw = new Uint8Array(readW * readH * 4);

    function to8bit(v) {
      return v > 255 ? v >> 8 : v;
    }

    for (let i = 0; i < readW * readH; i++) {
      if (samples >= 3) {
        const stride = samples;
        raw[i * 4] = to8bit(data[i * stride]);
        raw[i * 4 + 1] = to8bit(data[i * stride + 1]);
        raw[i * 4 + 2] = to8bit(data[i * stride + 2]);
        raw[i * 4 + 3] = samples >= 4 ? to8bit(data[i * stride + 3]) : 255;
      } else {
        const v = to8bit(data[i]);
        raw[i * 4] = v;
        raw[i * 4 + 1] = v;
        raw[i * 4 + 2] = v;
        raw[i * 4 + 3] = 255;
      }
    }

    const buf = await sharp(Buffer.from(raw), {
      raw: { width: readW, height: readH, channels: 4 },
    })
      .png({ compressionLevel: 9, palette: true, colors: 256 })
      .toBuffer();
    writeFileSync(pngPath, buf);
    console.log(`  → ${pngName} (${(buf.length / 1024).toFixed(0)} KB)`);
  } catch (err) {
    console.error(`  失败: ${filename}`, err.message);
    continue;
  }

  layers.push({
    id: filename.replace(/\.tif$/i, ''),
    png: `/maps/png/${pngName}`,
    coordinates: coords,
  });
}

writeFileSync(CONFIG_PATH, JSON.stringify(layers, null, 2));
console.log(`\n完成！${layers.length} 层已写入 layers.json`);
