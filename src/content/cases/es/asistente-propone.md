---
title: Un asistente con IA que propone, pero nunca guarda
project: drivebetter
summary: Un chat con Claude que registra gastos dichos en lenguaje natural, sin darle al modelo la capacidad de escribir en las finanzas de nadie.
result: En la prueba en vivo las tarjetas y las cifras salieron correctas y el asistente no creó ningún movimiento por su cuenta. Lo cubren 46 pruebas que corren sin clave ni red.
tags: [Laravel, IA, Diseño de API, Seguridad]
order: 22
---

## Contexto

DriveBetter tiene un chat para registrar movimientos como se dicen en voz alta ("eché 2 mil de gasolina") y para preguntar por los números del mes. El modelo es Claude Haiku 5.5, y el bucle de herramientas corre en la API de Laravel con el SDK oficial de Anthropic para PHP.

## Problema

Un modelo de lenguaje puede entender mal una frase. Si además puede escribir, ese malentendido se convierte en un gasto falso en las finanzas de un hogar. Había que resolver también qué puede ver, cuánto puede costar y qué pasa cuando la red falla a mitad de un mensaje.

## Diagnóstico

El riesgo no estaba en el modelo, sino en lo que se le dejara hacer. Tres decisiones lo acotan: que no tenga ninguna herramienta que escriba, que consulte con los mismos filtros que la app y que un reintento sea inofensivo.

Hubo además una restricción del propio modelo. Claude devuelve su razonamiento firmado y rechaza un historial en el que cambió algo de lo enviado antes, así que el historial solo puede crecer.

## Solución

- **Propone, no guarda.** La herramienta de registro valida con las mismas reglas que el alta normal y devuelve una propuesta con un identificador. La app la muestra como tarjeta con Guardar, Editar o Descartar, y guardar usa el endpoint de siempre.
- **Ve lo que ve el usuario.** Las siete herramientas usan los mismos filtros de visibilidad que la app, hogar incluido.
- **Reintentos sin efecto.** Cada mensaje lleva un identificador que pone el teléfono. Reintentar con el mismo devuelve la misma respuesta sin volver a llamar al modelo, y guardar dos veces una propuesta no duplica el movimiento.
- **Historial que solo crece.** Las instrucciones y las herramientas son fijas, y la fecha de hoy y las categorías del usuario van en un mensaje dentro de la conversación. Cada turno se guarda entero o no se guarda.
- **Topes.** 6 mensajes por minuto y 40 por día por usuario, 3 a la vez en el servidor, 5 llamadas al modelo por mensaje y 45 segundos.
- **Privacidad.** Las conversaciones se guardan cifradas y se borran a los 30 días. El registro de uso guarda tokens, no texto. El asistente viene apagado y se puede activar para una sola cuenta.

## Resultado

En la prueba en vivo, con seis frases del piloto, las tarjetas y las cifras salieron correctas, no se creó ningún movimiento y "mañana pago la luz" se rechazó por tener fecha futura. Cada mensaje costó menos de una décima de centavo de dólar.

Las 46 pruebas nuevas usan un Claude falso y el SDK real sobre un cliente HTTP simulado, así que no necesitan clave ni red.
