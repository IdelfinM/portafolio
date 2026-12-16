---
title: Un rastro de accesos que no depende de la aplicación
project: larimar
summary: La bitácora registraba los cambios de acceso hechos desde el programa, pero no los que alguien hiciera directamente en la base de datos.
result: Todo cambio de rol, permiso, contraseña o estación deja una entrada escrita por la propia base, lo haga la aplicación o alguien por SQL. Las pruebas intentan evadirlo con el rol del servicio, y el límite de la garantía está documentado.
tags: [.NET, PostgreSQL, Seguridad, Auditoría, Base de datos]
order: 18
---

## Contexto

Larimar controla el acceso con roles y permisos por acción. Cada cambio de acceso que hace la aplicación queda en una bitácora, con el usuario y la estación que lo hicieron.

## Problema

Esa bitácora solo veía lo que pasaba por la aplicación. Quien tuviera acceso a la base de datos podía cambiar el rol de un usuario, conceder permisos a un rol o reemplazar una contraseña con una sentencia SQL, y no quedaba ninguna entrada.

## Diagnóstico

El registro vivía en el código del servicio, así que solo cubría los caminos que el servicio conocía. Para cubrir los demás, el rastro tenía que escribirlo la base de datos.

La primera versión de los disparadores pasó por una revisión de seguridad, que encontró un hallazgo alto: las funciones corrían con los privilegios de su dueño y no con los de quien ejecutaba la sentencia.

## Solución

- Disparadores en PostgreSQL escriben en la bitácora cada alta de usuario y cada cambio de rol, sucursal, estado, contraseña o nombre de usuario. De la contraseña se anota que cambió, nunca el hash.
- También cubren los permisos concedidos o retirados a un rol, el renombrado o borrado de roles, y el alta y los cambios de sucursal, secreto o estado de una estación.
- Se disparan siempre. Cuando escribe la aplicación quedan dos entradas: la de la base, sin actor y con la sesión de base como motivo, y la de la aplicación, con usuario y estación.
- Las funciones ya no corren con los privilegios de su dueño, fijan su `search_path` y usan los tipos calificados.
- Una sesión no admite que le cambien el usuario, la estación o el token, y una sesión revocada no se puede reactivar.

## Resultado

Las pruebas repiten bajo el rol del servicio lo que el servicio escribe a diario e intentan evadir el rastro, incluida una que planta un tipo y una conversión temporales. Una segunda revisión confirmó cerrado el hallazgo alto.

La garantía tiene un límite, y está escrito: el dueño de la base o un superusuario puede desactivar los disparadores.
