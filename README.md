<div align="center">

# 🧱 Pasaporte LEGO

**Un pasaporte LEGO interactivo en el navegador: ábrelo, pasa sus páginas tirando de la esquina y recorre los sellos de las LEGO Stores visitadas.**

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-3-88CE02?logo=greensock&logoColor=white)
![Estado](https://img.shields.io/badge/estado-en%20progreso-orange)

<img src="docs/cerrado.png" alt="Pasaporte cerrado sobre una mesa de madera" width="32%">
<img src="docs/pasando-pagina.png" alt="Página doblándose al pasarla" width="32%">
<img src="docs/abierto.png" alt="Pasaporte abierto con sellos" width="32%">

</div>

---

## ✨ Qué hace

- **Portada fiel al pasaporte real**, dibujada en SVG con estampado dorado y textura de piel.
- **Se abre con un clic** y pasa las primeras hojas solo, con un pequeño desfase entre ellas.
- **Pliegue de página realista**: cada hoja se dobla como si tiraras de su esquina inferior y deja ver su reverso y la página de debajo.
- **36 sellos** de LEGO Stores repartidos por las páginas, con su color de tinta y un ligero giro, como puestos a mano.
- **Controles** con botones, con clic en cada mitad del libro o con el teclado (`←` `→` para pasar página y `Esc` para cerrar).
- **Accesible**: botones con etiqueta, texto alternativo en cada sello y respeto a `prefers-reduced-motion`.

## 🚧 En progreso: mejorar los sellos

Los sellos se obtuvieron **fotografiando un pasaporte real**. Ahora se están pasando, uno a uno, de “calcado de foto” a **vector limpio**, para que parezcan estampados en digital y no escaneados.

| Estado | Sellos |
| --- | --- |
| ✅ Redibujados en vector | Amsterdam · Hamburg · København · Tivoli Gardens · Leicester Square (ladrillo) · 2025 |
| ✅ Rehechos desde fotos en alta resolución | Leicester Square (minifigura) · No Limits |
| 🔄 Calcados de foto, pendientes de mejorar | Los 28 restantes |

## 🛠️ Stack

| | |
| --- | --- |
| **UI** | React 19 + TypeScript |
| **Build** | Vite 8 (Rolldown) con `@vitejs/plugin-react` |
| **Estilos** | Tailwind CSS v4 mediante `@tailwindcss/vite` (sin `tailwind.config.js`; el tema se define con `@theme` en `index.css`) |
| **Animación** | GSAP para el paso de hojas |
| **Iconos** | lucide-react |
| **Calidad** | ESLint 10 + typescript-eslint, `tsc -b` en el build |
| **Sellos** | opentype.js + Montserrat para convertir el texto de los sellos en trazos |

## 🚀 Puesta en marcha

Requiere Node 22 o superior (se ha desarrollado con Node 24) y pnpm.

```bash
pnpm install
pnpm dev        # servidor de desarrollo
pnpm build      # comprobación de tipos y build de producción en dist/
pnpm preview    # sirve el build
pnpm lint
```

## 🧩 Cómo está construido

```
src/
├── App.tsx
├── index.css                       Tailwind, tema (color passport) y estilos del sello y la madera
└── components/
    ├── background/WoodBackground   mesa de madera hecha solo con degradados CSS
    ├── cover/                      portada: PassportCover, LegoLogo, GlobeEmblem, ChipSymbol
    ├── page/BlankPage              papel con sombra hacia el lomo
    ├── book/
    │   ├── Book                    monta tapas, hojas, zonas de clic y controles
    │   ├── Leaf                    hoja de dos caras (anverso y reverso)
    │   ├── pageCurl.ts             geometría del pliegue (sin DOM, función pura)
    │   ├── renderCurl.ts           aplica el pliegue a los elementos de la hoja
    │   ├── useLeafAnimation.ts     anima con GSAP el progreso de cada hoja
    │   ├── useBook.ts              estado (cerrado, abierto, página actual) y teclado
    │   └── BookControls            botones anterior / cerrar / siguiente
    └── stamps/
        ├── art/*.svg               un dibujo por sello, de un solo color
        ├── catalog.ts              datos de cada sello: tinta, tamaño y página
        ├── layoutStamps.ts         reparte los sellos entre las páginas
        ├── Stamp.tsx               el sello reutilizable
        └── StampedPage.tsx         una página con sus sellos
```

### 📖 El pliegue de página

No es un giro 3D. Es un **pliegue geométrico en 2D**, la misma idea que usan librerías como turn.js:

1. La esquina inferior libre de la hoja recorre un arco hasta el lado opuesto.
2. En cada fotograma, la **línea de pliegue** es la mediatriz entre la posición original de la esquina y la actual.
3. La parte de la hoja que queda a un lado sigue plana (con `clip-path`). La del otro lado se **refleja** sobre el pliegue con una `matrix()` de CSS y muestra el reverso.
4. Unos degradados junto al pliegue y una sombra proyectada dan la sensación de curvatura.

Hacia atrás se usa el mismo pliegue reflejado respecto al lomo, así que se tira de la esquina inferior izquierda. La parte doblada de cada hoja siempre se apila encima, y la hoja que empezó a moverse la última queda arriba del todo. Las hojas tapadas en cada pila no se pintan, para que la animación siga fluida con tantos sellos.

### 🔖 Los sellos

- **Un sello = un SVG de un solo color.** `Stamp.tsx` lo usa como `mask-image` y lo rellena con la tinta del catálogo (`inks.ts`). Así el mismo dibujo vale para cualquier color.
- **Maquetación automática.** `layoutStamps.ts` coloca los sellos en filas, reparte el espacio sobrante y les da un giro estable. Si los sellos de una página no caben, la página se encoge hasta un 80 % y lo que siga sin caber pasa a la siguiente.
- **Añadir un sello es soltar un SVG** en `src/components/stamps/art/`: aparece solo en la primera página con hueco. Para darle nombre, tinta, tamaño o página, se añade una línea en `catalog.ts`:

  ```ts
  { id: 'paris-brick', label: 'Paris, France', ink: 'blue', size: 0.3, page: 10 },
  ```

- **De la foto al vector.** Los sellos parten de fotos de un pasaporte real. Los que ya están mejorados se han redibujado en vector, con el texto convertido en trazos.

### 🤖 Skill de Claude Code: `round-brick-stamp`

La familia de sellos **redondos de ladrillo con rótulo** (círculo, ladrillo de 3 tetones con el nombre dentro y el país debajo) tiene un estándar fijo. Su generador está en [`.claude/skills/round-brick-stamp`](.claude/skills/round-brick-stamp/SKILL.md):

```bash
pnpm stamp:brick --id hamburg-brick --title HAMBURG --subtitle GERMANY
```

Todos los sellos de la familia salen idénticos en geometría, tipografía y tamaño. Solo cambian el texto y la tinta.

## 🌐 Publicación

Cada push a `main` comprueba el proyecto (`lint` y `build`) y lo publica en **GitHub Pages** con el workflow [`deploy.yml`](.github/workflows/deploy.yml). Solo hay que activarlo una vez, en **Settings → Pages → Source: GitHub Actions**.

Vite está configurado con `base: './'`, así que el build funciona en `https://<usuario>.github.io/<repositorio>/` sea cual sea el nombre del repositorio.

## 📄 Licencia

El código se publica bajo la [**Unlicense**](LICENSE): es de dominio público y puedes usarlo, copiarlo, modificarlo y distribuirlo con cualquier fin, sin necesidad de citar la autoría.

## ⚖️ Aviso

Proyecto de fans sin ánimo de lucro, **no afiliado ni respaldado por el Grupo LEGO**. LEGO, el logotipo de LEGO y la minifigura son marcas registradas del Grupo LEGO. Los sellos reproducen los que se estampan en las LEGO Stores, y las marcas y personajes que aparecen en ellos pertenecen a sus respectivos propietarios. La licencia anterior cubre el código, no esas marcas ni personajes.
