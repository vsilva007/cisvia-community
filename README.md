# Cisvia Community

Plataforma autohospedada para la operativa de una distribuidora. La oficina registra pedidos, vincula órdenes de carga, asigna conductores y consulta entregas e incidencias. Cada operador instala su propia base de datos. La web y el servidor se distribuyen con el código necesario para compilarlos. El autohospedaje es independiente de cualquier token o suscripción.

## Arranque local

Requisitos: Docker con Compose v2, Python 3 y conexión para la primera compilación. Ejecuta desde la raíz de este repositorio.

```sh
python3 tools/manage.py init
docker compose up --build --wait
python3 tools/manage.py admin --login oficina
```

Abre http://localhost:8080 e inicia sesión con la contraseña que acabas de elegir. La API se sirve en el mismo origen bajo `/backend/`. La base de datos permanece en el volumen de Compose. `docker compose down` detiene el servicio y conserva el volumen. `.env` es exclusivo de la instalación y contiene los secretos generados.

## Probar una entrega

```sh
python3 tools/manage.py demo --login conductor
```

La demo es opcional. Inserta un cliente, un destino, un proveedor, una terminal, un producto, un pedido de 1.000 unidades, una orden de carga y una planificación para hoy con dos tareas. Las coordenadas y nombres ilustran la operativa. La cuenta de conducción utiliza la contraseña elegida durante el alta. Entra como oficina para localizar `EJ-PED-01` y `EJ-PLAN`. En otra sesión, entra como conductor, acepta la planificación y registra la carga y la descarga. Desde la oficina puedes revisar las cantidades y el cierre. Los mapas comerciales son opcionales. La edición comunitaria funciona sin servicios externos. Los conectores privados de importación, telemetría y exportación sectorial quedan fuera de esta versión.

![Ficha de un pedido de la demo sintética](docs/pedido-demo.png)

## Recuperar una cuenta

Desde el host del operador, ejecuta `python3 tools/manage.py password --login oficina` para elegir una contraseña nueva y revocar las sesiones de esa cuenta. Este procedimiento permite recuperar el acceso de una cuenta importada que conserve el formato de contraseña antiguo.

## Copia y restauración

Guarda el archivo y los secretos de la instalación en almacenamiento privado. La restauración está pensada para **otro proyecto Compose con un volumen nuevo**. Primero crea una configuración con `tools/manage.py init` en la copia del código.

```sh
umask 077
docker compose exec -T db pg_dump -U cisvia -d cisvia --format=custom --no-owner > cisvia.dump
docker compose -p cisvia-recuperacion up -d --wait db
docker compose -p cisvia-recuperacion exec -T db pg_restore -U cisvia -d cisvia --exit-on-error --single-transaction --no-owner < cisvia.dump
WEB_PORT=8081 docker compose -p cisvia-recuperacion up -d --build --wait
```

## Componentes y límites de esta edición

| Componente | Alcance |
| --- | --- |
| Web | Angular 21, calendario por conductor, navegador de escritorio y web móvil. |
| API | Play 2.6, Java 8 y sbt. La actualización del servidor y sus bibliotecas sigue pendiente. Esta edición preliminar está destinada a evaluación local. |
| Datos | PostgreSQL 17. Las migraciones crean el esquema a partir de una base vacía. Las cuentas procedentes de sistemas con cifrado reversible requieren restablecer sus contraseñas. |
| Android | Cliente experimental. Probado con la API real en un emulador Android 15 (API 35). Desde `android/`, con JDK 17 y el SDK Android instalado, ejecuta `./gradlew assembleDebug testDebugUnitTest`. El emulador utiliza `http://10.0.2.2:8080/backend/`. Una variante de distribución requiere HTTPS, la URL del operador y firma propia. |
| Operación | Un operador por instalación. Para un proxy HTTPS, configura el dominio y `SESSION_SECURE=true` en `.env`. El puerto publicado por defecto escucha en loopback. |

## Código y mantenimiento

El código propio se ofrece bajo [AGPL-3.0-only](LICENSE). La web empaquetada ofrece el archivo de fuentes de la versión desplegada en su pie de página. Las dependencias conservan sus condiciones. Consulta los [avisos de terceros](THIRD_PARTY.md), la [guía de contribución](CONTRIBUTING.md) y la [política de seguridad](SECURITY.md).

Las [comprobaciones de esta edición](docs/validacion.md) recogen los recorridos probados y el trabajo pendiente para producción.
