---
title: Las pruebas que no podían fallar
project: larimar
summary: El arnés de pruebas del cliente de escritorio daba por terminada cada prueba antes de que terminara.
result: El arnés espera el final de cada prueba. Al corregirlo apareció un fallo real que las pruebas en verde estaban tapando, y quedó corregido en el mismo cambio.
tags: [.NET, Pruebas, Depuración]
order: 21
---

## Contexto

El cliente de Larimar es una aplicación de escritorio en Avalonia. Sus pruebas manejan las pantallas en una sesión sin ventana, a la que cada prueba se envía para ejecutarse.

## Problema

Las pruebas del cliente pasaban todas, pero una parte de lo que afirmaban no se estaba comprobando.

## Diagnóstico

Cada prueba es asíncrona. El arnés la entregaba a la sesión como una función que devuelve una tarea, pero el método que la recibía la tomaba por un resultado cualquiera y no esperaba esa tarea. La prueba se daba por terminada en su primera pausa real, y todo lo afirmado después no podía fallar.

## Solución

El arnés espera ahora el final de cada prueba, así que lo que cada una afirma después de una pausa se comprueba de verdad.

## Resultado

La corrección destapó un fallo real: el aviso «Contraseña restablecida» se borraba antes de mostrarse. Quedó corregido en el mismo cambio. Desde entonces, una prueba en verde del cliente significa que llegó hasta el final.
