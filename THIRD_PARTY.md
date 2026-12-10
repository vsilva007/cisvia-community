# Procedencia y avisos

El titular autorizó el 10 de diciembre de 2026 la redistribución del código propio de Cisvia bajo AGPL-3.0. La selección incluye el cliente web, la API, el cliente Android y los recursos de identidad del producto. Las migraciones se reutilizan como código. Los datos de ejemplo y el calendario por conductor se han escrito para esta edición. La marca identifica el proyecto original.

| Componente incluido | Procedencia y avisos |
| --- | --- |
| Estilos derivados de Gentelella | [Aviso MIT de Colorlib](deploy/licenses/Gentelella.txt). |
| Gradle Wrapper | [Gradle y avisos incluidos por el distribuidor](deploy/licenses/Gradle.txt). La distribución descargada se verifica por SHA-256. |
| Font Awesome Free 5 | [Licencias de código, iconos y fuentes](deploy/licenses/FontAwesome.txt). |
| Material Design Icons, PrimeIcons y Bootstrap | Se obtienen mediante npm en las versiones de `web/package-lock.json`. Sus avisos se entregan con la web. |
| API de transacciones Java | Implementación de Apache Geronimo. Se incluyen su [licencia](deploy/licenses/geronimo-jta-LICENSE) y su [aviso](deploy/licenses/geronimo-jta-NOTICE). |
| Dependencias JVM, Android e imágenes de contenedor | Las coordenadas de construcción están en `server/build.sbt`, `server/dependencies.sbt`, `android/app/build.gradle` y `deploy/`. Los JAR conservan sus avisos dentro de sus archivos. |

Consulta los inventarios de la compilación de referencia en [web (CycloneDX)](inventory/web.cdx.json), [JAR del ZIP Play](inventory/server.json) y [dependencias Android](inventory/android.txt). Una lista de licencias vacía en el inventario JVM indica que el descriptor Ivy carecía de esa información. Las [imágenes base](inventory/images.json) se fijan por digest. La CI vuelve a inventariar las imágenes de cada construcción y el contenedor de la API incluye las huellas de sus JAR en `/usr/share/doc/cisvia/jars.sha256`. La licencia del proyecto cubre las aportaciones propias. Las licencias de las bibliotecas y las imágenes base se consultan en los avisos y en los inventarios de esa compilación.
