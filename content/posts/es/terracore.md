---
title: "TerraCore: cómo se vuelve visible lo que antes nadie medía"
date: 2026-04-29
description: "TerraCore: plataforma de gestión agroindustrial que centraliza operación, trazabilidad y toma de decisiones en un solo sistema."
category: "producto"
cover: "/images/posts/terracore/cover-es.webp"
replaces: terracore
---

No todas las operaciones fallan por falta de trabajo. Muchas fallan porque nadie puede ver realmente lo que está pasando.

En el sector agropecuario la información existe, pero está dispersa: registros en cuadernos, decisiones basadas en memoria, procesos que no se hablan entre sí. Cuando llega el momento de escalar, optimizar o mostrar resultados, aparece el mismo problema de siempre: no hay claridad.

TerraCore es la respuesta a eso. Es una plataforma de gestión agroindustrial que reemplaza Excel, cuadernos y WhatsApp por un sistema centralizado, donde animales, cultivos, insumos, herramientas, producción y salud animal viven conectados y son trazables. Está pensada para medianas empresas del sector agropecuario y agroindustrial, y la diseñamos junto a productores de Urabá para el campo colombiano.

<video controls autoplay muted loop playsinline src="/videos/terracore/terracore.mp4"></video>

## Un sistema, no una colección de módulos sueltos

TerraCore no busca digitalizar por digitalizar. Busca algo más concreto: dar control sobre lo que está pasando hoy y claridad sobre lo que debería pasar mañana.

La plataforma distingue el tipo de operación de cada cuenta (ganadera, agrícola o mixta) y ajusta qué módulos tienen sentido mostrar. Una operación ganadera ve Animales y Salud animal; una agrícola ve Cultivos; una mixta ve todo. Esa decisión no es cosmética: evita que el sistema se sienta genérico en un sector donde ganadería y agricultura funcionan distinto.

### Animales

Un animal deja de ser un registro suelto. Cada uno tiene su peso, su salud, su ubicación y su historial, sin depender de la memoria del mayordomo ni de cuadernos que se pierden.

![Módulo de animales de TerraCore](/images/terracore/animales.png)

### Insumos

Un insumo deja de ser solo un gasto y se convierte en impacto directo sobre el resultado: qué se usó, cuánto costó y en qué se aplicó. Cada insumo tiene una cantidad mínima, y TerraCore avisa cuando el stock queda por debajo de ella, antes de que se acabe el concentrado y toque salir a una compra de emergencia.

![Módulo de insumos de TerraCore](/images/terracore/insumos.png)

### Herramientas

Las herramientas dejan de ser activos olvidados en un cuaderno y se convierten en recursos gestionados, con su estado, su mantenimiento y su costo. Una aspersora dañada en plena fumigación cuesta mucho más que el mantenimiento que se pudo hacer a tiempo.

![Módulo de herramientas de TerraCore](/images/terracore/herramientas.png)

### Producción

La producción deja de ser una estimación y se convierte en un flujo medible. Cada lote queda registrado con lo que produjo y los insumos que consumió, con datos que se pueden comparar en el tiempo.

![Módulo de producción de TerraCore](/images/terracore/produccion.png)

### Salud animal

La salud deja de ser reactiva y se convierte en seguimiento constante, con historial de vacunación y tratamientos por animal. Como cada vacuna tiene su fecha de vencimiento, se puede ver con tiempo lo que vence y lo que falta aplicar.

![Módulo de salud animal de TerraCore, vista 1](/images/terracore/salud-animal-1.png)
![Módulo de salud animal de TerraCore, vista 2](/images/terracore/salud-animal-2.png)
![Módulo de salud animal de TerraCore, vista 3](/images/terracore/salud-animal-3.png)

### Cultivos, finanzas y sedes

Para las operaciones agrícolas, el módulo de Cultivos lleva el registro de cada cultivo con su código, su variedad y su estado, con búsqueda y filtros.

Las finanzas viven en el mismo sistema que la operación: resumen financiero, histórico, proveedores, compras, costos por lote y pérdidas. Así el costo no se calcula aparte en una hoja de cálculo, sino con los mismos datos que ya se registraron en el campo.

Y las sedes permiten que una operación con varias ubicaciones separe lo que ve cada persona, con permisos por sede.

## Una sola pantalla para decidir

Cuando toda la información está conectada, dejas de operar por intuición y empiezas a identificar problemas antes de que escalen. El dashboard reúne en una sola pantalla los animales activos, las alertas urgentes, la producción del mes y los costos, para saber qué pasa en la finca antes de salir de la casa.

![Dashboard de TerraCore, vista 1](/images/terracore/dashboard-1.png)
![Dashboard de TerraCore, vista 2](/images/terracore/dashboard-2.png)

El dashboard no intenta mostrar más datos. Intenta responder preguntas concretas: qué está funcionando, dónde se están perdiendo recursos y qué decisiones generan mejores resultados. Esa es la diferencia entre guardar datos y poder usarlos.

## Offline-first, porque el campo no siempre tiene señal

Una decisión de arquitectura central en TerraCore es que buena parte de la operación diaria (animales, insumos, herramientas, producción y vacunas) funciona sin conexión. Los registros se guardan localmente y se sincronizan solos cuando vuelve la señal, algo indispensable en operaciones rurales donde no siempre hay internet estable.

Eso trae un problema clásico de sistemas offline: qué pasa cuando dos dispositivos editan el mismo dato sin haberse visto. TerraCore lo resuelve versionando cada registro: cada cambio sube la versión, y si un dispositivo intenta enviar una copia vieja, el sistema lo detecta como conflicto en vez de sobrescribir en silencio lo que otra persona ya guardó.

Los ajustes de inventario sin conexión se envían como una diferencia, no como un valor absoluto. Importa porque si dos personas ajustan el mismo stock mientras están sin señal, sumar o restar una cantidad no borra el ajuste de la otra, mientras que fijar un valor absoluto sí lo haría.

Cultivos, finanzas, sedes y el dashboard, en cambio, requieren conexión: son pantallas donde la consistencia de los datos importa más que la disponibilidad sin internet.

## Roles y permisos

TerraCore separa tres roles con permisos distintos: quien administra la cuenta, quien opera y registra datos en el día a día, y quien solo necesita consultar información sin poder editarla. Esa separación existe porque en una operación mediana no todas las personas necesitan el mismo nivel de acceso, y dárselo a todas por comodidad es un riesgo innecesario.

Las exportaciones de datos siguen la misma lógica: pasan por un flujo de aprobación y no se descargan de forma directa, sin importar desde qué módulo se pidan.

## Lo que aprendimos integrando los módulos

Construir TerraCore como un sistema conectado, y no como módulos independientes, obligó a tomar decisiones explícitas sobre cómo se relacionan entre sí: un registro de salud animal puede consumir stock de insumos, y un lote de producción descuenta los insumos que usó y queda asociado a una sede.

Esa coherencia entre módulos es la parte menos visible del producto, y también la que más tiempo de diseño se llevó: es más fácil construir cinco pantallas sueltas que un sistema donde cada pantalla sabe lo que pasa en las otras.

La idea central se mantiene simple: no se trata de tener más datos, sino de entender mejor lo que ya está pasando, y de tomar decisiones con esa ventaja.
