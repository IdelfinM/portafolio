---
title: Cambiar el correo no debía bastar para quedarse con la cuenta
project: clinica-dental
summary: El cambio de correo era inmediato, y eso convertía una sesión abierta en una cuenta robada.
result: El correo solo cambia tras confirmarlo desde la dirección nueva, la dirección anterior recibe un aviso, y cambiar la contraseña cierra de verdad las demás sesiones. Lo cubren 14 pruebas.
tags: [Laravel, Seguridad, Sesiones]
order: 26
---

## Contexto

Al construir el perfil autogestionado de la plataforma de citas, revisé el flujo de cuenta siguiendo OWASP ASVS.

## Problema

El correo se cambiaba en el acto. Con una sesión ajena abierta bastaba con cambiar el correo por uno propio y pedir "olvidé mi contraseña" para quedarse con la cuenta, sin haber sabido nunca la contraseña.

## Diagnóstico

El correo es la llave de recuperación de la cuenta, así que cambiarlo merece el mismo cuidado que cambiar la contraseña.

Revisando lo demás apareció un segundo hueco. Cerrar las otras sesiones al cambiar la contraseña no bastaba: sin rotar el token de "Recordarme", un navegador que lo tuviera volvía a entrar solo.

## Solución

- Pedir un correo nuevo exige la contraseña actual.
- El correo no cambia todavía, queda pendiente. A la dirección nueva le llega un enlace firmado válido por 60 minutos, y a la actual, un aviso.
- El enlace está atado a esa dirección concreta. Cancelar o pedir otra invalida los enlaces anteriores, y al confirmar se vuelve a comprobar que nadie más tomó la dirección.
- Cambiar la contraseña cierra las sesiones de los otros dispositivos, revoca los tokens, rota el token de "Recordarme" y avisa por correo.
- Una pestaña de sesiones muestra dispositivo, IP y última actividad, y permite cerrar las demás pidiendo la contraseña. Nunca expone el identificador de sesión, porque es la credencial.
- Las sesiones de suplantación de soporte no aparecen ni se cierran desde ahí, porque la suplantación debe ser invisible para el usuario.

## Resultado

Catorce pruebas cubren la contraseña requerida, los avisos a ambas direcciones, y el enlace válido, caducado, cancelado y con la dirección ya tomada. Cada cambio de correo o de contraseña y cada cierre de sesiones queda en la bitácora.
