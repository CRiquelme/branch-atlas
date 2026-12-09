# 010 - UI guiada por Doop via docs/diseno + tokens unicos

## Decisión

UI guiada por Doop via docs/diseno + tokens unicos.

La referencia visual de la interfaz se documenta en `docs/diseno/` como fuente de verdad para UI: un tema con tokens (color, tipografía, espaciado y radios) y un catálogo de pantallas, componentes y estados. La implementación de UI consume esos tokens en lugar de valores sueltos.

## Alcance

- `docs/diseno/tema.ts` define los tokens del tema.
- `docs/diseno/pantallas-y-componentes.md` documenta pantallas, componentes y estados extraídos de la referencia de diseño.
- No se copia HTML/CSS exportado de la herramienta de diseño.
- Las decisiones de producto no confirmadas no se convierten en compromisos por esta extracción.

## Consecuencias

Las tareas de UI siguientes deben basarse en `docs/diseno/` y en los tokens del tema. Los cambios de diseño se registran actualizando estos documentos, no mediante estilos aislados sin trazabilidad.
