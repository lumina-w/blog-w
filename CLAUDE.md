# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Qué es

Blog oficial de Lúmina W (studio de software en Medellín), en `blog.luminaw.co`.
Sitio estático de Astro, contenido en Markdown, editado por no técnicos vía Decap
CMS. Publica sobre desarrollo de software, SaaS, seguridad y casos de estudio.

## Comandos

| Comando | Acción |
|---|---|
| `npm run dev` | Servidor de desarrollo en `localhost:4321` |
| `npm run build` | Genera el sitio estático en `dist/` |
| `npm run preview` | Vista previa del build local |
| `npx prettier --write .` | Formatea (requiere `prettier-plugin-astro`) |

No hay suite de tests ni linter configurados. `npm run build` es la única
verificación real que existe: falla si el frontmatter de un post no cumple el
esquema de la colección, así que córrelo siempre antes de dar por buena una tarea.
Una tarea se considera terminada cuando `npm run build` pasa sin errores.

Node 20+ (fijado también en `netlify.toml`).

## Git

**Branches:** `<type>/<short-kebab-description>`. Allowed types: `feature`,
`fix`, `chore`, `refactor`, `docs`, `test`, `security`, e.g.
`docs/add-claude-md`. Los commits `[ADDING] --slug` / `[UPDATING]
--slug` que aparecen en el log los genera Decap CMS (`git-gateway`) cuando alguien
publica contenido desde `/admin`; no es un patrón a imitar a mano.

**Commits:** Conventional Commits in English for code changes,
`<type>(<scope>): <imperative summary>`, with a mandatory scope, lowercase after
the colon, no trailing period, under ~72 characters, no em-dash (U+2014).
Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`,
`ci`, `chore`, `revert`. Scopes: `api`, `ui`, `db`, `auth`, `ci`, `deploy`,
`docs`, `config`, `tests`, `security`, `deps`, `core`. El contenido del blog lo
commitea el CMS automáticamente.

**Nunca hagas push directo a `main`.** Netlify hace deploy a producción en cada
push a esa rama (`netlify.toml` + backend `git-gateway` de Decap apuntan a
`main`). Todo cambio de código pasa por PR.

**Claude workflow.** Este repo tiene tres ramas de larga vida: `dev` (integración),
`stg` (staging / pre-producción) y `main` (producción). Claude nunca trabaja
directo sobre ninguna de las tres: siempre desde una rama de tarea, con un
branch y un PR por tarea:

1. `git fetch`, luego crea la rama de tarea desde `dev` actualizado, con nombre
   `<type>/<short-kebab-description>` (types: `feature`, `fix`, `chore`,
   `refactor`, `docs`, `test`, `security`).
2. Commit con Conventional Commits en inglés,
   `<type>(<scope>): <imperative summary>`, siempre con scope. Corre el build
   primero; nunca commitees en rojo.
3. Push solo de la rama de tarea, y abre el PR con base `dev`.
4. Una vez el trabajo en `dev` está validado, promuévelo a `stg` (PR
   `dev` → `stg`) y de ahí a `main` (PR `stg` → `main`). Netlify deploya a
   producción en cada push a `main`, así que ese último PR es el gate final.
5. Nunca push ni merge directo a `dev`, `stg` o `main`, y nunca mergees un PR
   salvo que el usuario lo pida explícitamente. Los commits de contenido que
   genera Decap CMS son los únicos que llegan a `main` sin PR.

## Seguridad

No hay secrets en este repo: la autenticación de Decap CMS (Netlify Identity +
token de `git-gateway`) vive en el dashboard de Netlify, no en el código. No hay
`.env` ni variables sensibles versionadas; que siga así.

## Base de datos

No aplica. Sitio estático sin base de datos; el contenido vive como Markdown en
`src/content/post/`.

## Comandos permitidos sin confirmación

Los de la tabla de arriba (`dev`, `build`, `preview`, `prettier --write`) y
comandos de solo lectura (`git status`, `git log`, `git diff`, `ls`, `find`,
`grep`, `cat`).

## Stack

| Capa | Tecnología |
|---|---|
| Framework | Astro 7 (output estático) |
| Estilos | Tailwind CSS 4, vía plugin de Vite (no vía integración de Astro) |
| Islas | React 19, solo donde hace falta interactividad |
| Contenido | Content collections de Astro con loader `glob` |
| CMS | Decap CMS con backend `git-gateway` y Netlify Identity |
| Deploy | Netlify (`netlify.toml`, publish `dist/`) |

## Arquitectura

El sitio tiene dos páginas reales: `index.astro` lista los posts y `[slug].astro`
los renderiza. Todo lo demás es contenido.

**El esquema de contenido es el contrato.** `src/content.config.ts` define la
colección `post` con Zod: `title`, `date`, `description` (máx. 200), `category`
(enum cerrado), `readTime`, y `cover` y `featured` opcionales. Si cambias este
esquema tienes que cambiar en el mismo commit `public/admin/config.yml`, que es la
versión del mismo contrato que ve el CMS. Desincronizarlos rompe la edición desde
`/admin` sin que el build se queje.

Las categorías son un enum en los dos sitios. Añadir una implica tocar ambos.

**Orden de los posts:** `index.astro` ordena primero los `featured` y luego por
fecha descendente. No es el orden natural de `getCollection`.

**Layouts.** `Layout.astro` es el envoltorio base y concentra todo el SEO: title
canónico, Open Graph, keywords y JSON-LD de Organization. Recibe los metadatos por
props, así que una página nueva sin pasarlos hereda los genéricos.
`PostLayout.astro` lo envuelve para los artículos.

**Alias `@/`** apunta a `src/` (`tsconfig.json`). Úsalo en imports en vez de rutas
relativas, que es lo que hace el resto del código.

**Tema.** Los tokens de diseño (colores, tipografías, radios, espaciado) viven en
el bloque `@theme` de `src/styles/global.css`, que es como Tailwind 4 define el
tema. No hay `tailwind.config` con la paleta: si necesitas un color o una fuente,
mira o añade ahí. Tipografías: Cabinet Grotesk para títulos, Switzer para cuerpo.

## Contenido

Los artículos son Markdown en `src/content/post/`. El nombre del archivo es el
slug de la URL.

```yaml
---
title: 'Título del artículo'
date: 2026-04-12
description: 'Descripción breve para SEO (máx. 160 caracteres recomendado)'
category: 'Desarrollo de software'
cover: /images/banner.png
readTime: '5 min'
featured: false
---
```

Categorías válidas: `Bienvenida`, `Desarrollo de software`, `SaaS y producto`,
`Seguridad`, `Casos de estudio`.

Las imágenes que sube el CMS van a `public/images/blog/`. Las que se referencian a
mano suelen estar en `public/images/`.

## Restricciones

- No cambies el esquema de `content.config.ts` sin actualizar
  `public/admin/config.yml` en el mismo commit.
- No metas la paleta ni las fuentes en `tailwind.config.mjs`: el tema vive en
  `@theme` dentro de `global.css`.
- No conviertas componentes `.astro` a React sin necesidad real de interactividad.
  React aquí son islas puntuales, no el modo por defecto.
- El copy del sitio va en español.
- No hagas push ni merge directo a `main` (ver sección Git): dispara deploy a
  producción.
- No corras comandos destructivos (`rm -rf`, `git reset --hard`, `git push
  --force`) sin confirmación explícita.
