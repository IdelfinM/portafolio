---
title: DriveBetter
tagline: Finanzas personales para parejas y hogares, con motor fiscal dominicano, modo sin conexión y un asistente con IA.
summary: App móvil de finanzas compartidas que funciona sin conexión, con una API en Laravel desplegada en Docker. La API calcula el salario neto según las reglas de la República Dominicana (SFS, AFP e ISR progresivo), y un asistente con Claude propone los movimientos dichos en lenguaje natural sin guardar nada por su cuenta.
status: production
role: Desarrollo full-stack, móvil y despliegue
stack: [Laravel 13, PHP 8.4, Sanctum, MariaDB, Docker Compose, GitHub Actions, Claude API, Ionic 9, Angular 20, Capacitor 8, Kotlin, RxJS, PHPUnit]
highlights:
  - Salario neto semanal, quincenal o mensual, con incentivos en seis frecuencias, descuentos de SFS y AFP, dependientes y deducciones personalizadas.
  - ISR con escala progresiva anual leída de la base de datos por año, nunca escrita en el código, y advertencias explícitas en lugar de resultados silenciosamente incorrectos.
  - Funciona sin conexión. Las altas, ediciones y borrados se encolan en el teléfono y se sincronizan al volver la red, sin duplicar nada.
  - Hogares compartidos, presupuestos por categoría, pagos recurrentes con avisos en el teléfono y listas de compras que terminan en un solo gasto con la foto de la factura.
  - Asistente con Claude Haiku 5.5 que prepara ingresos y gastos dichos en lenguaje natural y contesta consultas sobre los números del usuario. Nunca guarda nada sin confirmación.
  - Cuenta confirmada por correo con códigos de 6 dígitos de los que solo se guarda el HMAC. Caducan a los 15 minutos y se anulan al quinto intento fallido.
  - API en tres contenedores Docker. Cada cambio en la rama principal pasa las pruebas y se despliega solo, con un respaldo cifrado antes de migrar.
  - Funciones de Android (AppFunctions) y enlaces directos para registrar un gasto desde el asistente del sistema sin abrir la app.
metrics:
  - { value: '226', label: 'pruebas de la API' }
  - { value: '245', label: 'pruebas de la app' }
  - { value: '3', label: 'contenedores en producción' }
order: 4
---

## Diseño del cálculo

Las tasas de SFS y AFP y la escala del ISR viven en tablas versionadas por año, así que un cambio de la ley es un registro nuevo y no un despliegue. Los factores de conversión entre frecuencias tienen una sola fuente de verdad, y el catálogo fiscal se cachea para no consultarlo varias veces en cada cálculo.

## Sin conexión primero

Cada movimiento lleva un identificador que genera el teléfono, así que reenviarlo no lo duplica. La foto de la factura viaja en el mismo JSON del gasto, por eso también funciona con la cola sin conexión. Las listas de compras y sus artículos usan el mismo criterio y suben en un solo lote cuando vuelve la red.

## Despliegue

La API corre en tres contenedores (PHP-FPM, nginx y MariaDB) detrás del proxy inverso del servidor, bajo una subruta de un dominio que ya servía otra aplicación. El servidor está en una red privada, así que el despliegue lo ejecuta un runner auto-hospedado que solo abre conexiones salientes. Ese runner no tiene privilegios generales. Lo único que puede ejecutar como administrador es el script de despliegue instalado.
