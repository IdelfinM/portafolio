---
title: Que siempre quede alguien que pueda administrar
project: larimar
summary: Dos administradores quitándose el rol al mismo tiempo podían dejar el sistema sin nadie que administrara usuarios.
result: Las operaciones que deciden quién administra pasan de una en una y deciden con datos recién leídos. Una prueba contra un PostgreSQL real lanza a dos administradores degradándose a la vez.
tags: [.NET, Concurrencia, PostgreSQL, Pruebas]
order: 20
---

## Contexto

Larimar no permite desactivar ni degradar al último usuario activo cuyo rol permite administrar usuarios. Sin esa regla, un error dejaría la instalación sin nadie que pueda dar accesos.

## Problema

La revisión de seguridad señaló una carrera. Si dos administradores se degradan a la vez, cada operación puede decidir con datos que la otra está a punto de cambiar, y el sistema queda sin administrador aunque la regla se haya comprobado las dos veces.

## Diagnóstico

Había dos problemas, uno dentro del otro:

- Las operaciones que deciden quién administra podían cruzarse.
- Aunque esperaran su turno, la petición ya había leído al usuario y su rol al autenticarse. Decidir con esa lectura era decidir con datos viejos.

## Solución

- Las operaciones que deciden quién administra toman un mismo bloqueo de transacción y pasan de una en una.
- Tras esperar el bloqueo, la operación olvida lo que la petición leyó al autenticar y vuelve a leer de la base.
- La regla se hizo más precisa. Siempre queda un Administrador libre, es decir, un usuario activo con ese rol y sin sucursal asignada. Al último no se le degrada, no se le desactiva y no se le ata a una sucursal.
- El hash de una contraseña se calcula antes de tomar el bloqueo, no con el bloqueo tomado.

## Resultado

Una prueba contra un PostgreSQL real lanza a dos administradores degradándose a la vez. Una revisión posterior encontró otro punto donde un permiso no se releía tras esperar el bloqueo, y se corrigió con su prueba.
