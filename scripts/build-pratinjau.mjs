#!/usr/bin/env node
// Membuat lembar pratinjau SVG di docs/pratinjau/ langsung dari kode maskot dan kendaraan (design-system/assets/maskot/*.mjs),
// supaya pratinjau selalu sama dengan aset asli dan ikut berubah bila maskot diubah.
//   lembar-maskot.svg : 5 hewan × 3 baris (9 pakaian + 1 tanpa pakaian, lalu 5 ekspresi)
//   kendaraan.svg     : 10 kendaraan, penumpang hewan bergiliran
// Pakai: node scripts/build-pratinjau.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { MidadMascot, renderMascot } from '../design-system/assets/maskot/mascot.mjs';
import { MidadVehicles, rideVehicle } from '../design-system/assets/maskot/vehicles.mjs';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'pratinjau');
const animals = Object.keys(MidadMascot.ANIMALS);
const skins = Object.keys(MidadMascot.SKINS).filter(s => s !== 'none');
const emotes = Object.keys(MidadMascot.EMOTES);
const vehicles = Object.keys(MidadVehicles.V);

// Svg anak ditanam sebagai <svg> bersarang; atribut x/y/width/height menempatkannya di sel.
const place = (svg, x, y, w, h) => svg.replace(/^<svg /, `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
const sheet = (w, h, bg, body, label) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}">\n<rect width="${w}" height="${h}" fill="${bg}"/>\n${body.join('\n')}\n</svg>\n`;

// Lembar maskot: baris 1–2 memakai 9 pakaian berurutan (sel terakhir tanpa pakaian), baris 3 lima ekspresi.
{
  const cw = 210, ch = 213, gap = 6, size = 190, cells = [];
  const rows = [
    animals.map((animal, i) => ({ animal, skin: skins[i] ?? 'none' })),
    animals.map((animal, i) => ({ animal, skin: skins[animals.length + i] ?? 'none' })),
    animals.map((animal, i) => ({ animal, emote: emotes[i] })),
  ];
  rows.forEach((row, r) => row.forEach((cfg, c) => {
    const x = c * cw, y = r * ch;
    cells.push(`<rect x="${x + gap / 2}" y="${y + gap / 2}" width="${cw - gap}" height="${ch - gap}" rx="14" fill="#ffffff"/>`);
    cells.push(place(renderMascot(cfg), x + (cw - size) / 2, y + (ch - size) / 2, size, size));
  }));
  writeFileSync(join(out, 'lembar-maskot.svg'), sheet(cw * 5, ch * 3, '#faf5ea', cells, 'Lembar maskot Midad'));
}

// Lembar kendaraan: 3 kolom, penumpang bergiliran hudhud → cat → camel → turtle → oryx.
{
  const cols = 3, cw = 333, ch = 225, gap = 6, cells = [];
  vehicles.forEach((id, i) => {
    const x = (i % cols) * cw, y = Math.floor(i / cols) * ch, w = cw - gap, h = ch - gap;
    const land = !MidadVehicles.V[id].sea;
    cells.push(`<rect x="${x + gap / 2}" y="${y + gap / 2}" width="${w}" height="${h}" rx="10" fill="${land ? '#fbeed2' : '#d8f0ea'}"/>`);
    const vw = w - 8, vh = vw * 320 / 512;
    cells.push(place(rideVehicle(id, { animal: animals[i % animals.length] }), x + (cw - vw) / 2, y + gap / 2 + h - vh, vw, vh));
  });
  const rows = Math.ceil(vehicles.length / cols);
  writeFileSync(join(out, 'kendaraan.svg'), sheet(cw * cols, ch * rows, '#faf5ea', cells, 'Lembar kendaraan Midad'));
}

console.log(`docs/pratinjau: lembar-maskot.svg (${animals.length} hewan) dan kendaraan.svg (${vehicles.length} kendaraan).`);
