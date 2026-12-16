---
title: Desplegar al fusionar, sin darle a GitHub las llaves del servidor
project: clinica-dental
summary: Despliegue automático para una aplicación en producción cuyo servidor está en una red privada.
result: Fusionar un pull request despliega solo, con respaldo previo y vuelta automática a la versión anterior si algo falla. Quien puede fusionar no puede cambiar lo que se ejecuta como administrador en el servidor.
tags: [CI/CD, Linux, Seguridad, Infraestructura]
order: 27
---

## Contexto

La plataforma de citas se desplegaba a mano: respaldar, traer el código, instalar dependencias, compilar, migrar y recargar.

## Problema

El servidor está en una red privada y GitHub no puede entrar por SSH. Y aunque pudiera, guardar fuera una llave con acceso de administrador significa que quien logre fusionar código puede ejecutar lo que quiera en producción.

## Diagnóstico

Hacían falta dos cosas: que el servidor vaya a buscar el trabajo en vez de recibirlo, y que lo que se ejecuta con privilegios no venga del mismo repositorio que se está desplegando.

## Solución

- **Runner auto-hospedado.** Un runner de GitHub Actions dentro del servidor recoge el trabajo con conexiones salientes. No se abre ningún puerto.
- **Un solo permiso.** El runner corre con un usuario sin privilegios generales. Lo único que puede ejecutar como administrador es el script de despliegue instalado en el sistema.
- **El script no se actualiza al fusionar.** Si cambia en el repositorio, hay que reinstalarlo a mano. Así, quien puede fusionar no puede cambiar lo que se ejecuta como administrador.
- **Comprobaciones antes de empezar.** El script verifica que el commit esté en la rama principal y se niega a correr si producción tiene cambios sin registrar, para no perderlos.
- **Respaldo y reversión.** Respalda la base y las fotos, cifradas, y también las dependencias y el build. Después activa el modo mantenimiento, instala, migra y comprueba que el sitio responda. Si un paso falla, vuelve solo al commit anterior con lo respaldado.
- **El camino es el pull request.** Las pruebas y el build corren en cada pull request y se repiten sobre el commit fusionado. Un push directo a la rama principal no despliega.

## Resultado

Fusionar despliega solo, con uno o dos minutos de modo mantenimiento. Las migraciones no se revierten solas; para eso queda el volcado previo. El script tiene un modo de simulación para probarlo sin cambiar nada. La API de DriveBetter se despliega con el mismo esquema de runner con un único permiso.
