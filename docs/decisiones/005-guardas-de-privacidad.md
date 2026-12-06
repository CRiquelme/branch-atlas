# Guardas de privacidad en el repositorio

## Decisión

Los títulos, descripciones y comentarios de GitHub no incluyen nombres de tareas ni identificadores internos. El comentario de `ci:local` contiene únicamente el SHA, el resultado y la duración.

Los hooks de pre-commit y pre-push, además de `ci:local`, ejecutan las reglas privadas de gitleaks y el detector de patrones del repositorio. Los ejemplos de detección se construyen como datos ficticios y verifican también un caso limpio.

## Consecuencias

Los archivos de planificación permanecen fuera del repositorio. Las pruebas usan identificadores generados durante la ejecución y los documentos históricos usan marcadores genéricos cuando describen rutas o referencias locales.
