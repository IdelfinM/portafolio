---
title: El dueño se quedó fuera de su propia instalación
project: larimar
summary: Tras restablecer su contraseña en el servidor, el dueño quedó atrapado en un bucle entre registrar la estación e iniciar sesión.
result: El dueño volvió a entrar con la versión corregida. La estación se reconoce aunque Windows cambie el orden de los adaptadores de red, y el atajo que se abrió quedó compensado con la caducidad de la contraseña temporal.
tags: [.NET, Depuración, Seguridad]
order: 19
---

## Contexto

En Larimar cada estación de trabajo se registra ante el servicio central y se identifica con una huella de la máquina. Si alguien olvida su contraseña, se restablece en el servidor con una herramienta de línea de comandos, que pone una temporal de cambio obligatorio.

## Problema

El dueño de la instalación olvidó sus credenciales y restableció la contraseña en el servidor. Al volver al cliente quedó en un bucle: el programa lo mandaba a registrar la estación, y el registro rechazaba la contraseña temporal.

## Diagnóstico

Eran dos fallos encadenados:

- **La huella no era estable.** Dependía del primer adaptador de red que lista Windows, y ese orden no es fijo. Con otro adaptador en primer lugar, el servicio no reconocía una estación que ya estaba registrada.
- **El registro no aceptaba contraseñas temporales.** La salida que ofrecía el cliente era registrar la estación de nuevo, y ese paso rechazaba justo la contraseña que el restablecimiento acababa de poner.

## Solución

- El cliente presenta la huella que recuerda y una por cada adaptador, en orden determinista y con un máximo de ocho, hasta que el servicio reconoce alguna. La que funciona se guarda cifrada con DPAPI de máquina.
- El registro de estación acepta una contraseña temporal. Sigue exigiendo credenciales válidas, permiso de administración y una sucursal permitida.
- Ese cambio abre un atajo: con la contraseña temporal de un administrador ya no hace falta además una estación registrada. Se aceptó a sabiendas y se compensó en el cambio siguiente. La contraseña temporal caduca a las 72 horas por defecto, y vencida no abre sesión ni registra una estación.

## Resultado

Con la versión corregida instalada, el dueño volvió a entrar. La revisión de seguridad de las dos partes no dejó hallazgos críticos ni altos.
