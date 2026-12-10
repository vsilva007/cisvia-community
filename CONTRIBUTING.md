# Contribuir

Trabaja sobre una rama de esta edición. Describe el cambio, el recorrido funcional afectado y cómo lo probaste. Utiliza datos creados para las pruebas. Indica la procedencia y la licencia de cualquier archivo o dependencia nueva. Envía únicamente contenido que puedas aportar bajo la licencia del proyecto.

- Web: desde `web/`, ejecuta `npm ci`, `npm run lint`, `npm run test:ci` y `npm run build`. Los tests de navegador necesitan Chrome.
- Android: desde `android/`, usa JDK 17 y ejecuta `./gradlew testDebugUnitTest assembleDebug`.
- Servidor y base: la construcción de Compose ejecuta las pruebas del servidor y empaqueta Play. Comprueba el arranque en una instancia nueva y el recorrido sintético descrito en el README.

En un stack de pruebas recién creado, `python3 tools/smoke.py` crea dos credenciales efímeras y verifica el cierre de un pedido por HTTP. Con `CISVIA_SMOKE_WEB=http://127.0.0.1:8080`, la misma prueba abre Chrome y consulta la ficha. Esta variante requiere haber ejecutado `npm ci` en `web/`.

Antes de etiquetar una entrega, revisa los inventarios de dependencias y los resultados de seguridad, ensaya una restauración en una base vacía y registra las limitaciones de la versión. Incluye cambios de esquema en una evolución numerada.
