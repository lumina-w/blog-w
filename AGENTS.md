# AGENTS.md

Guía para agentes que trabajan en este repo distintos de Claude Code (por
ejemplo Codex). La fuente de verdad es [`CLAUDE.md`](CLAUDE.md): léelo entero
antes de tocar código. Aquí solo va lo que un agente delegado necesita saber.

## Cómo se reparte el trabajo

Claude Code entiende el problema, planea, decide la arquitectura y revisa. Tú
recibes una tarea acotada (construcción repetitiva, un refactor grande o un
error atorado) y devuelves un cambio que Claude va a revisar: nada de lo que
entregas se da por bueno sin esa revisión. Si fallas dos veces en la misma tarea,
regresa a Claude; no insistas una tercera vez.

## Reglas

- Trabaja sobre la rama que te asignen, con el flujo de ramas y commits de la
  sección *Shared git flow* de `CLAUDE.md`. No pushees a `dev`, `stg` ni
  `main`, y no toques esa sección (es idéntica en ocho repos).
- Una tarea está terminada cuando `npm run build`, `npm run lint` y `npm test`
  pasan sin errores. Córrelas y reporta el resultado real de cada una.
- Cambios de `prisma/schema.prisma` llevan su migración nueva
  (`npx prisma migrate dev --name <descripcion>`). No edites migraciones ya
  mergeadas.
- El copy del sitio va en español; el código, los commits y los PR, en inglés.
- No cambies el diseño (`src/styles/globals.css` porta el prototipo tal cual) ni
  agregues `dangerouslySetInnerHTML`, salvo el que ya existe en `JsonLd`.
- Las reglas de seguridad de `CLAUDE.md > Seguridad` no se negocian: permisos
  desde la base con `getCurrentUser()`, `publicAuthorSelect` en vez de
  `author: true`, límite de frecuencia en toda acción que envíe correo, acepte
  credenciales o escriba contenido, y subidas de imagen solo por `/api/upload`.
- Si agregas o cambias una ruta de `src/app/api`, actualiza `docs/API.md`.
- Nunca pongas secretos en el código ni en los docs: las variables van en
  `.env.local` (no versionado) y se documentan sin valor en `.env.local.example`.

## Qué devolver

Un resumen corto: qué cambiaste y por qué, qué archivos, qué comandos corriste
con su resultado, y qué no pudiste verificar. Si algo del encargo no encaja con
el código, dilo en vez de asumir.
