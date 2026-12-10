# Validación de la edición comunitaria

Comprobaciones locales del 10 de diciembre de 2026 sobre datos sintéticos. El objetivo de esta versión es evaluar una instalación de una sola distribuidora.

| Comprobación | Evidencia |
| --- | --- |
| Instalación desde Git | Docker Compose construyó la web y la API desde un clon de la etiqueta, inicializó un volumen de PostgreSQL vacío y confirmó la salud de los tres servicios. |
| Instalación de datos | Play aplicado sobre PostgreSQL 17 vacío, 30 evoluciones. El administrador se crea durante la instalación. La demo opcional crea cuentas y relaciones con identificadores propios. |
| Circuito de negocio | Dos sesiones HTTP independientes. Oficina y conductor acceden con permisos distintos. El conductor acepta su planificación, registra una incidencia y completa carga y descarga. La oficina confirma ambas cantidades y el pedido queda completado. |
| Interfaz | Inicio de sesión en Chrome y consulta de la ficha del pedido sintético a través del proxy. |
| Android | APK de depuración, seis pruebas unitarias y prueba instrumentada en emulador API 35. El cliente Retrofit real inició sesión, aceptó el trabajo, registró la incidencia, completó las dos tareas y cerró sesión. |
| Recuperación | Copia lógica con `pg_dump` y restauración transaccional sobre otra base vacía. La copia restaurada contenía un pedido cerrado, sus dos tareas completadas y una incidencia. |
| Fuentes | El enlace de la web entregó los mismos 1.079 archivos, contenidos y permisos de ejecución que Git. Gitleaks revisó el historial y las fuentes descargadas. Se contrastaron también las capas de aplicación de ambas imágenes y el APK de depuración con 233.029 identificadores y las credenciales de referencia del entorno privado. Las comprobaciones dieron cero coincidencias. |
| Dependencias web | Inventario CycloneDX con las versiones bloqueadas. Se actualizó jsPDF a 4.2.1. La consulta `npm audit --omit=dev` devolvió cero avisos en esta fecha. |
| Compilación y pruebas | 154 pruebas web en Chrome, lint web, tres pruebas del servidor y construcción de la distribución Play. |
| Dependencias del servidor | El [inventario del paquete](../inventory/server.json) recoge los JAR con su SHA-256. OSV identificó 12 avisos distintos en 5 de las 98 bibliotecas Maven consultadas. El [detalle por versión](../inventory/server-advisories.json) comprende Play, Akka y Logback. La consulta identifica coincidencias de versión. La exposición de cada ruta requiere evaluación adicional. |

## Qué falta para producción

- Modernizar Play 2.6, sbt, Java y las bibliotecas JVM asociadas. Comprobar el inventario y los avisos de seguridad en cada actualización. La comprobación de npm cubre la web.
- La restauración ensayada parte de la edición comunitaria. Para importar una instalación privada, probar por separado sus migraciones, las equivalencias de datos y el restablecimiento de cuentas.
- El titular debe revisar y rotar las claves históricas de sus instalaciones y proveedores, definir quién atiende las notificaciones de seguridad y habilitar ese canal antes de un lanzamiento público.
- La prueba local cubre un operador. El alojamiento de varias distribuidoras en la misma instancia requiere otro modelo de aislamiento.
