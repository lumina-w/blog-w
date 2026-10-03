---
title: "Cómo sincroniza TerraCore cuando no hay señal"
date: 2026-10-03
description: "Versiones por registro, conflictos explícitos y ajustes de inventario como diferencia: las decisiones detrás del modo sin conexión de TerraCore."
category: "desarrollo"
tags: [terracore, offline-first, sincronizacion, arquitectura]
cover: "/images/posts/sincronizacion-offline-terracore/cover-es.webp"
---

Una app que solo funciona con internet no sirve en un potrero. El mayordomo registra una vacuna a las seis de la mañana, sin señal, y espera que el dato siga ahí cuando vuelva a la casa.

Guardar localmente es la parte fácil. Lo difícil empieza cuando dos dispositivos editan lo mismo sin haberse visto, y toca decidir qué dato gana sin perder el trabajo de nadie.

## Qué funciona sin conexión y qué no

No todo el producto es offline-first, y fue una decisión consciente. Animales, insumos, herramientas, producción y vacunas se pueden registrar sin conexión. Cultivos, finanzas, sedes y el dashboard requieren conexión.

El criterio fue simple: lo que se registra a diario en el campo tiene que estar disponible siempre. Lo que depende de que los datos sean consistentes en el momento, como un resumen financiero, es mejor que no se muestre a que muestre algo viejo.

## Guardar local y enviar después

En el navegador, los datos viven en IndexedDB a través de Dexie. Cada escritura se guarda ahí primero, y además entra en una cola de salida, el outbox, con lo que falta por enviar. Cuando vuelve la señal, el cliente vacía esa cola contra el servidor.

Así la pantalla responde al instante, con o sin red, y el envío deja de ser parte de la experiencia de quien trabaja.

## Una versión por registro

Para detectar conflictos, cada registro lleva un número de versión. Cualquier edición lo sube, venga de la sincronización o de la API normal, y no solo las que se hacen sin conexión.

Cuando el cliente envía un cambio, manda también la versión sobre la que trabajó. El servidor compara y responde con tres listas:

```json
{
  "accepted": [],
  "conflicts": [],
  "rejected": []
}
```

- **accepted:** el cambio se aplicó.
- **conflicts:** el registro cambió en el servidor desde la copia del cliente. No se sobrescribe en silencio.
- **rejected:** el cambio no es válido, y la respuesta trae el motivo.

La clave está en el segundo grupo. Una copia vieja que llega tarde no pisa lo que otra persona ya guardó: queda marcada como conflicto.

## No perder lo que se editó mientras tanto

Hay un caso incómodo: la persona edita un registro mientras su envío anterior sigue en camino, y el servidor lo devuelve como conflicto o rechazo.

Si el cliente descartara todo, esa última edición se perdería. En cambio, la conserva y la reenvía sobre la copia que ahora tiene el servidor. El trabajo más reciente de quien está frente a la pantalla no se tira por una colisión que ocurrió un paso atrás.

Los rechazos, además, no se reintentan solos. Se guardan en su propia tabla local y la persona solo puede descartarlos, para que una escritura inválida no se quede en la cola intentando enviarse para siempre.

## Inventario como diferencia, no como valor

Aquí está el ejemplo que mejor explica el problema. Dos personas ajustan el mismo insumo sin conexión: una resta 10 kilos porque dio concentrado, otra suma 25 porque llegó una compra.

Si cada una enviara el valor final de stock, la última en sincronizar borraría el ajuste de la otra. Por eso los ajustes viajan como una diferencia relativa a una base. Restar 10 y sumar 25 se componen, sin importar el orden.

El servidor refuerza la misma idea: si llega una cantidad absoluta desde un cliente cuya copia es más vieja que la del servidor, no la aplica y devuelve el registro como conflicto.

## Traer los cambios sin traer todo

El camino de vuelta, del servidor al dispositivo, tiene su propio cuidado. Las descargas se paginan por cursor, así que una finca con mucha historia no obliga a bajar todo de una vez en una conexión débil.

Una descarga completa, sin cursor, se hace una vez al día y cuando cambian los permisos de sede de la persona. Esa descarga también elimina las filas locales que el servidor ya no devuelve, que es la forma de que un permiso retirado o un registro borrado desaparezcan del dispositivo.

Y al cambiar de usuario en el mismo equipo, los datos locales de la persona anterior se limpian. Un celular compartido en la finca no puede dejar visible el trabajo de otro.

## Lo que aprendimos probando esto

Los errores de sincronización casi nunca aparecen en un test feliz. Aparecen con dos dispositivos, un envío a medias y un reloj distinto. Por eso probamos las guardas y la sincronización con el enrutador real de la aplicación y una base local simulada, y cada corrección de este tipo debe traer pruebas que fallen sin el cambio.

La regla que nos dejó este trabajo es corta: en un sistema offline, un conflicto no es un error que se esconde. Es información que hay que mostrar, y el diseño existe para que nunca se pierda en silencio.
