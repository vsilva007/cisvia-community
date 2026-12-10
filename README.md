<p align="center">
  <img src="web/src/favicon.svg" width="64" height="64" alt="">
</p>
<h1 align="center">Cisvia Community</h1>
<p align="center">
  <strong>Del pedido a la entrega, en tu propia infraestructura.</strong><br>
  La oficina planifica las cargas y asigna conductores. En ruta, cada conductor registra entregas e incidencias.
</p>
<p align="center">
  <a href="#arranque-local">Instalar</a> ·
  <a href="#probar-una-entrega">Probar una entrega</a> ·
  <a href="#componentes">Explorar los componentes</a> ·
  <a href="docs/validacion.md">Ver la validación</a>
</p>

![Ficha del pedido de ejemplo EJ-PED-01 con su terminal de carga, destino, producto y horario de entrega.](docs/pedido-demo.png)

Esta edición preliminar está pensada para evaluar la operativa de **una distribuidora por instalación**. Cada operador administra su base de datos y puede compilar la web y el servidor desde las fuentes. El autohospedaje funciona sin tokens ni suscripciones.

## Arranque local

Necesitas Docker con Compose v2, Python 3 y conexión a Internet para la primera compilación. Desde la raíz del repositorio, genera los secretos de la instalación, arranca los servicios y crea la cuenta de oficina.

```sh
python3 tools/manage.py init
docker compose up --build --wait
python3 tools/manage.py admin --login oficina
```

Abre [Cisvia en localhost:8080](http://localhost:8080) e inicia sesión como `oficina` con la contraseña que acabas de elegir.

Los secretos se guardan en `.env` y los datos en el volumen de PostgreSQL. Para detener los servicios y conservar los datos, ejecuta `docker compose down`.

## Probar una entrega

La demo opcional prepara un pedido de **1.000 unidades** con su cliente, destino, proveedor, terminal, producto y orden de carga. También crea una planificación para hoy y una cuenta de conducción. Elige su contraseña al ejecutar este comando.

```sh
python3 tools/manage.py demo --login conductor
```

| Sesión | Qué hacer |
| --- | --- |
| **1 · Oficina** | Localiza el pedido `EJ-PED-01` y su planificación `EJ-PLAN`. |
| **2 · Conductor** | Abre otra sesión en una ventana privada. Entra como `conductor`, acepta la planificación y registra la carga y la descarga. |
| **3 · Oficina** | Vuelve a la primera sesión, confirma las cantidades y comprueba que el pedido queda cerrado. |

Los nombres y las coordenadas son ficticios. Puedes completar el recorrido sin activar mapas comerciales ni servicios externos.

## Componentes

| Componente | Tecnología | Función |
| --- | --- | --- |
| [Web](web/) | Angular 21 | Pedidos, incidencias y calendario por conductor desde escritorio o móvil. |
| [API](server/) | Play 2.6 · Java 8 · sbt | Sirve la API bajo `/backend/` en el mismo origen que la web. |
| [Base de datos](server/conf/evolutions/default/) | PostgreSQL 17 | Las migraciones crean el esquema a partir de una base vacía. |
| [Android](android/) | Cliente experimental | Permite al conductor aceptar el trabajo y completar las tareas en ruta. Probado en un emulador Android 15 (API 35) con la API real. |

<details>
<summary><strong>Compilar y probar el cliente Android</strong></summary>

Con JDK 17 y el SDK de Android instalados, ejecuta el siguiente comando desde `android/`.

```sh
./gradlew assembleDebug testDebugUnitTest
```

El emulador accede a la API en `http://10.0.2.2:8080/backend/`. Para distribuir el cliente, configura la URL HTTPS del operador y firma la aplicación con una clave propia.

</details>

La API y sus bibliotecas requieren una actualización antes de usar datos reales. Los conectores privados de importación, telemetría y exportación sectorial quedan fuera de esta edición. Consulta las [pruebas realizadas y los pendientes para producción](docs/validacion.md).

## Administración

### Recuperar una cuenta

Desde el host del operador, elige una contraseña nueva. El cambio revoca las sesiones de esa cuenta y también permite recuperar el acceso de cuentas importadas con el formato de contraseña antiguo.

```sh
python3 tools/manage.py password --login oficina
```

### Copia y restauración

**En la instalación de origen**, crea una copia y guarda tanto el archivo como los secretos de la instalación en almacenamiento privado.

```sh
umask 077
docker compose exec -T db pg_dump -U cisvia -d cisvia --format=custom --no-owner > cisvia.dump
```

**En la instalación de recuperación**, parte de otra copia del código y de un proyecto Compose con un volumen nuevo. Coloca `cisvia.dump` en la raíz de esa copia, genera su configuración y restaura los datos.

```sh
python3 tools/manage.py init
docker compose -p cisvia-recuperacion up -d --wait db
docker compose -p cisvia-recuperacion exec -T db pg_restore -U cisvia -d cisvia --exit-on-error --single-transaction --no-owner < cisvia.dump
WEB_PORT=8081 docker compose -p cisvia-recuperacion up -d --build --wait
```

La instancia recuperada estará disponible en [localhost:8081](http://localhost:8081).

### Acceso mediante proxy

Por defecto, el puerto publicado solo escucha en la interfaz local. Si utilizas un proxy HTTPS, configura el dominio en `APPLICATION_HOST` y activa `SESSION_SECURE=true` en `.env`.

## Código y mantenimiento

El código propio se distribuye bajo la [licencia AGPL-3.0-only](LICENSE). Desde el pie de página de la web puedes descargar las fuentes de la versión desplegada. Las dependencias conservan sus propias licencias.

[Guía de contribución](CONTRIBUTING.md) · [Política de seguridad](SECURITY.md) · [Avisos de terceros](THIRD_PARTY.md)
