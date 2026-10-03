---
title: "TerraCore se adapta a cada operación, no al revés"
date: 2026-10-03
description: "Tipo de operación, sedes, roles y exportaciones con aprobación: cómo TerraCore ajusta qué ve y qué puede hacer cada persona de una finca."
category: "producto"
tags: [terracore, producto, agroindustria, permisos]
cover: "/images/posts/terracore-se-adapta-a-cada-operacion/cover-es.webp"
---

Dos fincas del mismo municipio pueden operar de forma muy distinta. Una vive de la ganadería, otra de los cultivos, y una tercera mezcla las dos. Cada una tiene sus sedes, su mayordomo, su administradora y alguien que solo necesita mirar los números.

Un sistema que trata a todas igual termina estorbando a todas. Por eso, en TerraCore, buena parte del trabajo de producto no está en agregar pantallas, sino en decidir qué ve cada persona, qué puede tocar y qué necesita aprobación.

## Qué ve una operación según lo que hace

Cada cuenta declara su tipo de operación: ganadera, agrícola o mixta. Ese dato, y no otro, define qué módulos aparecen en el menú.

- **Ganadera:** ve Animales y Salud animal, y no ve Cultivos.
- **Agrícola:** ve Cultivos, y no ve Animales ni Salud animal.
- **Mixta:** ve todo. Es el valor por defecto.

Parece un detalle, pero cambia la sensación de uso. Una finca agrícola no tiene por qué recorrer un menú con módulos de ganado que nunca va a abrir, y una ganadera no necesita ver un listado de cultivos vacío.

## Sedes: separar lo que se mira, no solo lo que se guarda

Una operación con varias ubicaciones necesita ver una a la vez y también el conjunto. TerraCore resuelve las dos cosas con la sede activa.

Cuando eliges una sede, todas las fuentes de datos de esa pantalla se filtran por ella y aparece una etiqueta que lo dice, para que nadie lea un total pensando que es de toda la finca cuando es de un solo corral. Las vistas que por naturaleza son del conjunto, como el histórico financiero y los proveedores, siempre se muestran consolidadas.

Además, cada persona puede tener permisos por sede. Quien tiene sedes asignadas solo trabaja con esas, y quien administra la cuenta sin restricciones puede escribir en todas. Es la misma lógica que seguimos al revisar cada listado nuevo: si el dato pertenece a una sede, el permiso de sede se aplica en el servidor, no solo en lo que la pantalla decide mostrar.

## Roles con tres niveles de confianza

En una operación mediana no todas las personas necesitan el mismo acceso, y dárselo a todas por comodidad es un riesgo que no hace falta correr.

| Rol | Qué hace |
|---|---|
| Administrador | Controla la cuenta: usuarios, sedes y permisos |
| Operario | Registra y consulta datos del día a día |
| Colaborador | Solo consulta, sin editar nada |

Dentro del rol de operario hay una regla pequeña que evita errores honestos: quien registra un movimiento de inventario puede corregirlo, pero solo el suyo y solo durante un rato corto. Pasada esa ventana, el movimiento queda como historial y no se reescribe.

## Exportar con aprobación

Sacar datos de la plataforma es una decisión, no un botón. Las exportaciones pasan por un flujo de aprobación, y esa regla es igual para todos los módulos y para todos los roles, incluida la administración. El rol de solo consulta no puede exportar.

Lo mismo aplica al revés: la importación por CSV existe para cargar lo que una finca ya tenía en hojas de cálculo. Cada módulo que la admite trae su plantilla, y las de insumos y herramientas aceptan una columna opcional con el nombre de la sede. Si va vacía o no existe, el registro cae en la sede activa.

También cuidamos que el viaje sea de ida y vuelta. El archivo exportado de salud animal usa el código del animal, así que se puede volver a importar sin tener que traducir identificadores a mano.

## Una alerta con criterio claro

Hay una regla que parece menor y no lo es: un insumo avisa que está bajo cuando su cantidad es estrictamente menor que el mínimo definido. Si está exactamente en el mínimo, todavía cuenta como en orden.

Un solo criterio, el mismo en todas las pantallas, evita que una alerta aparezca en un lado y no en otro. Cuando una finca decide cuándo comprar concentrado, necesita que el aviso signifique siempre lo mismo.

## Lo que sigue siendo el centro

Nada de esto busca que TerraCore tenga más opciones. Busca que tenga menos ruido: que cada persona vea lo que le corresponde, que cada dato tenga dueño y que lo sensible pase por una puerta con llave.

Cuando la plataforma se adapta a la operación, el equipo la usa. Y un sistema que se usa todos los días es el único que de verdad deja datos confiables.
