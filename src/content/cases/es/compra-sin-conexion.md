---
title: Una compra registrada sin señal, sin duplicados y sin perder el gasto
project: drivebetter
summary: Listas de compras compartidas entre teléfonos que pueden estar sin conexión, con cambios que llegan tarde, repetidos o en otro orden.
result: Una compra hecha sin conexión se sincroniza al volver la red con su foto y sus artículos, sin duplicar nada. Lo cubren 28 pruebas en la API y 68 en la app.
tags: [Laravel, Móvil, Sin conexión, Diseño de API]
order: 23
---

## Contexto

DriveBetter tiene listas de compras que un hogar comparte. Los artículos se marcan al echarlos al carrito y, al terminar, la compra se registra como un solo gasto con el total real y la foto de la factura. Tiene que funcionar sin conexión, como el resto de la app.

## Problema

Sin conexión, los cambios se acumulan en el teléfono y suben después. Eso rompe tres cosas que una API suele dar por hechas: que el servidor reparte los identificadores, que cada cambio llega una sola vez y que llegan en orden. Con dos miembros sobre la misma lista se suma una cuarta: que nadie más tocó lo que uno está cambiando.

## Diagnóstico

El caso más delicado era el gasto. Podía llegar antes que la lista a la que pertenece, o después de que el otro miembro registrara los mismos artículos. Rechazarlo en cualquiera de los dos casos era perder un gasto real, que es justo el dato que la app existe para guardar.

## Solución

- **Identificadores del teléfono.** Listas y artículos llevan un uuid que genera el teléfono. Una lista creada sin conexión ya tiene su identificador definitivo y reenviar un cambio no duplica nada.
- **Un lote por sincronización.** Los cambios suben juntos, hasta 200 operaciones. Cada una responde aplicada, omitida o rechazada, y una inválida no afecta a las demás.
- **Cambios campo por campo.** Dos miembros no se pisan cambios distintos. Sobre el mismo campo gana el último en llegar, y nada borrado resucita.
- **El orden no importa.** El gasto lleva una copia de la lista y de los artículos comprados. Si llega antes que ellos, el servidor crea lo que falte y descarta el cambio tardío.
- **El vínculo nunca rechaza el gasto.** Si los artículos ya los registró otro miembro, el gasto se guarda igual y la respuesta explica por qué no quedó vinculado.

## Resultado

La prueba de punta a punta registró una compra sin conexión, con monto real, fecha del día anterior y foto, y la sincronizó al volver la red. El mismo criterio ya protegía los pagos recurrentes. Queda pendiente probarlo con dos teléfonos a la vez.
