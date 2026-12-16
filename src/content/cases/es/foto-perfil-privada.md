---
title: Una foto de perfil que no revela dónde se tomó
project: clinica-dental
summary: Subir una foto parece trivial, hasta que se piensa en lo que el archivo trae dentro y en quién puede verlo.
result: Toda foto se reconstruye en el servidor sin metadatos. Una prueba parte de un JPEG con coordenadas GPS y comprueba que el resultado no las conserva, y otra recorre quién puede ver la foto de quién.
tags: [Laravel, Seguridad, Privacidad, Vue]
order: 25
---

## Contexto

En la plataforma de citas, cada usuario puede subir su foto desde su perfil. La del odontólogo se le muestra al paciente cuando elige con quién reservar.

## Problema

Una foto tomada con el celular lleva metadatos, y entre ellos pueden ir las coordenadas GPS del lugar. Servir el archivo tal como llega es publicarlos. Además, un archivo subido por un usuario es contenido que la aplicación no controla, y la foto de un paciente no debe verla otro paciente.

## Diagnóstico

Validar el archivo no alcanza, porque un JPEG válido puede traer GPS. Lo seguro es no conservar nunca el archivo original.

Con la visibilidad pasaba algo parecido. Responder "prohibido" al pedir la foto de otro ya confirma que ese usuario existe.

## Solución

- El servidor reconstruye la imagen desde los píxeles y la guarda como WebP de 512 × 512. Así se descartan EXIF y GPS. Antes aplica la rotación que indicaban los metadatos.
- Solo se aceptan JPG, PNG o WebP, de 128 × 128 como mínimo y 2 MB como máximo. SVG se rechaza.
- Las fotos van a un disco privado y se sirven por una ruta con autorización. Cada usuario ve la suya, el personal ve las de su clínica, y el paciente ve las del personal pero no las de otros pacientes.
- Una denegación responde 404, para no confirmar que el usuario existe.
- El recorte en el navegador envía un JPEG de 800 px, así una foto de celular no choca con el límite de 2 MB.
- Mientras soporte suplanta a un usuario, los controles de foto no aparecen.

## Resultado

Trece pruebas nuevas cubren la conversión sin EXIF a partir de un JPEG con GPS, los rechazos, la matriz de quién ve qué foto y la suplantación. Las fotos entraron al respaldo diario, cifradas igual que la base.
