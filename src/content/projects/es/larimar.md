---
title: Larimar
tagline: Sistema administrativo y contable de escritorio para comercios dominicanos.
summary: Reemplazo de un sistema heredado en Visual FoxPro con facturación, inventario, cuentas por cobrar y por pagar, y contabilidad. Las estaciones de trabajo no tocan la base de datos; todo pasa por un servicio de Windows central, que exige un permiso por cada operación.
status: development
role: Arquitectura y desarrollo
stack: [C#, .NET 10, Avalonia, MVVM, ASP.NET Core, EF Core, PostgreSQL 17, xUnit, Testcontainers]
highlights:
  - Asistente de puesta en marcha que configura empresa, sucursal, estación y administrador.
  - Facturas al contado o a crédito, con o sin NCF, con PDF y recibo en impresora térmica de 80 mm por red o USB. El total en vivo lo calcula el servicio con el mismo código que la emisión.
  - Kárdex de inventario con movimientos inmutables, costo promedio y reversa; cuentas por cobrar y control de secuencias NCF.
  - Roles y permisos por acción, con seis roles de fábrica y una matriz editable de trece módulos por cuatro acciones (ver, crear, editar y anular). Cada endpoint declara el permiso que exige.
  - Usuarios administrados desde la aplicación, con rol, sucursal asignada, desactivación y reactivación, y restablecimiento de contraseña con motivo obligatorio y aviso al afectado.
  - Rastro de accesos escrito por la propia base de datos. Un cambio de rol, permiso, contraseña o estación queda en la bitácora aunque se haga por SQL.
  - Un instalador .exe crea la base de datos, migra, crea un rol de permisos mínimos y registra el servicio.
  - Bitácora de seguridad, bloqueo por intentos fallidos, contraseñas temporales que caducan y secreto de estación protegido con DPAPI.
  - Herramienta de recuperación de acceso por línea de comandos, con registro de quién la usó.
metrics:
  - { value: '867', label: 'pruebas automatizadas' }
  - { value: '6', label: 'proyectos en Clean Architecture' }
  - { value: '0', label: 'warnings permitidos en el build' }
featured: true
order: 3
---

## Arquitectura

La solución sigue Clean Architecture en seis proyectos: Domain, Application, Infrastructure, Service, Contracts y Client. Unas pruebas de arquitectura comprueban que ninguna capa dependa de otra que no le corresponde, así que la regla no se rompe por descuido.

Las pruebas de infraestructura levantan un PostgreSQL real con Testcontainers en lugar de usar un sustituto en memoria. El build trata los warnings como errores y pasa por SonarAnalyzer.

## Permisos y seguridad

El servicio comprueba el permiso en cada petición y lee el rol de la base cada vez, así que estrechar un rol surte efecto en la petición siguiente. Lo que el cliente oculta o bloquea en pantalla es solo una cortesía. Una prueba compara la tabla de endpoints y permisos con los metadatos reales de enrutamiento, y cada rol de fábrica se prueba contra los endpoints sobre HTTP.

El trabajo entra por pull requests, por pasos del plan. Cada uno pasa una revisión de seguridad antes de fusionarse. Los hallazgos se corrigen con una prueba que los deja fijados, y lo que se acepta como deuda queda escrito en el propio pull request.

**Siguiente fase:** facturación electrónica (e-CF) con firma del XML mediante certificado PKCS#12, guardado solo en el servidor, y una cola de envío a la DGII con reintentos.
