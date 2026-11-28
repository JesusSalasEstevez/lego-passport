#!/usr/bin/env node
/**
 * Genera un sello redondo de ladrillo con rótulo (estándar del pasaporte):
 * anillo, ladrillo LEGO de 3 tetones con el nombre dentro y un subtítulo debajo.
 *
 * Uso (desde la raíz del proyecto):
 *   node .claude/skills/round-brick-stamp/scripts/generate.mjs \
 *     --id hamburg-brick --title HAMBURG --subtitle GERMANY [--out ruta.svg] [--check]
 *
 *   --title    Texto dentro del ladrillo. Para dos líneas, sepáralas con "|": "TIVOLI|GARDENS".
 *   --subtitle Texto bajo el ladrillo (opcional).
 *   --out      Destino. Por defecto src/components/stamps/art/<id>.svg
 *   --check    No escribe nada: solo valida el texto y muestra el tamaño de la letra.
 *
 * La geometría es fija a propósito: todos los sellos de este tipo deben salir iguales.
 * No la cambies para un sello concreto; si hay que cambiarla, cámbiala para todos y
 * regenera los existentes.
 */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { parseArgs } from 'node:util'
import opentype from 'opentype.js'

const require = createRequire(path.join(process.cwd(), 'package.json'))
const FONT_FILE = require.resolve('@fontsource/montserrat/files/montserrat-latin-800-normal.woff')

// ── Geometría estándar (viewBox 200 × 200) ─────────────────────────────────────
const C = 100
const RING = { r: 97, stroke: 4 } // borde exterior a 99 → el círculo ocupa 0.99 del ancho
const LINE = 4.4 // grosor del ladrillo y los tetones
const BODY = { x: 21, y: 76, w: 158, h: 50, rx: 2.5 }
const STUD = { w: 28, h: 10, r: 3.5, centers: [C - 50, C, C + 50] }
const TRACK = 0.12 // espaciado entre letras, en em
const TITLE = {
  one: { cap: 13, maxWidth: 128 }, // una línea, centrada en el ladrillo
  two: { cap: 11, maxWidth: 128, gap: 6 }, // dos líneas, separadas `gap`
}
const SUBTITLE = { cap: 10, maxWidth: 120, baseline: 151 }
/** Parte del ancho del dibujo que ocupa el círculo: es el valor para brickLabel() en catalog.ts. */
export const CIRCLE = (2 * (RING.r + RING.stroke / 2)) / 200

const n = (v) => Math.round(v * 100) / 100
const font = opentype.parse(fs.readFileSync(FONT_FILE).buffer)
// Segunda instancia solo para medir: en opentype.js 2.0, pedir el trazado de un glifo para medirlo
// corrompe su siguiente trazado a otro tamaño (caché interna). Así medir y dibujar no comparten glifos.
const metricsFont = opentype.parse(fs.readFileSync(FONT_FILE).buffer)
const em = font.unitsPerEm
const capRatio = font.tables.os2.sCapHeight / em

/** Glifos del texto; falla si la fuente no tiene alguno (saldría como un recuadro vacío). */
function glyphsOf(str) {
  const glyphs = font.stringToGlyphs(str)
  const missing = [...str].filter((_, i) => glyphs[i]?.index === 0 && str[i] !== ' ')
  if (missing.length) throw new Error(`La fuente no tiene: ${missing.join(' ')} (en "${str}")`)
  return glyphs
}

/** Tamaño de letra: mayúsculas de altura `cap`, reducido si con el espaciado no cabe en `maxWidth`. */
function fit(str, { cap, maxWidth }) {
  const glyphs = glyphsOf(str)
  // Márgenes reales del primer y último glifo, medidos en la instancia aparte (ver metricsFont)
  const measured = metricsFont.stringToGlyphs(str)
  const box = (g) => g.getPath(0, 0, em).getBoundingBox()
  const first = { leftSideBearing: box(measured[0]).x1 }
  const last = measured.at(-1)
  const unit =
    (glyphs.reduce((sum, g) => sum + g.advanceWidth, 0) - first.leftSideBearing - (last.advanceWidth - box(last).x2)) / em +
    TRACK * (glyphs.length - 1)
  return { glyphs, first, unit, size: Math.min(cap / capRatio, maxWidth / unit) }
}

/** Datos SVG de un trazado de opentype. Se escriben aquí porque toPathData() de opentype.js 2.0
 *  devuelve "NaN" en algunas coordenadas según el tamaño y la posición. */
function pathData(p) {
  return p.commands
    .map((c) => {
      if (c.type === 'Z') return 'Z'
      if (c.type === 'C') return `C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`
      if (c.type === 'Q') return `Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`
      return `${c.type}${n(c.x)} ${n(c.y)}`
    })
    .join('')
}

/** Texto en trazos centrado en `cx` sobre la línea base `baseline`, con un tamaño dado. */
function textPath({ glyphs, first, unit }, size, cx, baseline) {
  let x = cx - (unit * size) / 2 - (first.leftSideBearing * size) / em
  let d = ''
  for (const g of glyphs) {
    d += pathData(g.getPath(x, baseline, size))
    x += (g.advanceWidth * size) / em + TRACK * size
  }
  return d
}

export function brickLabelSvg({ title, subtitle }) {
  const lines = title.split('|').map((s) => s.trim().toUpperCase()).filter(Boolean)
  if (lines.length < 1 || lines.length > 2) throw new Error('--title debe tener una o dos líneas ("A|B")')

  // Las líneas del título comparten tamaño (el de la más larga) para que se vean iguales
  const spec = lines.length === 1 ? TITLE.one : TITLE.two
  const fitted = lines.map((line) => fit(line, spec))
  const size = Math.min(...fitted.map((f) => f.size))
  const cap = size * capRatio
  const centerY = BODY.y + BODY.h / 2
  const baselines =
    lines.length === 1
      ? [centerY + cap / 2]
      : [centerY - TITLE.two.gap / 2, centerY + TITLE.two.gap / 2 + cap]

  const studs = STUD.centers
    .map((sx) => {
      const x0 = sx - STUD.w / 2, x1 = sx + STUD.w / 2, y0 = BODY.y - STUD.h
      return `M${n(x0)} ${BODY.y}V${n(y0 + STUD.r)}Q${n(x0)} ${n(y0)} ${n(x0 + STUD.r)} ${n(y0)}H${n(x1 - STUD.r)}Q${n(x1)} ${n(y0)} ${n(x1)} ${n(y0 + STUD.r)}V${BODY.y}`
    })
    .join('')

  const parts = [
    `<circle cx="${C}" cy="${C}" r="${RING.r}" fill="none" stroke="#000" stroke-width="${RING.stroke}"/>`,
    `<g fill="none" stroke="#000" stroke-width="${LINE}" stroke-linejoin="round">`,
    `<rect x="${BODY.x}" y="${BODY.y}" width="${BODY.w}" height="${BODY.h}" rx="${BODY.rx}"/>`,
    `<path d="${studs}"/>`,
    `</g>`,
    ...fitted.map((f, i) => `<path d="${textPath(f, size, C, baselines[i])}"/>`),
  ]
  const info = { titleCap: n(cap), subtitleCap: null }
  if (subtitle) {
    const f = fit(subtitle.trim().toUpperCase(), SUBTITLE)
    parts.push(`<path d="${textPath(f, f.size, C, SUBTITLE.baseline)}"/>`)
    info.subtitleCap = n(f.size * capRatio)
  }
  const broken = parts.findIndex((part) => part.includes('NaN'))
  if (broken >= 0) throw new Error(`Error interno: trazado con NaN en el elemento ${broken} (${parts[broken].slice(0, 80)}…)`)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">\n${parts.join('\n')}\n</svg>\n`
  return { svg, info }
}

// ── CLI ────────────────────────────────────────────────────────────────────────
if (import.meta.url === `file://${process.argv[1]}`) {
  const { values } = parseArgs({
    options: {
      id: { type: 'string' },
      title: { type: 'string' },
      subtitle: { type: 'string' },
      out: { type: 'string' },
      check: { type: 'boolean', default: false },
    },
  })
  if (!values.id || !values.title) {
    console.error('Faltan --id y --title. Ejemplo: --id hamburg-brick --title HAMBURG --subtitle GERMANY')
    process.exit(1)
  }
  try {
    const { svg, info } = brickLabelSvg(values)
    // Avisos: si el texto tuvo que encogerse mucho, conviene partir el título en dos líneas
    const titleTarget = values.title.includes('|') ? TITLE.two.cap : TITLE.one.cap
    if (info.titleCap < titleTarget * 0.75) console.warn(`Aviso: el título se ha reducido a ${info.titleCap} de altura; valora partirlo en dos líneas con "|".`)
    if (info.subtitleCap && info.subtitleCap < SUBTITLE.cap * 0.75) console.warn(`Aviso: el subtítulo se ha reducido a ${info.subtitleCap} de altura.`)
    const out = values.out ?? path.join('src/components/stamps/art', `${values.id}.svg`)
    if (!values.check) fs.writeFileSync(out, svg)
    console.log(`${values.check ? 'OK (sin escribir)' : `Escrito ${out}`} · título ${info.titleCap} · subtítulo ${info.subtitleCap ?? '-'} · ${Math.round(svg.length / 1024)} KB`)
    console.log(`Catálogo: ...brickLabel(${CIRCLE}), aspect: 1`)
  } catch (error) {
    console.error(error.message)
    process.exit(1)
  }
}
