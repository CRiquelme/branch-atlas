# Formato consistente con Prettier

Prettier es el formateador del repositorio. Se fijan versiones exactas de Prettier, ESLint Config
Prettier y lint-staged para que el formato y el hook de pre-commit sean reproducibles.

La configuración de Prettier conserva sus valores predeterminados salvo `singleQuote: true` y
`printWidth: 100`. ESLint Config Prettier se aplica al final de la configuración flat para desactivar
reglas incompatibles. El hook existente conserva Gitleaks y el escáner de privacidad, y lint-staged
verifica únicamente archivos preparados.

`format:check` forma parte de `ci:local`. Se excluyen lockfiles, dependencias, artefactos de build,
reportes y salidas de pruebas, además de snapshots visuales, para mantenerlos intactos durante el
formato general. VS Code guarda archivos con formato y recomienda la extensión oficial de Prettier.
