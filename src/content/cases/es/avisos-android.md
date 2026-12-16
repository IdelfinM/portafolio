---
title: Cada aviso programado abría una pantalla de permisos
project: drivebetter
summary: Dos trampas de Android al programar recordatorios de pago, una al reprogramar los avisos y otra que solo afectaba al build de release.
result: Los avisos se programan sin pedir un permiso que no hacía falta. Se verificó el APK de release firmado, que incluye el ícono de los avisos y no declara el permiso de alarmas exactas.
tags: [Móvil, Android, Depuración]
order: 24
---

## Contexto

DriveBetter avisa en el teléfono antes de que venza un pago recurrente. Son notificaciones locales, programadas con un plugin de Capacitor, que se reprograman al abrir la app, al volver a ella y tras marcar o editar un pago.

## Problema

Aparecieron dos fallos:

- En Android 12 o superior, cada reprogramación abría la pantalla del sistema "Alarmas y recordatorios".
- En el build de release, el ícono de los avisos desaparecía.

## Diagnóstico

- **Alarmas exactas por defecto.** Con su valor por defecto, el plugin programa alarmas exactas, y para ellas Android pide un permiso que se concede en esa pantalla. Un aviso de que hoy vence la luz no necesita exactitud.
- **Un recurso usado solo por nombre.** El build de release elimina los recursos que nadie referencia. El ícono de los avisos se usa solo por su nombre, así que el optimizador lo daba por sobrante.

## Solución

- Los avisos se programan como alarmas no exactas, y el permiso de alarmas exactas se quitó del manifiesto.
- Un archivo de reglas de conservación (`res/raw/keep.xml`) indica al build que mantenga el ícono.

## Resultado

Se verificó el APK de release firmado: incluye el ícono de los avisos y no declara el permiso de alarmas exactas. Los avisos se programan para las 9:00 del día del vencimiento y, si se elige, de uno a tres días antes.
