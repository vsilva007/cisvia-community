# Seguridad

Esta versión preliminar da servicio a un único operador. Mantén el servicio en local durante la evaluación. Para una instalación accesible mediante HTTPS, genera secretos exclusivos y activa la cookie segura. Custodia las copias, la configuración privada y el material de firma Android.

Comunica posibles vulnerabilidades al mantenedor por el mismo canal privado por el que recibiste esta edición. Si el repositorio público habilita GitHub Private Vulnerability Reporting, utiliza la pestaña Security y Report a vulnerability. Indica versión, componente e impacto y utiliza datos sintéticos. El mantenedor debe habilitar y verificar ese canal al publicar.

El historial de los proyectos de origen queda bajo control del operador. Si una instalación utilizó credenciales, claves cartográficas, tokens de integración o secretos de sesión antiguos, corresponde al titular rotarlos en sus sistemas y revocar las sesiones asociadas. El nuevo bootstrap genera valores independientes. La API heredada Play 2.6 requiere modernización antes del uso con datos reales. El [informe OSV del servidor](inventory/server-advisories.json) identifica las versiones de Play, Akka y Logback con avisos pendientes.
