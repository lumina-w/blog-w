# Versiones y releases

> Última actualización: 2026-10-01

Cómo se numeran y se publican las versiones del blog. Hoy no hay ninguna
publicada: `package.json` está en `0.1.0` (no es una versión oficial) y el
repositorio no tiene tags ni releases. Elegir la primera versión es decisión de
la dueña.

## Tag y release

- **Tag:** una etiqueta de Git (`v1.0.0`) que marca un commit exacto. Es lo que
  fija la versión.
- **Release:** una página de GitHub construida sobre un tag, con las notas de
  cambios. Un release siempre apunta a un tag; un tag puede existir sin release.

## Versionado semántico

Se usa `MAJOR.MINOR.PATCH` (por ejemplo `1.4.2`), con el prefijo `v` en el tag
(`v1.4.2`). El incremento sale del tipo de commit convencional que entró desde la
versión anterior ([`CLAUDE.md`](../CLAUDE.md#git) define los tipos):

| Cambio | Incrementa | Ejemplo |
|---|---|---|
| `fix`, `perf` | PATCH | `fix(auth): ...` |
| `feat` | MINOR | `feat(ui): ...` |
| Cambio incompatible (`!` tras el tipo, p. ej. `feat(api)!:`, o un `BREAKING CHANGE:` en el cuerpo) | MAJOR | Quitar una ruta de `/api` o cambiar su respuesta |
| `docs`, `style`, `refactor`, `test`, `build`, `ci`, `chore` | Ninguno por sí solos | Se agrupan en la siguiente versión |

Si hay varios cambios, manda el de mayor nivel. En este repo cuentan como
incompatibles, por ejemplo: una migración que borra datos o cambia el significado
de un campo, quitar o renombrar una ruta de `/api`, o cambiar las URLs públicas de
los posts. Mientras la versión sea `0.x`, un cambio incompatible puede subir solo
el MINOR.

## Quién y desde dónde

El tag va sobre un commit de `main`, porque `main` es producción. Solo la dueña
promueve a `main` (el PR `stg -> main` lo mergea ella a mano), así que solo se
etiqueta lo que ya está desplegado. No se etiqueta `dev` ni `stg`.

## Cómo se crea

1. Confirma que el PR `stg -> main` está mergeado y que producción funciona.
2. Decide la versión con la tabla de arriba y revisa `docs/CHANGELOG.md`.
3. En `docs/CHANGELOG.md`, mueve lo de `Sin publicar` a una sección nueva con la
   versión y la fecha, y deja `Sin publicar` vacía. Eso entra por un PR normal
   contra `dev`.
4. Cuando ese cambio llegue a `main`, crea el tag sobre ese commit, de una de
   estas dos formas:
   - **Interfaz de GitHub:** Releases, Draft a new release, escribe el tag
     (`v1.0.0`), elige `main` como destino, pega las notas y publica. Crea el tag
     y el release a la vez.
   - **Línea de comandos**, desde `main` actualizada:

     ```bash
     git checkout main && git pull
     git tag -a v1.0.0 -m "v1.0.0"
     git push origin v1.0.0
     ```

     Después crea el release desde ese tag en la interfaz.
5. Si quieres que `package.json` coincida, súbelo en el mismo PR del paso 3
   (`npm version` sin crear tag: `npm version 1.0.0 --no-git-tag-version`).

## Notas de release

Salen de la sección de esa versión en [`CHANGELOG.md`](CHANGELOG.md): se copia tal
cual al cuerpo del release. Así hay una sola fuente y el release no se redacta
dos veces.

## Herramientas de Claude

Las herramientas de la sesión de Claude solo leen releases y tags: no los crean.
Crear el tag o el release lo hace una persona con permisos de escritura en el
repositorio.
