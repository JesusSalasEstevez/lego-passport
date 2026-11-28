---
name: round-brick-stamp
description: Redibuja en vector limpio un sello redondo de ladrillo con rótulo del pasaporte LEGO (círculo + ladrillo de 3 tetones con el nombre dentro + subtítulo debajo, como Amsterdam, Hamburg, København, Tivoli o Leicester Square) con la geometría estándar, y lo registra en el catálogo con el tamaño común. Úsala cuando haya que limpiar, rehacer o añadir un sello de este tipo. No sirve para otros sellos (minifiguras, ilustraciones, triángulos, sellos postales, círculos sin ladrillo).
---

# Sello redondo de ladrillo con rótulo

Estándar para **un solo tipo de sello**: círculo, ladrillo LEGO de 3 tetones con el
nombre del lugar dentro y un subtítulo (país) debajo. Todos los sellos de este tipo
deben salir **idénticos en geometría, grosor, tipografía y tamaño**; solo cambian los
textos y la tinta. El de Amsterdam (`src/components/stamps/art/amsterdam-brick.svg`)
es la referencia.

## Cuándo usarla y cuándo no

- Sí: sellos con la estructura círculo + ladrillo + texto dentro + texto debajo.
  Hoy son `amsterdam-brick`, `hamburg-brick`, `kobenhavn-brick`, `tivoli-brick` y
  `leicester-brick`.
- No: cualquier otro sello. Aunque sea redondo, si no tiene el ladrillo con rótulo
  (p. ej. `brick-2025`, `heart-brick`, `swoosh-brick`, minifiguras), no le apliques
  este estándar ni el tamaño `brickLabel`.
- Si el sello tiene algo que el estándar no contempla (un dibujo extra, tres líneas
  de texto, texto curvado), **pregunta antes** en lugar de forzarlo o de cambiar la
  geometría para ese sello.

## Proceso

1. **Leer el sello en la foto de referencia** (`stamps/*.png`). Apunta exactamente:
   - Título dentro del ladrillo, en mayúsculas. Si son dos líneas (TIVOLI / GARDENS),
     sepáralas con `|`.
   - Subtítulo bajo el ladrillo (normalmente el país).
   - Color de la tinta (`black`, `red`, `blue`… de `src/components/stamps/inks.ts`).
   Respeta la grafía original, incluidos caracteres como `Ø` (KØBENHAVN). No traduzcas.
   Ignora la inclinación con la que se estampó: el estándar va recto (el giro natural
   lo añade `layoutStamps`).

2. **Validar el texto sin escribir nada:**
   ```bash
   node .claude/skills/round-brick-stamp/scripts/generate.mjs --id <id> --title "<TÍTULO>" --subtitle "<SUBTÍTULO>" --check
   ```
   - Falla si la fuente (Montserrat ExtraBold, solo alfabeto latino) no tiene algún
     carácter: avisa al usuario, no lo sustituyas por otro sin preguntar.
   - Si avisa de que el título se ha reducido mucho, pártelo en dos líneas con `|`
     por el sitio natural (entre palabras).

3. **Generar el SVG** (sobrescribe `src/components/stamps/art/<id>.svg`):
   ```bash
   node .claude/skills/round-brick-stamp/scripts/generate.mjs --id <id> --title "<TÍTULO>" --subtitle "<SUBTÍTULO>"
   ```
   Si el sello ya existía, guarda antes una copia del SVG anterior en el scratchpad
   para poder volver atrás.

4. **Registrar el tamaño estándar en `src/components/stamps/catalog.ts`.** La entrada
   del sello debe usar `brickLabel` con el valor que imprime el script (0.99 para los
   generados) y `aspect: 1`:
   ```ts
   { id: 'hamburg-brick', label: 'Hamburg, Germany', ...brickLabel(0.99), aspect: 1, page: 3 },
   ```
   `brickLabel(circle)` calcula el tamaño para que el círculo mida
   `BRICK_LABEL_DIAMETER` (0.3 del ancho de la página) en todos los sellos de esta
   familia. `circle` es la parte del ancho del dibujo que ocupa el círculo: 0.99 en
   los generados por el script; en los que siguen calcados de la foto es el valor
   medido que ya figura en el catálogo. Mantén `ink`, `label` y `page` como estaban.
   No pongas un `size` a mano a un sello de este tipo.

5. **Comprobar:**
   - `pnpm run build` y `pnpm run lint` sin errores.
   - Que el SVG no contiene `NaN` (`grep -c NaN <archivo>` debe dar 0).
   - Verlo en el libro (`pnpm dev`): que se lea bien, que tenga la tinta correcta y que
     su círculo mida lo mismo que el de los demás sellos de la familia.

## Por qué está hecho así

- **Texto convertido en trazos.** Los sellos se pintan usando el SVG como máscara CSS
  (`Stamp.tsx`), y en ese contexto no se cargan tipografías: un `<text>` saldría con
  la fuente del sistema o vacío.
- **Un solo color (negro) en el SVG.** La forma hace de máscara y el color lo pone la
  tinta del catálogo, así el mismo SVG sirve con cualquier tinta.
- **Geometría fija en el script** (anillo, ladrillo, tetones, cuerpos de letra,
  espaciado). Si hay que cambiarla, se cambia en el script para todos y se regeneran
  los sellos existentes del tipo; nunca para uno solo.
- **opentype.js 2.0 tiene dos fallos** que el script ya evita: medir un glifo
  dibujándolo corrompe su siguiente trazado (se mide con una segunda instancia de la
  fuente) y `toPathData()` puede escribir `NaN` (el trazado se escribe a mano). Si
  tocas el script, conserva ambas cosas.
