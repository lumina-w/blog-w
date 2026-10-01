# Posts como archivos

Además de `/write`, un post puede vivir como Markdown en `content/posts/<slug>.md`.
Es el camino para publicar vía PR (por ejemplo, desde una tarea programada de
Claude) sin entrar al blog.

## Cómo llega a la base

- El PR va a `dev` y, con CI en verde, `automerge-dev.yml` lo mergea. Después
  sigue el flujo normal: `dev -> stg` automático y `stg -> main` a mano.
- Al desplegar `main`, `vercel-build` corre `prisma/import-posts.mjs`. Crea los
  posts nuevos y actualiza los que cambiaron, por slug. Los previews no tocan
  la base.
- El autor es la cuenta de `ADMIN_EMAIL`, con `status: published`. El resultado
  es el mismo que publicar desde el perfil de la admin.
- El archivo es la fuente de verdad: una edición hecha en el blog sobre un post
  importado se sobrescribe en el siguiente deploy de producción. Los likes,
  guardados y comentarios no se tocan.
- Borrar el archivo no borra el post de la base. Para despublicarlo, hazlo
  desde el blog (y borra también el archivo, o se recrea en el siguiente deploy).
- No hay newsletter automática: se envía a mano desde `/admin#newsletter`.

## Frontmatter

```
---
title: "Título del post"
date: 2026-10-05
description: "Resumen de 10 a 300 caracteres."
category: "producto"
tags: [terracore, finanzas]
cover: "/images/posts/<slug>/cover.webp"
featured: false
---
```

| Campo | Requerido | Regla |
|---|---|---|
| `title` | sí | 3 a 160 caracteres |
| `date` | sí | `AAAA-MM-DD` (se publica a las 12:00 de Colombia) o ISO con hora y zona. Es la fecha de publicación: usa la del día en que se crea el PR |
| `description` | sí | 10 a 300 caracteres |
| `category` | sí | `ia`, `producto`, `diseno`, `desarrollo` o `seguridad`. Una sola: la del tema principal |
| `tags` | no | Hasta 8, de máximo 30 caracteres. `[a, b]` o `a, b` |
| `cover` | no | URL `https://` o ruta local `/...`. Sin portada se dibuja el arte geométrico |
| `featured` | no | `true` o `false`. Si falta, una actualización no cambia el destacado |

El slug es el nombre del archivo (`mi-post.md`): minúsculas, números y guiones.
No lo cambies después de publicar, porque crearía otro post.

El cuerpo es Markdown (GFM) y pasa por `rehype-sanitize`, igual que en `/write`.
Los encabezados `##` y `###` arman la tabla de contenidos.

## Imágenes

- Van en `public/images/posts/<slug>/`, en WebP y optimizadas, en el mismo PR
  que el post.
- Se referencian con ruta local: `![Descripción](/images/posts/<slug>/diagrama.webp)`.
- La portada también va ahí, normalmente `cover.webp`.

## Validación

`src/lib/post-file.test.ts` valida en CI cada archivo de `content/posts`
(frontmatter, categoría, fecha, portada) y que cada imagen o video local exista
en `public/`. Un post inválido no pasa el PR, así no rompe el deploy de
producción: si el importador encuentra un archivo inválido, falla el deploy.
