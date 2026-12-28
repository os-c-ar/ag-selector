# Historial de desarrollo – Chat de Copilot (AG_SELECTOR)

> Registro narrativo de las solicitudes y cambios realizados en esta conversación,
> de la más antigua a la más reciente. Se actualiza manualmente al cierre de cada
> tanda de cambios relevante (ver sección **"Cómo se mantiene actualizado"** al final).
> Desde 2026-12-02, cada entrada indica además con qué **LLM/asistente** se trabajó
> (campo **LLM:** al inicio de la entrada), ya que las sesiones pueden alternar entre
> distintos modelos o herramientas.

---

## 2026-10-22 10:46 — Rediseño de la pestaña "Costeo Agitador" según CA_NNN_26_PRESUPUESTO.xlsx

**Solicitud:** revisar `FILES/CA_NNN_26_PRESUPUESTO.xlsx` y reorganizar la pestaña "Costeo Agitador"
con una configuración y campos de entrada similares, estética parecida, y posibilidad de descargar
el presupuesto final en un Excel casi idéntico al de referencia.

**Análisis realizado:**
- Se extrajo y analizó el XML interno del `.xlsx` de referencia (hojas **Presupuesto**, **Ingeniería**
  y **Rev**) para identificar campos, fórmulas, colores de relleno y formatos numéricos.
- Se confirmó que la hoja **Presupuesto** es la plantilla de costeo activa (encabezado, tabla de
  materiales, tabla de servicios/ingeniería, totales); **Ingeniería** es una calculadora auxiliar de
  tarifas por hora; **Rev** es solo un log de revisiones.

**Cambios implementados:**
- Reescritura completa de `costeo.js`: nuevo modelo de datos editable (`_cstState.materiales` /
  `_cstState.servicios`), filas que se pueden **agregar/editar/eliminar** libremente, motor de
  cálculo que replica exactamente las fórmulas de la hoja de referencia (validado contra los
  subtotales originales: 8.808.000 / 12.582.857,14 / 14.992.137,14).
- Rediseño de la sección `page4` en `index.html`: encabezado (Aplicación, Diligenció, Modelo, Fecha,
  Notas 1-3, Cotización/Pedido, Cantidad, TAG, Dólar hoy), tabla de materiales, tabla de servicios e
  ingeniería, y bloque de totales (imprevistos, gastos financieros, administrativos, comisión,
  pólizas, empaque, transporte, TOTAL/UNITARIO COP y USD).
- Nuevos estilos en `styles.css` para las secciones de materiales (azul), ingeniería (verde) y
  totales, reutilizando la paleta ya existente en la app.
- Exportación a Excel: función `exportCosteoToExcel()` usando **ExcelJS** (cargado on-demand desde
  CDN, mismo patrón que las demás exportaciones del proyecto) para generar un `.xlsx` con la misma
  estructura, colores por sección y **fórmulas reales de Excel** (no solo valores).
- Se corrigió un bug de caché de fórmulas: los valores "result" cacheados para las celdas con
  fórmula se tomaban de los campos ya formateados en pantalla (con separador de miles), lo que
  producía resultados truncados. Se introdujo un snapshot numérico interno (`_cstComputed`) para
  que la exportación use los números exactos, no el texto formateado.

**Validación:** pruebas en navegador (Playwright) sin errores de consola: cálculos por defecto
coinciden con la referencia, alta/baja de filas, exportación a `.xlsx` verificada extrayendo y
comparando el XML resultante, guardado/restauración de un registro de historial.

---

## 2026-10-22 11:38 — Corrección: los materiales deben usar la Base de Partes de costeo

**Solicitud:** la adición y edición de materiales (y su precio) debía seguir haciéndose contra la
**Base de Partes** (categoría → código → precio), tal como funcionaba antes del rediseño; esto se
había perdido en la reescritura.

**Cambios implementados:**
- Se reincorporó en cada fila de materiales el selector de **Categoría** (Motoreductor, Propelas,
  Acople bridado/directo, Eje tubular/macizo, Pletinas, Pernos, Placa, Otros, No aplica) y de
  **Código**, alimentado dinámicamente desde `NFS_COSTEO_DB` (`costeo_db.js`).
- Al elegir un código del catálogo se autocompletan Descripción y Unitario con el precio de la base
  de partes (los campos siguen siendo editables para ajustes puntuales).
- Casos especiales replicados del comportamiento original: **Placa** usa $50.000 por defecto si no
  hay código específico elegido; **No aplica** fuerza precio $0 y bloquea los campos; **Otros**
  habilita código/descripción/precio totalmente libres.
- Se restauró el indicador de **Estado** (✔ Válido / ⚠ No encontrado / Manual / Libre / N/A).
- Se corrigió un bug introducido en el primer intento: el campo `codigo` (texto) se estaba
  convirtiendo con un parser numérico, perdiendo el valor seleccionado.

---

## 2026-10-22 11:51 — Eliminación de columnas de verificación (etapa de ejecución, no de presupuesto)

**Solicitud:** las columnas QTY verif., Unitario verif., Parcial verif. y Diferencia pertenecen a la
etapa de ejecución del pedido, no a la etapa de presupuesto; deben eliminarse.

**Cambios implementados:**
- Se quitaron esas 4 columnas de la tabla de materiales en `index.html`, `costeo.js` (render de
  filas, cálculo, restauración de registros) y en la exportación a Excel (la columna
  "Comentarios" se recorrió para ocupar el lugar inmediato tras "Valor parcial").
- Ajuste del ancho mínimo de la tabla en `styles.css` acorde a las columnas restantes.
- Validado: los totales por defecto siguen coincidiendo con la referencia, catálogo y exportación
  siguen funcionando sin errores.

---

## 2026-10-22 12:16 — Color de la etiqueta "Consideraciones técnicas particulares - Internas"

**Solicitud:** esa etiqueta estaba en naranja/marrón (clase especial para contenido interno) y debía
quedar en el mismo azul que las demás secciones.

**Cambios implementados:**
- Se quitó la clase `section-title-internal` del `<h2>` correspondiente en `index.html` (hereda el
  azul estándar de `.section-title`).
- Se eliminó la regla CSS `.section-title-internal` en `styles.css` por quedar sin uso.

---

## 2026-10-22 12:18 — Intercambio de orden de las secciones de consideraciones técnicas

**Solicitud:** intercambiar el orden de "Para el cliente en oferta" e "Internas" (y sus campos).

**Cambios implementados:**
- Se invirtió el orden de los dos bloques `<section class="card">` en `index.html`: ahora
  "Internas" aparece primero y "Para el cliente en oferta" después.

---

## 2026-10-22 12:20 — Resaltado de la etiqueta "Para el cliente en oferta"

**Solicitud:** la etiqueta "Para el cliente en oferta" debía resaltar con un naranja llamativo, y el
texto "PARA EL CLIENTE EN OFERTA" debía verse más grande, en negrita y en un color contrastante.

**Cambios implementados:**
- Nueva clase `.section-title-highlight` (banner naranja) y `.section-title-highlight-text`
  (texto más grande, negrita, color contrastante) aplicadas al `<h2>` de esa sección.

---

## 2026-10-22 12:23 — Revisión de diseño y recomendaciones

**Solicitud:** opinión sobre si el resultado cumple el objetivo de dejar claro que esos comentarios
van al cliente, y recomendaciones.

**Observaciones entregadas:**
1. El naranja ya se usa en el resto de la app como "advertencia" (estados `cst-status-warn`, campos
   resaltados en costeo); podía generar una leve ambigüedad semántica.
2. No depender solo del color (accesibilidad / daltonismo).
3. Riesgo de bajo contraste del texto amarillo si cae sobre la zona más clara del degradado.

**Recomendaciones propuestas:** iconos distintivos (🔒 interno / 📤 cliente), una frase explicativa
bajo cada título, reforzar el contraste del texto resaltado, y —como alternativa opcional si
preocupaba el choque con "naranja = advertencia"— usar un verde institucional en vez de naranja.

---

## 2026-10-22 12:26 — Implementación de las recomendaciones (parte 1)

**Solicitud:** proceder con las recomendaciones.

**Cambios implementados:**
- Icono 🔒 antepuesto al título "...INTERNAS" e icono 📤 al título "...PARA EL CLIENTE EN OFERTA".
- Párrafo `.section-note` bajo cada título explicando su alcance ("Uso interno: no se envían al
  cliente..." / "Se incluyen tal cual en el documento de oferta...").
- `text-shadow` sutil en `.section-title-highlight-text` para mantener legibilidad del texto
  resaltado independientemente de en qué punto del degradado caiga.

---

## 2026-10-22 12:31 — Implementación de las recomendaciones (parte 2): verde institucional

**Solicitud:** el usuario notó que la alternativa de cambiar el naranja por un verde institucional no
se había aplicado (se había presentado como opción, no como cambio firme). Tras confirmar mediante
una pregunta directa, se solicitó aplicar el verde.

**Cambios implementados:**
- `.section-title-highlight` ahora usa un degradado verde institucional
  (`#166534 → #22c55e`) en vez de naranja, evitando el choque semántico con "naranja = advertencia"
  usado en el resto de la app. Se conservan el icono 📤, el texto resaltado en amarillo con
  `text-shadow`, y la frase explicativa.

---

## 2026-10-22 12:31 — Creación de este historial

**Solicitud:** crear un archivo en `FILES/` con el historial más completo de este chat, y evaluar
cómo mantenerlo actualizado a medida que avance el proceso.

**Cambio implementado:** este mismo archivo (`FILES/Historial_Chat_Desarrollo.md`).

---

## 2026-10-22 12:34 — Trazabilidad técnica vía git commit

**Solicitud:** proceder con la alternativa complementaria propuesta anteriormente: confirmar
(`git commit`) los cambios de este chat con mensajes descriptivos, para tener un historial técnico
verificable vía `git log` independiente de la conversación.

**Cambios implementados:**
- Se dividieron los cambios acumulados en 3 commits lógicos (separando hunks por tema, no solo por
  archivo, incluso dentro de `index.html` y `styles.css` que mezclaban ambos temas):
  1. `8652635` — Costeo Agitador: rediseño basado en hoja Presupuesto, catálogo de partes y
     exportación a Excel (`costeo.js`, `records.js`, y los fragmentos de `index.html`/`styles.css`
     correspondientes a la pestaña de costeo).
  2. `fbd38e7` — Consideraciones técnicas: reordena secciones y destaca la de cliente en oferta
     (fragmentos de `index.html`/`styles.css` correspondientes a esas dos secciones).
  3. `c7dc084` — docs: agrega este historial narrativo.
- `FILES/CA_NNN_26_PRESUPUESTO.xlsx` (el archivo de referencia que ya existía en la carpeta antes de
  este chat) quedó **sin confirmar** (untracked); no es un cambio hecho en esta conversación, así que
  no se incluyó en los commits salvo que se pida explícitamente.
- Los 3 commits quedaron en la rama `main` local, **adelante de `origin/main`** (no se hizo `git
  push`); si se desea publicarlos al remoto, debe solicitarse explícitamente.

---

## 2026-10-22 13:42 — Se incluye el archivo de referencia y se publica a origin/main

**Solicitud:** incluir `FILES/CA_NNN_26_PRESUPUESTO.xlsx` en el repositorio y hacer `git push`.

**Cambios implementados:**
- Commit `d292ddf` — agrega `FILES/CA_NNN_26_PRESUPUESTO.xlsx` (plantilla original de presupuesto
  usada como base para el rediseño de la pestaña Costeo Agitador).
- `git push`: los commits locales (incluidos los de esta conversación) quedaron publicados en
  `origin/main` (`https://github.com/os-c-ar/ag-selector`). La rama local queda sincronizada con el
  remoto ("up to date with 'origin/main'").

---

## 2026-10-22 14:01 — Nota sobre el flujo de trabajo para cambios pequeños

El usuario comentó que las respuestas, aunque muy completas, consumen muchos créditos, y preguntó
cómo proceder con cambios pequeños de HTML/CSS sin ese costo. Se acordó: agrupar varios cambios
pequeños en un solo mensaje, aligerar la validación (sin el ciclo completo de Playwright/screenshots
para tweaks puramente visuales) y agrupar tanto los commits de git como las entradas de este
historial por tanda en vez de una por cada micro-cambio.

---

## 2026-10-22 14:31 — Tanda de ajustes pequeños (A-F)

**Solicitud (6 puntos en un solo mensaje, aplicando el flujo acordado arriba):**

- **A.** En "3. SELECCIÓN AGITADOR", renombrar "Número de propelas requeridas (máx.)" a "Número de
  propelas recomendado" y mostrar el valor como entero (redondeado al más cercano).
- **B.** Revisar que no queden labels superpuestos sobre los campos de texto en Costeo Agitador tras
  el punto C.
- **C.** Eliminar los campos Nota 1, Nota 2 y Nota 3 (y sus labels) del encabezado de Costeo Agitador.
- **D.** Crear en Costeo Agitador dos secciones equivalentes a "Consideraciones técnicas
  particulares" (internas / para el cliente), cambiando "TÉCNICAS" por "COMERCIALES".
- **E.** En la tabla "Descripción de materiales": Código tan angosto como Categoría (el desplegable
  nativo sigue mostrando el texto completo al abrir), Descripción amplia, QTY angosta (máx. 2
  cifras), y Unitario con formato de miles igual al de "Valor parcial".
- **F.** Agrupar Cliente, Contacto, Ciudad, Teléfono y Celular del header en un desplegable para no
  ocupar espacio visual permanente.

**Cambios implementados:**
- `calculator.js`: etiqueta y formato (entero) de "Número de propelas recomendado"; cierre por
  clic-afuera/Escape del nuevo desplegable de datos del cliente.
- `index.html`: se quitaron Nota 1/2/3 de Costeo Agitador; nuevas secciones "CONSIDERACIONES
  COMERCIALES PARTICULARES - INTERNAS / PARA EL CLIENTE EN OFERTA" (mismo patrón visual, iconos y
  texto explicativo que las técnicas); encabezado reorganizado con un desplegable
  "👤 Datos del cliente" (reutilizando el mismo componente `<details>` del menú "☰ Opciones") para
  Cliente, Contacto, Ciudad, Teléfono y Celular — Correo y Elaboró siguen visibles.
- `costeo.js`: limpieza de referencias a `cst_nota1/2/3` (listeners, restauración de registros,
  exportación a Excel); inicialización/restauración de las nuevas listas de consideraciones
  comerciales (reutilizando `addComentarioField`/`renderComentariosFromString` de `calculator.js`,
  con ids `cst_comerciales`/`cst_comerciales_internas` para que el guardado genérico por prefijo
  `cst_` las capture automáticamente); columna Unitario de materiales ahora es un campo de texto con
  formato de miles igual a "Valor parcial" en reposo (muestra el número sin formato mientras tiene el
  foco, para edición fácil).
- `styles.css`: anchos de columna de la tabla de materiales (Categoría/Código angostos e iguales,
  Descripción amplia, QTY angosta con spinner nativo oculto para que no tape el dígito); estilos del
  nuevo desplegable "Datos del cliente" reutilizando la apariencia del menú "☰ Opciones".
- Revisión del punto B: se midieron las posiciones de todas las etiquetas/campos del formulario de
  Costeo Agitador en varios anchos de ventana (1260px, 1024px) sin encontrar superposición alguna;
  el ajuste del punto C (menos campos en el encabezado) ya deja el formulario sin ese problema.

**Validación:** sin errores de consola; cálculos (total por defecto 14.992.137, recalculo tras elegir
código de catálogo), alta/baja de filas, consideraciones comerciales (alta de fila + persistencia
vía `gatherSelectionData`), y el nuevo desplegable del header, verificados en navegador.

---

## 2026-10-23 10:18 — Indicador global y panel centralizado de vinculación de bases de datos

**Solicitud:** dado que la app tiene varias bases de datos y la idea es siempre trabajar vinculado a
cada una, se pidió (1) una indicación visual de que **todas** las bases están vinculadas y (2) una
forma de **centralizar** la vinculación, adicional al enlace que ya existe dentro de cada módulo.

**Análisis realizado:** se inventariaron los 6 "módulos tipo base de datos" de la app
(`database.js`/Procesos, `materials.js`, `costeo_db.js`/Partes de costeo, `records.js`/Historial,
`clients.js`, `staff.js`). Cada uno vincula su propio archivo JSON vía File System Access API de
forma **totalmente independiente y silenciosa** (sin visibilidad cruzada), y se detectó que
**Partes de costeo era el único de los 6 que solo usaba `localStorage`** (sin vínculo a archivo),
una inconsistencia frente al resto.

**Cambios implementados:**
- Nuevo archivo `dblink.js`: registro central (`DB_LINK_REGISTRY`) de las 6 bases con su icono,
  nombre, nombre de archivo esperado, función de conexión y función de refresco de UI propias de
  cada módulo (sin duplicar su lógica).
- Badge global siempre visible en el header (`🔗 N/6 vinculadas`, con color verde/amarillo/rojo
  según cuántas estén realmente vinculadas a archivo) — se actualiza automáticamente cada vez que
  cualquier módulo cambia su estado de vínculo.
- Nuevo modal **"Vinculación de bases de datos"**, accesible desde el badge y desde una nueva
  primera opción del menú "☰ Opciones", que lista las 6 bases con su estado individual y un botón
  "Vincular…"/"Re-vincular" por fila (reutiliza las funciones de conexión ya existentes).
- Acción **"Vincular carpeta…"**: un solo diálogo de carpeta (`showDirectoryPicker`) detecta los 6
  archivos por su nombre dentro de la carpeta elegida y los vincula todos de un solo paso.
- `costeo_db.js` (Partes de costeo) ganó soporte de vínculo a archivo igual que los otros 5 módulos
  (handle, escritura write-through, botón "Vincular archivo JSON…" en su propio modal), quedando los
  6 bajo el mismo esquema.

**Validación:** probado en navegador (Playwright): el badge calcula bien el conteo, el panel
centralizado lista las 6 bases y abre correctamente, y Partes de costeo ya muestra su propia barra
de estado de vínculo sin errores de consola.

---

## 2026-10-23 10:33 — Reorganización de las bases de datos en `FILES/DATABASE/` y publicación a GitHub

**Solicitud:** el usuario propuso crear una carpeta específica `DATABASE` para las 6 bases (dentro
de `FILES` o al mismo nivel) y pidió una recomendación crítica antes de proceder.

**Análisis crítico realizado:**
- Se revisó qué referencias de ruta existen realmente en el código: `FILES/logo-nfs.png` y
  `FILES/Fondo.png` están **hardcodeadas** en `index.html`/`styles.css` (deben permanecer en una
  ruta fija); en cambio, ninguna de las 6 bases JSON ni las plantillas `.docx`/`.xlsx` tienen ruta
  fija en el código — solo se abren vía selector de archivo (File System Access API), por lo que
  **se pueden mover libremente sin romper nada**.
- Se verificó que las 6 bases **sí estaban versionadas en git** con historial propio (no eran datos
  puramente locales).
- Comparación anidada (`FILES/DATABASE/`) vs. hermana (`DATABASE/` al mismo nivel que `FILES/`):
  la ventaja decisiva de la opción anidada es que la acción "Vincular carpeta…" recién creada pediría
  permiso de carpeta solo sobre los 6 JSON (principio de menor privilegio), en vez de sobre toda
  `FILES` (que incluye presupuestos de clientes en Excel, plantillas, y el propio historial de
  desarrollo). La opción hermana solo se justificaría si se quisiera dejar de versionar las bases en
  git con una regla `.gitignore` más "limpia" a nivel de raíz — lo cual, dado que es una decisión de
  estrategia y no una limitación técnica, se dejó a elección del usuario.
- **Decisión del usuario:** carpeta anidada `FILES/DATABASE/`, y además dejar de versionar esas 6
  bases en git a partir de este punto (tratarlas como datos operativos mutables).

**Cambios implementados:**
- `git mv` de `database.json`, `materiales.json`, `partes_costeo.json`, `registros.json`,
  `clientes.json` y `elaboradores.json` de `FILES/` a `FILES/DATABASE/` (preservando el historial).
- `.gitignore`: se agregó `FILES/DATABASE/`; `git rm --cached` de los 6 archivos para dejar de
  versionarlos (siguen presentes en disco, solo dejan de registrarse en futuros commits).
- `dblink.js`: la acción de vinculación por carpeta ahora apunta a `DATABASE` y, si el usuario
  selecciona `FILES` por costumbre, detecta automáticamente la subcarpeta `DATABASE` como *fallback*.
- Comentarios de ruta actualizados en `database.js` y `persist.js`; textos de la UI del panel
  centralizado actualizados ("Vincular carpeta DATABASE…").
- Commit `c0c5156` ("Centralizar vinculación de bases de datos y mover JSON a FILES/DATABASE") y
  `git push` a `origin/main` (repositorio `os-c-ar/ag-selector`).

**Validación:** recarga de la app en navegador tras el commit — el logo/fondo (rutas fijas) siguen
cargando bien, el badge y el panel centralizado muestran el texto nuevo correctamente.

---

## 2026-10-23 10:43 — Análisis crítico: ¿ubicar las bases en una carpeta de Google Drive?

**Solicitud:** el usuario preguntó si una carpeta de Google Drive sería una ubicación lógica para que
las bases de datos sean "funcionales" (compartidas/accesibles), dado que varias personas las usan.

**Preguntas de contexto planteadas y respuestas del usuario:** ecosistema de nube real = **Google
Workspace/Drive**; patrón de uso = **varias personas editando clientes/registros/precios al mismo
tiempo**; se requiere acceso **sin internet** en algunos casos (visitas a planta).

**Razonamiento / análisis crítico entregado:**
1. **Requisito técnico:** la File System Access API que usa la app solo puede leer/escribir rutas de
   disco **locales reales**. Por eso "Google Drive" solo sirve si se usa **Google Drive para
   Escritorio** (carpeta local sincronizada); la versión web (drive.google.com) no expone una ruta
   de archivo utilizable y por tanto no es compatible con el mecanismo de vínculo actual.
2. **El problema de fondo no es la ubicación, es el modelo de datos:** cada base se carga completa en
   memoria y se **reescribe completa** en cada cambio (no hay bloqueo ni fusión por registro). Con
   edición realmente simultánea de dos personas sobre el mismo archivo, la segunda persona en guardar
   sobrescribe silenciosamente los cambios de la primera ("lost update") — esto ocurre igual con
   Google Drive, OneDrive, Dropbox o un servidor de red; la sincronización en la nube no resuelve la
   concurrencia, solo resuelve la disponibilidad/respaldo del archivo.
3. **El riesgo no es igual para las 6 bases:** Clientes e Historial se editan simultáneamente por
   varias personas (riesgo alto); Procesos/Materiales/Partes de costeo las mantiene normalmente una
   sola persona y cambian poco (riesgo bajo).
4. **Recomendación en dos pasos:** (1) ahora, Google Drive para Escritorio como carpeta compartida
   —que de paso aporta historial de versiones automático de Drive, compensando que las bases ya no se
   versionan en git— **más** una validación de concurrencia en la app (releer el archivo antes de
   guardar y avisar si cambió, en vez de sobrescribir en silencio); (2) a futuro, si los choques
   reales son frecuentes en Clientes/Historial, migrar esas dos específicamente a algo con
   concurrencia real por fila (ej. Google Sheets vía API, ya que usan Google Workspace), dejando las
   demás como están.

**Decisión del usuario:** proceder con el punto 1 (validación de concurrencia) de inmediato.

---

## 2026-10-23 10:50 — Implementación: guardia de concurrencia optimista (detectar cambios externos antes de guardar)

**Solicitud:** implementar el punto 1 del análisis anterior (avisar en vez de sobrescribir cuando el
archivo cambió en disco desde la última lectura), y registrar todo este trabajo en este historial con
el razonamiento.

**Diseño de la solución:**
- Se centralizó la lógica común en `persist.js` (`NFS_HANDLES`), agregando:
  - `readText(handle)`: lee el contenido actual de un handle de archivo.
  - `checkConflict(handle, lastSyncedText)`: vuelve a leer el archivo justo antes de escribir y lo
    compara contra `lastSyncedText` (la última versión que esta pestaña leyó o escribió). Si
    coinciden, no hay conflicto. Si difieren, usa `confirm()` para preguntar al usuario: **Aceptar**
    = conservar y guardar mis cambios actuales (sobrescribe lo que la otra persona guardó);
    **Cancelar** = descartar mis cambios en memoria y adoptar la versión más reciente del archivo.
- Cada uno de los 6 módulos (`database.js`, `materials.js`, `costeo_db.js`, `clients.js`,
  `records.js`, `staff.js`) ahora mantiene una variable privada `_lastSyncedText` (línea base) y
  expone un método público `markSynced(text)`:
  - Se fija al **conectar** manualmente un archivo (con el texto recién leído).
  - Se fija al **reconectar automáticamente** al abrir la app (releyendo el archivo en ese momento,
    no asumiendo que el estado local sigue vigente).
  - Se fija tras cada **escritura exitosa** (con el texto recién escrito).
  - Se usa en `_writeFile()`: antes de escribir, se llama a `checkConflict`; si el usuario elige
    adoptar la versión externa, el módulo la aplica a su propio modelo en memoria (sin pasar por su
    `importJSON`/`importObject` público, para evitar un segundo ciclo de escritura recursivo),
    actualiza localStorage y refresca su tabla, y **no** escribe el archivo en ese ciclo.
- `dblink.js` (vinculación masiva por carpeta) también llama a `markSynced` tras leer cada archivo,
  para que las bases vinculadas por ese camino queden con la misma protección.

**Validación realizada (en navegador, vía Playwright):**
- Se recorrieron los 6 modales (Procesos, Materiales, Partes de costeo, Historial, Clientes, sin
  handle real vinculado) sin errores de consola, confirmando que el flujo normal (sin archivo
  vinculado) no se vio afectado.
- Se simuló un handle de archivo falso en `NFS_DB` (Procesos) vía `page.evaluate`, forzando una
  diferencia entre el contenido "en disco" y la línea base local, y se disparó una mutación real
  (`NFS_DB.add(...)`):
  - Con **Cancelar**: se confirmó que el proceso agregado localmente se descartó y la tabla pasó a
    mostrar el "proceso" simulado del archivo externo (adopción correcta de la versión externa).
  - Con **Aceptar**: se confirmó que el archivo "en disco" (simulado) terminó con el contenido local
    (incluido el proceso agregado localmente) y **sin** el contenido externo, y que se disparó el
    indicador visual "✓ guardado".
- Se limpiaron los datos de prueba (`NFS_DB.reset()`) al finalizar.

**Pendiente / posible siguiente paso:** si en el uso real los choques en Clientes/Historial resultan
frecuentes a pesar de esta guardia (que avisa pero no fusiona cambios), evaluar la migración de esas
dos bases específicamente a un backend con concurrencia real por registro (ver análisis del punto
anterior).

---

## 2026-10-23 11:10 — Carpeta de plantillas y acción "Generar oferta"

**Solicitud:** crear `FILES/PLANTILLAS`, usarla desde la acción de oferta y
renombrar "Borrador oferta" como "Generar oferta".

**Cambios implementados:**
- Se movieron las dos plantillas Word `CA_NNN_26_CLIENTE_AGITADOR.docx` y
  `CA_NNN_26_CLIENTE_AGITADOR_variables.docx` a `FILES/PLANTILLAS/`.
  No se movieron los Excel de referencia ni se modificó el contenido de las plantillas.
- Se renombró la acción del menú y sus avisos de éxito/error. Se conservan la
  función interna y el nombre de descarga existente para no alterar otros comportamientos.
- En Chrome/Edge, la primera ejecución solicita seleccionar `FILES/PLANTILLAS`.
  Se recuerda el handle de esa carpeta mediante el almacenamiento existente
  `NFS_HANDLES` y se pasa como `startIn` al selector de archivos Word.
  El selector se abre antes de cargar la biblioteca del documento para no
  consumir la activación del usuario esperando una descarga.
- En navegadores sin estos selectores se mantiene el selector convencional,
  indicando que debe elegirse la plantilla en `FILES/PLANTILLAS`.
- Se actualizó `Variables_Plantilla_Cotizacion.md` con el nuevo nombre y ubicación.

**Criterio técnico:** el navegador no permite fijar una ruta local arbitraria
en un `<input type="file">`. Por eso se usa una carpeta autorizada por el usuario,
recordada como ubicación inicial, sin afirmar que es una restricción de acceso.

**Validación:** comprobación de archivos movidos y `git diff --check`.
Prueba en navegador con selectores simulados: nombre del menú, carpeta inicial,
reutilización de la carpeta recordada y cancelación. No se automatizó el diálogo
nativo ni se generó una oferta real en esta tanda.

---

## 2026-10-23 11:44 — Porcentajes y precio comercial para la oferta

**Solicitud:** mostrar los margenes como porcentajes, agregar debajo del total
COP una moneda COP/USD y un precio unitario final editable, y habilitar cantidad,
moneda, tasa de cambio, precio unitario y total para Word.

**Decision confirmada por el usuario:** conservar el precio manual al recalcular
hasta pulsar "Usar precio calculado". Cambiar de moneda restablece el precio
calculado, sin convertir el valor manual.

**Cambios:**
- Los margenes de materiales e ingenieria muestran 30 % en lugar de 0,3.
  Las formulas y el Excel siguen usando fracciones internamente. Un indicador
  de formato permite convertir registros antiguos sin convertir dos veces
  los registros nuevos.
- Se agregaron selector de moneda, precio unitario final, boton para recuperar
  el calculo automatico y total comercial (unitario final por cantidad).
  Los campos y el modo manual se incluyen en los registros existentes.
- Se habilitaron `cantidad`, `moneda_oferta`, `tasa_cambio`, `precio_unitario`,
  `precio_total`, `margen_materiales` y `margen_ingenieria` para Word.
  Los precios usan dos decimales; los margenes incluyen el signo %.
- Se validan los datos comerciales antes de generar el documento y se actualizo
  el listado de variables. Los otros factores porcentuales no cambiaron.
- Se conservaron intactos los cambios del usuario a las plantillas Word.

**Validacion:** pruebas en una pestana separada, sin guardar registros ni escribir
bases de datos: migracion de margenes antiguos, recarga sin doble conversion,
calculo conservado, precio automatico COP/USD, precio manual y su restauracion,
boton de restablecimiento, precio cero y total por cantidad. Exportacion Excel
real y lectura posterior del archivo en memoria: ambos margenes conservan 0,3
con formato porcentual y formulas. Generacion de DOCX de prueba con selector y
descarga simulados: las siete variables se reemplazaron en el XML con los valores
esperados. No se probo la plantilla del usuario en Word de escritorio.

---

## 2026-10-23 12:00 — Presentacion de los precios finales de oferta

**Solicitud:** agrupar los precios comerciales en una subseccion, usar verde
para identificarlos como valores para el cliente, cambiar moneda a opciones
radio y reorganizar campos y boton.

**Cambios:** bloque "Precios finales de la oferta", fondo y acentos verdes,
identificador textual "Valores para el cliente", moneda COP/USD a la izquierda,
precio unitario editable con boton debajo y total destacado a la derecha.
Las etiquetas muestran la moneda activa. Los totales internos del presupuesto
quedan agrupados antes del bloque comercial. En anchos reducidos el bloque
se distribuye en una columna.

Se conserva `cst_moneda_oferta` como campo de persistencia para mantener
compatibilidad con registros y variables Word; las opciones radio se sincronizan
al cargar registros y al recalcular. No cambiaron las reglas de precios.

**Validacion:** inspeccion visual en navegador; cambio COP/USD con controles
reales, navegacion por teclado, conservacion de precio manual, restauracion
de registro con moneda y precio, boton de restablecimiento y valores para Word.
Pruebas sin guardar registros ni escribir bases de datos.

---

## 2026-10-23 12:10 — Consideraciones comerciales y variables de oferta

**Solicitud:** igualar las casillas comerciales con las tecnicas, habilitar las
consideraciones comerciales para el cliente en Word y entregar el listado
actualizado de variables.

**Cambios:** ambas listas comerciales usan el mismo ancho, tipografia, espaciado
y foco de las listas tecnicas, con texto de ayuda de consideracion comercial.
Se habilitaron `consideracion_comercial1` a `consideracion_comercial10` y mas
si existen mas lineas, respetando el orden del formulario. Las lineas sin usar
producen texto vacio. Solo se leen las condiciones comerciales para el cliente;
las internas no se incorporan al mapa ni al bloque de respaldo sin marcas.
Se mantuvieron los campos de almacenamiento y la restauracion de registros.
El reemplazo conserva literalmente textos con secuencias como `$&`, ademas
de escapar caracteres XML. Se actualizo la guia de variables, incluidos los
datos de contacto de quien elabora que ya estaban disponibles en codigo.

**Validacion:** pruebas en navegador del ancho de ambas listas, textos de ayuda,
orden, lineas vacias, tres formatos de marcas, escape XML, exclusion de internas,
agregar/eliminar filas, restauracion de registros y mas de diez condiciones.
Sin guardar registros ni escribir bases de datos.

---

## 2026-10-23 13:44 — Informacion comercial especifica y elaborador

**Solicitud:** agregar al final de Costeo una seccion para validez, entrega,
pago, sitio de entrega, empaque y garantia, con valores iniciales de la
plantilla, y habilitar variables del elaborador.

**Cambios:** nueva seccion verde con seis campos editables y etiquetas.
Se leyo `FILES/PLANTILLAS/01_GENERAL.docx` sin modificarlo, tomando sus
condiciones como valores iniciales. Sitio de entrega solo contenia una marca
en la plantilla; se mantuvo el texto inicial existente de la aplicacion.
Se habilitaron `validez_oferta`, `tiempo_entrega`, `forma_pago`, `sitio_entrega`,
`empaque` y `garantia`. Los registros capturan y restauran los seis campos;
los antiguos usan defaults y los nuevos conservan campos vacios intencionales.
El bloque de respaldo sin marcas tambien incluye las condiciones comerciales.

Los datos del elaborador ya tenian variables `elaboro` y `elaboro_*`.
Se agregaron los alias explicitos `elaborador_nombre`, `elaborador_cargo`,
`elaborador_extension`, `elaborador_celular` y `elaborador_correo`, sin
romper las marcas anteriores. Se actualizo la guia de variables.

**Validacion:** navegador: seis defaults, carga de registro antiguo, captura
y restauracion de ediciones y campos vacios, sitio editable, cinco alias,
reemplazo de once marcas y bloque de respaldo. Sin guardar registros ni
escribir bases de datos. La plantilla del usuario se conserva intacta.

---

## 2026-10-23 15:57 — Diagrama general en Word y posiciones del texto

**Solicitud:** habilitar una variable para el grafico de Diagrama general.
Como seguimiento al problema anterior de posiciones, se corrigio tambien
la normalizacion de marcas fragmentadas por Word.

**Cambios:** `diagrama_general` inserta una imagen PNG con elevacion y vista
superior del diagrama actual. Se exige una marca sola en su parrafo y dimensiones
validas. La imagen se incrusta en el DOCX con su relacion y tipo de contenido,
identificadores sin colision y proporcion conservada (maximo 12,7 x 16,51 cm).
Sin marca no se agrega una imagen ni se exige tener diagrama.
La plantilla original no se modifica.

El normalizador anterior trasladaba todo el texto del parrafo al primer nodo,
dejando las tabulaciones detras de los valores. Ahora solo une los fragmentos
de cada marca y no atraviesa tabulaciones, saltos ni dibujos; conserva el
texto y formato circundantes. El XML invalido se notifica explicitamente.

**Validacion:** navegador: marcas divididas, tabulaciones, saltos y formato.
Prueba con `01_GENERAL.docx` leido como archivo sin modificarlo: tres filas
tecnicas conservaron sus marcas despues del tabulador, y se mantuvieron las
cantidades de tabulaciones, saltos, dibujos y propiedades de formato.
Se agrego una marca de imagen solo a la copia en memoria y se genero un PNG
valido; se reconstruyo el ZIP y se verificaron dibujo, relaciones y tipos de
contenido. No se verifico la representacion final en Word de escritorio.

---

## 2026-10-27 11:15 — Nombre de archivo de oferta por cotizacion y cliente

**Solicitud confirmada:** `CA_125_26_CLIENTE_AGITADOR.docx`.

**Cambios:** el nombre usa el numero de cotizacion y el cliente del formulario,
con sufijo fijo `AGITADOR`, sin fecha ni hora adicionales. Se normalizan
mayusculas, tildes y caracteres especiales para obtener un nombre compatible
con Windows, con limite de 80 caracteres por componente. Si falta alguno de
los dos campos se notifica antes de seleccionar plantilla. No se inventan
prefijo ni ano: se toman del numero de cotizacion ingresado.
La plantilla original y los cambios pendientes del usuario se conservan.
Se actualizo la guia de variables con el formato y comportamiento de descarga.

---

## 2026-10-27 11:26 — Seccion 0: informacion general

**Solicitud:** titular el bloque del nombre y TAG del tanque y agitador como
"0. INFORMACION GENERAL" y mostrar encima cliente y elaborador no editables,
sin modificar el ingreso original.

**Cambios:** se agrupo el bloque en una tarjeta con el mismo encabezado que
las secciones posteriores. Se agregaron salidas de texto para cliente y
elaborador, con "Sin seleccionar" cuando estan vacios. Se sincronizan al
escribir, seleccionar desde las bases y recalcular despues de cargar registros.
Los campos de ingreso originales y las variables de oferta no cambiaron.

**Validacion:** navegador: escritura, cambio, valores vacios, actualizacion
al recalcular y encabezado. Se probaron las acciones de seleccionar cliente
y elaborador con perfiles simulados, restaurando las funciones y campos.
No se guardaron registros ni se escribieron bases de datos.

---

## 2026-10-27 11:28 — Datos completos de cliente y elaborador a la vista

**Solicitud:** ampliar la informacion general no editable con los campos
adicionales de cliente y elaborador.

**Cambios:** dos bloques de solo lectura: cliente, contacto, ciudad, telefono,
celular y correo; elaborador, cargo, extension, celular y correo. Se conserva
el ingreso en los controles originales. Los datos se sincronizan al editar,
seleccionar contactos o perfiles desde los modales y cargar registros.
Los campos adicionales vacios muestran un guion.

**Validacion:** once salidas verificadas en navegador: edicion manual,
seleccion desde ambos modales con datos simulados y cambio de perfil.
Se restauraron campos y funciones sin guardar registros ni bases de datos.

---

## 2026-10-27 11:31 — Resumen general compacto en dos filas

**Solicitud:** minimizar el espacio vertical mostrando los datos del cliente
en una fila horizontal y los del elaborador en otra.

**Cambios:** distribucion horizontal compacta por grupo, con etiquetas y valores
en linea. Los campos se ajustan a otra linea si el ancho disponible no alcanza,
sin ocultar datos ni cambiar su sincronizacion.

**Validacion:** navegador a 1400 px con once valores de prueba: cada grupo
ocupa una fila, con 40 px de alto para el resumen completo. Se restauraron
los valores originales.

---

## 2026-10-27 11:34 — Ancho visual de los TAG

**Solicitud:** dimensionar TAG del tanque y TAG del agitador para ocho
caracteres, sin limitar la longitud del dato ingresado.

**Cambios:** ancho visual de ocho caracteres mas relleno y bordes, sin
expansion horizontal de esos dos campos. No se agrega `maxlength` ni se
modifica el contenido o almacenamiento de los TAG.

---

## 2026-10-27 11:37 — Propiedades recomendadas por proceso

**Solicitud:** asociar viscosidad y densidad recomendadas al proceso seleccionado,
como valores iniciales editables. El usuario eligio completar las recomendaciones
en la base de procesos; no se inventaron valores tecnicos.

**Cambios:** columnas editables opcionales de viscosidad (cps) y densidad
(Ton/m3) en Base de datos, incluidas al crear, editar, guardar e importar/exportar
los procesos. Los datos anteriores sin esos campos siguen siendo compatibles.
Al seleccionar proceso se aplican las recomendaciones definidas, sin sobrescribir
ediciones manuales en recalculos posteriores ni al restaurar registros.
Si falta una recomendacion se conserva el valor actual y se informa en pantalla.
Al iniciar la aplicacion se aplican las recomendaciones del proceso inicial.

**Validacion:** navegador con procesos simulados: carga inicial de ambos valores,
conservacion de cambios manuales tras recalcular, compatibilidad sin recomendaciones,
columnas del editor y lectura de valores numericos u opcionales vacios.
Sin guardar ni modificar las bases de datos del usuario durante las pruebas.

---

## 2026-10-27 11:46 — Ventana ampliada de base de procesos

**Solicitud:** ampliar la ventana de la base de datos de descripcion de proceso
para mejorar la usabilidad.

**Cambios:** ventana de procesos de hasta 1280 px de ancho, con 96% del ancho
disponible y 90% de la altura de pantalla. Se reserva espacio para la descripcion
y las recomendaciones, y se permite ajustar los encabezados en varias lineas.
En pantallas pequenas la tabla se desplaza dentro de la ventana.
El pie puede distribuir sus botones en varias filas. Las demas ventanas
conservan sus dimensiones.

---

## 2026-10-27 11:52 — Terminologia de viscosidad y densidad

Se cambio "recomendada" por "tipica" en los encabezados, etiquetas accesibles,
avisos y ayuda de viscosidad y densidad por proceso. Se actualizo la guia.
Sin cambios en logica, datos, unidades ni variables. La intensidad conserva
su denominacion "recomendada".

---

## 2026-10-27 11:58 — Recomendaciones tipicas de seleccion por proceso

**Solicitud:** texto largo asociado al proceso, editable mediante un simbolo
en la base y consultable sin editar mediante "Recomendaciones de seleccion"
en la pantalla principal, sin ampliar la seccion con el texto completo.

**Cambios:** propiedad opcional `recomendaciones` en procesos; columna con boton
para un dialogo amplio de texto multilinea. Desde una fila normal se guarda
solo este dato; desde una fila en edicion o nueva se conserva como borrador
hasta guardar la fila, respetando Cancelar. El boton junto al selector de
proceso abre el mismo dialogo de solo lectura con el proceso actual.
Los procesos antiguos sin texto muestran una indicacion de ausencia.
El campo se conserva en las operaciones existentes de JSON y persistencia.
No se agregan limites artificiales de longitud ni variables de oferta.

**Validacion:** navegador con datos y guardado simulados: consulta no editable,
texto largo con saltos, guardado directo, edicion diferida de fila, cancelacion
y compatibilidad de procesos sin recomendaciones. Sin escribir bases reales.

---

## 2026-10-27 12:03 — Factor de viscosidad para menos de 10 cP

**Solicitud:** usar factor 1 si la viscosidad es menor a 10 cP, sin aplicar
la formula logaritmica.

**Cambio:** se agrega el tramo menor a 10 cP con factor 1. Se conserva el
factor 1,1 desde 10 hasta menos de 20 cP y la formula logaritmica desde 20 cP.

---

## 2026-10-27 12:05 — Ajuste del factor entre 10 y 20 cP

Se cambia el factor a 1,05 para 10 <= viscosidad < 20 cP, por solicitud
del usuario. Se mantiene 1 para menos de 10 cP y la formula logaritmica
desde 20 cP.

---

## 2026-10-27 12:07 — Aviso por viscosidad superior a 2000 cP

Se agrega al pie de la seccion fisicoquimica la nota "Estimado, la curva
original para este calculo tenia como limite 2000 cP" cuando la viscosidad
es estrictamente mayor de 2000 cP. Se oculta al volver a 2000 cP o menos.
El calculo no cambia.

---

## 2026-10-27 12:09 — Texto del aviso de viscosidad

Se actualiza la nota a: "Factor de viscosidad estimado, la curva original
para este cálculo tenía como límite 2000 cP". Sin cambios en el umbral
ni en el calculo.

---

## 2026-10-27 12:20 — Kp convertido a numero de potencia adimensional

**Solicitud:** recalcular Kp para usar coeficientes adimensionales.

**Cambios:** conversion de los 53 coeficientes activos del catalogo, mas la
entrada N.A. que sigue en cero. Se usa Kp = Np con agua de referencia de
1000 kg/m3: Kp_nuevo = Kp_anterior * 2,16e20. La funcion de potencia convierte
rpm a rev/s y mm a m, aplica P = Kp * rho_agua * n^3 * D^5 y devuelve kW.
Las correcciones posteriores por densidad del fluido, viscosidad y otros
factores permanecen intactas. En pantalla se identifica Kp como adimensional
y se presenta con cuatro decimales, manteniendo precision completa en calculos.
Se documenta la referencia y que es una conversion, no una recalibracion fisica.

**Validacion:** comparacion de las 54 entradas contra el catalogo original de
Git. En navegador, 216 comparaciones de potencia para los modelos a diferentes
velocidades, con error relativo maximo aproximado de 7,1e-16; valores
equivalentes dentro de precision numerica. VR2A-055: Kp 1,0181376, con
potencia 0,6099972458 kW a 137 rpm y 550 mm.

---

## 2026-10-29 09:30 — Señal de recomendaciones de selección disponibles

**Solicitud:** destacar la consulta de recomendaciones cuando el proceso
seleccionado tenga contenido.

**Cambios:** el botón "Recomendaciones de selección" se resalta en ámbar y
muestra la etiqueta "! Consultar" si el texto contiene caracteres distintos
de espacios. La señal se actualiza al cambiar de proceso, recalcular,
reconstruir el selector o modificar los datos, incluida la adopción de cambios
externos por conflicto. La consulta conserva su comportamiento de solo lectura.

**Validación:** navegador con recomendaciones vacías, solo espacios y con texto;
guardado, eliminación, cambio de proceso, selección programática y reconstrucción
del selector. Se comprobó la apertura del contenido en modo de solo lectura,
restaurando los datos usados durante la prueba.

---

## 2026-10-29 09:52 — Advertencia condicional por RPM superiores al máximo

**Solicitud:** retirar los campos visibles de RPM de referencia y RPM máxima,
y mostrar una nota de precaución con el formato del aviso de viscosidad
únicamente cuando la velocidad seleccionada supere la referencia multiplicada
por 1,1.

**Cambios:** se sustituyen los campos visibles por valores ocultos, conservados
para registros y ofertas. Bajo la velocidad de rotación se muestra:
"Las rpm seleccionadas superan en más de 10% las rpm de referencia (#Valor)
para esta propela, usar con precaución". El valor corresponde a la propela 1,
con un decimal. La nota reutiliza los estilos del aviso de viscosidad y
desaparece al reducir las RPM o seleccionar una propela sin referencia válida.

**Validación:** navegador por debajo, exactamente en y por encima del máximo;
comprobación del texto, estilo, actualización al recalcular y selección N.A.
Se verificó que los campos anteriores no son visibles y mantienen sus valores.
Comprobación de espacios en los cambios mediante `git diff --check`.

---

## 2026-10-29 09:57 — Actualización del historial y publicación de pendientes

**Solicitud:** actualizar este historial y GitHub. Se confirmó expresamente
incluir todos los cambios funcionales pendientes, documentación y plantillas,
no solo los dos ajustes más recientes.

**Alcance:** código de selección, procesos, clientes, elaboradores, costeo y
ofertas; interfaz y estilos; documentación de variables y este historial;
plantilla `FILES/PLANTILLAS/01_GENERAL.docx` en sustitución de las dos plantillas
anteriores eliminadas del directorio de trabajo.
Se excluyen carpetas temporales, archivos `desktop.ini` y el archivo local
`FILES/registros.json`, que contiene datos operativos de clientes.

---

## 2026-10-29 10:02 — Presentación de cambios para dirección

**Solicitud:** presentar los cambios realizados en el proyecto, tomando este
historial como fuente principal. Se confirmó una presentación PowerPoint
detallada de 20 a 25 diapositivas, dirigida a dirección.

**Entrega:** `Presentacion_Cambios_AG_SELECTOR_2026-10-29.pptx`, en esta carpeta,
con 25 diapositivas editables, formato panorámico y logo del proyecto.
Resume la evolución del 22 al 29 de octubre: costeo, catálogo y Excel;
precios y condiciones comerciales; generación de Word y diagrama;
información general, procesos, recomendaciones, viscosidad, Kp y RPM;
vinculación de bases, concurrencia, validaciones y límites.
Incluye notas del presentador con referencias fechadas a este historial.
Las propuestas de seguimiento se distinguen de los cambios implementados;
no se atribuyen ahorros ni resultados económicos no medidos.
El corte de código presentado corresponde al commit publicado `3ef52f1`.

**Validación:** generación y reapertura del archivo, comprobación de 25
diapositivas y sus notas, límites geométricos y ajuste estimado de textos.
Se abrió el archivo con PowerPoint de escritorio y se renderizaron las 25
diapositivas; revisión visual de la vista general y corrección de un
solapamiento en la diapositiva de RPM. Una segunda apertura verificó que
ningún texto desbordara su cuadro. No se modificó el código de la aplicación.
La presentación y esta entrada quedan locales, sin una nueva publicación.

---

## 2026-10-29 10:32 — Base técnica de propelas, adición, edición y peso por modelo

**Solicitud:** administrar los datos técnicos de las propelas como una base
de datos con módulo de adición y edición. Se confirmó permitir tipos nuevos
y mantener fijo el modelo al editar, porque identifica las selecciones
guardadas. Como ampliación, se solicitó incluir el peso en la base:
editable para modelos existentes y obligatorio para los nuevos.

**Cambios implementados:**
- Nuevo módulo `propellers.js`, accesible en Opciones → Base técnica de
  propelas. Incluye búsqueda por modelo/tipo, alta y edición mediante formulario,
  cancelación sin guardar, validación de duplicados sin distinguir mayúsculas,
  campos obligatorios y números finitos mayores que cero.
- Datos por modelo: `modelo`, `type`, `D` (mm), `rpm` de referencia,
  `Kp` adimensional, `Nq`, `peso` (kg) y `codType` (categoría de codificación).
  Se admite un tipo nuevo como texto; su categoría se elige del catálogo
  de codificación existente, sin asignar silenciosamente otro diseño.
  `N.A.` sigue reservado como opción sin propela y no es editable.
- Se conservan los 53 modelos iniciales y sus coeficientes sin cambios.
  El catálogo incorporado en el código se usa como semilla, mientras los
  cálculos y selectores consultan los datos administrados por la nueva base.
  El peso inicial de cada modelo reproduce la interpolación/extrapolación
  que antes hacía el cálculo del eje. Son valores de continuidad del cálculo,
  no una nueva medición física: deben verificarse con ingeniería.
- El cálculo del eje ahora usa el peso editable del modelo seleccionado,
  en lugar de inferirlo por tipo y diámetro en cada cálculo.
  La edición actualiza resultados hidráulicos, aviso de RPM, cálculo del
  eje y codificación. Se conservan diámetros decimales; si un diámetro no
  tiene equivalencia de código, se muestra un aviso y `?` en vez de conservar
  un diámetro anterior como si fuera válido.
- Los cuatro selectores se reconstruyen con los tipos/modelos de la base,
  conservando el modelo seleccionado cuando existe. Los registros cargados
  resuelven el tipo actual por modelo. Si falta un modelo en la base importada
  o al restaurar un registro, se avisa y se selecciona `N.A.` para revisión.
  Los registros siguen identificando el modelo; sus cálculos usan la base
  técnica vigente, no una copia histórica de sus coeficientes o peso.
- Persistencia local en `nfs_propellers_v1`, importación y exportación
  `propelas.json`, vinculación individual, reconexión y guardado automático.
  El panel central y el indicador global incluyen ahora siete bases.
  La vinculación carga y valida el archivo antes de adoptarlo, sin escribir
  en el archivo previamente vinculado.
- Guardados consecutivos serializados y protección de concurrencia mediante
  el helper existente. Se añadió una opción estricta al helper para esta base:
  no escribir si falta la versión de referencia o falla la lectura previa.
  Las demás bases conservan el comportamiento anterior. Los fallos de
  escritura/permisos se notifican y mantienen la copia local; un JSON local
  inválido se conserva para recuperación, con aviso, catálogo inicial en
  memoria y edición bloqueada hasta importar/vincular datos válidos.

**Archivo inicial:** se generó `FILES/DATABASE/propelas.json` con 53 modelos,
sin sobrescribir archivos existentes. Sigue excluido de Git, como las demás
bases operativas. Para usarlo compartido, vincularlo individualmente o mediante
"Vincular carpeta DATABASE…".

**Formato del JSON:** objeto con `version: 1` y lista `propelas`. Ejemplo:

```json
{
  "version": 1,
  "propelas": [
    {
      "modelo": "VR2A-055",
      "type": "TURBINA",
      "D": 550,
      "rpm": 137,
      "Kp": 1.0181376,
      "Nq": 0.5455,
      "peso": 4.08,
      "codType": "TURBINA"
    }
  ]
}
```

**Validación:** navegador con los 53 pesos iniciales comparados contra el
cálculo anterior; altas, edición y cancelación de formulario; persistencia
tras recarga; cambios de tipo y restauración de registros; caudal, potencia,
peso del eje y aviso de RPM con datos editados. Se comprobaron duplicados,
valores inválidos, modelo fijo, catálogo vacío, tipos nuevos y diámetros
decimales sin equivalencia de código. También se probó el arranque con un
catálogo exclusivamente nuevo y con el modelo inicial cambiado de tipo.
Importación/exportación verificadas con archivos en memoria; vinculación
individual y por carpeta, guardado y ambas decisiones de conflicto con
handles simulados; errores de lectura, escritura, permisos y recuperación
de JSON local inválido. Se restauraron los datos de las pruebas, sin escribir
en archivos operativos existentes. No se automatizaron los diálogos nativos
de selección de archivo/carpeta ni se publicó esta tanda en GitHub.

---

## 2026-10-29 11:02 — Ocultar el parámetro de circulación

**Solicitud:** ocultar la etiqueta "Parámetro de circulación" y las opciones
"Tiempo de Residencia (h)" y "Flujo del Tanque (m³/h)".

**Cambio:** se oculta el bloque completo en la interfaz, conservando sus
controles, valor seleccionado, eventos y persistencia de registros.
No se modifican los cálculos ni se eliminan los datos internos.

**Validación:** recarga en navegador: bloque sin espacio visible, dos opciones
conservadas y selección interna vigente. Recálculo ejecutado correctamente.

---

## 2026-10-29 11:55 — Agitadores estándar y geometría real del eje

**Solicitud:** administrar modelos de agitador terminados en una nueva pestaña,
con configuración técnica, presupuesto por equipo, consideraciones para el
cliente y precio recomendado, sin copiar datos de tanque, fluido o cotización.

**Criterios acordados:**
- El modelo comercial identifica el diseño con eje a longitud máxima y tiene
  un rango mínimo/máximo recomendado. La longitud real se ajusta al tanque,
  automática o manualmente, sin cambiar modelo, cantidades del eje ni precio.
- Se permite trabajar fuera del rango, con advertencia de revisar diseño y
  precio. La potencia instalada permanece fija; si la requerida la supera,
  se advierte sin sustituir el motor del producto.
- Al aplicar se bloquean los datos de diseño. Para modificarlos se utiliza
  **Desvincular estándar**; la longitud real y el precio final siguen editables.
- Precio recomendado por equipo en COP o USD: se inicializa al aplicar, no
  durante los recálculos. Volver a aplicar inicializa deliberadamente el precio.
- Presupuesto normalizado por equipo. Materiales y servicios se escalan con la
  cantidad cotizada, conservando el dimensionamiento presupuestado del eje.
- Se actualizan precios/descripciones de partes desde el catálogo al aplicar.
  Las partes ausentes conservan su precio guardado y generan advertencia;
  las líneas manuales conservan sus datos.
- Se reemplazan las consideraciones técnicas/comerciales para el cliente, pero
  se conservan tanque, fisicoquímicas, cliente, cotización, TAG, cantidad,
  comentarios internos, factores, márgenes y condiciones comerciales generales.
- Catálogo independiente con duplicación y activación/desactivación, sin
  eliminación definitiva. Se mantiene el montaje vertical del selector actual;
  no se implementa un cálculo nuevo para montaje horizontal.

**Implementación:**
- Nueva pestaña **AGITADORES ESTÁNDAR**: guardar configuración actual, editar
  ficha, actualizar configuración desde selección/costeo, duplicar, buscar,
  mostrar inactivos y aplicar. El modelo comercial existente no se renombra.
- `standard_agitators.js`: validación del catálogo, persistencia local,
  importación/exportación JSON, vinculación/reconexión de archivo y control de
  conflictos. Los errores de lectura, escritura y permisos se notifican;
  los cambios locales no se pierden por un fallo de guardado del archivo.
  Vincular un archivo diferente exige confirmar el reemplazo del catálogo
  local; cancelar conserva los datos sin vincular.
- Octava base del panel central: `agitadores_estandar.json`. Se preparó
  `FILES/DATABASE/agitadores_estandar.json` vacío, sin inventar modelos ni precios.
  La carpeta de datos operativos permanece excluida de Git.
- Nota en **Precios finales de la oferta** con modelo, precio recomendado y
  moneda. El precio unitario final inicial es editable; los recálculos y cambios
  de cantidad no revierten una edición manual.
- Los registros guardan una copia de la versión del estándar aplicada, cantidad
  de referencia del presupuesto, configuración constructiva y geometría real.
  Editar/desactivar el catálogo no modifica las cotizaciones ya guardadas.
- Se conserva la separación entre modelo comercial y código técnico. Word
  incorpora `modelo_estandar` y `potencia_instalada`; `longitud_eje` representa
  la longitud real. Se actualizó `FILES/Variables_Plantilla_Cotizacion.md`.

**Geometría para todos los agitadores:**
- Controles junto al diagrama: fondo→propela 1 como %D1, propela 1→2 como %D2,
  propela 2→3 como %D3 y propela 3→4 como %D4. Solo se muestran los controles
  de propelas activas; cero es un porcentaje válido.
- `agitator_geometry.js` centraliza longitud automática/manual, posiciones y
  brazos mecánicos, compartidos por el diagrama y los cálculos del eje.
  La longitud manual inicial toma la automática sin perderla por el orden
  de eventos del selector.
- Los registros antiguos sin geometría nueva usan modo automático, su
  porcentaje al fondo y separaciones de 100% del diámetro de cada propela.
  Esta regla sustituye el espaciamiento anterior basado siempre en D1.
- Se advierte si hay posiciones fuera de la altura del tanque o datos no válidos.
  Se corrigió la lectura de la longitud decimal localizada en el cálculo
  mecánico. Las listas de presupuesto explícitamente vacías ya se conservan
  al restaurar; un JSON de filas inválido se informa expresamente.

**Validación:** pruebas en navegador de alta, edición, cancelación, duplicación,
modelo fijo, búsqueda, inactivación y actualización de configuración. Se
comprobaron fichas inválidas, modelos duplicados, recuperación de almacenamiento
local corrupto y persistencia tras recarga. Se verificaron advertencias ante
cantidad cotizada inválida y rechazo de registros con referencia de cantidad
inválida sin alterar el estándar aplicado. Aplicación con datos de tanque,
fluido, cliente, TAG, márgenes, condiciones e internas conservados; precio
recomendado inicial, edición manual, cambio deliberado al precio calculado y
reaplicación. Verificados motor fijo, aviso de potencia insuficiente, límites
del rango, longitud manual, cuatro posiciones con diámetros diferentes,
porcentajes independientes y cero, brazos mecánicos y código técnico.

Se probaron presupuestos vacíos, escalado de servicios/materiales, restauración
sin doble escalado y recuperación después de recargar la página, incluso con
el modelo posteriormente editado/desactivado en el catálogo. Se verificaron
precios de partes actualizados, precio cero, partes ausentes y bloqueo ante
precio de catálogo inválido, además de las nuevas variables de Word.
Importación/exportación y vinculación por carpeta comprobadas con `File` y
handles en memoria; guardado, cola de escrituras, ambas decisiones de conflicto
y errores de lectura, escritura y permisos verificados sin tocar archivos
operativos. Los diálogos nativos de archivo/carpeta no se automatizaron.

Los modelos temporales de prueba se retiraron y se restauró la selección
previa. Cambios locales, sin publicación en GitHub en esta tanda.

---

## 2026-10-29 17:37 — Actualización del historial y publicación de avances

**Solicitud:** actualizar este historial y publicar los cambios pendientes en
GitHub.

**Alcance de esta entrega:**
- Base técnica editable de propelas, con peso por modelo y persistencia JSON.
- Ocultamiento del bloque de parámetro de circulación, sin eliminar sus datos.
- Módulo de agitadores estándar, presupuesto por equipo, precio recomendado,
  geometría real del eje y restauración de registros descritos arriba.
- Guía de variables de la oferta y presentación PowerPoint de cambios para
  dirección. La presentación conserva su corte original del commit `3ef52f1`;
  no se ha ampliado para incluir los módulos desarrollados posteriormente.
- Se excluyen los datos operativos de `FILES/DATABASE/`, `FILES/registros.json`,
  archivos temporales y cambios de `desktop.ini`.

**Comprobaciones previas:** `git diff --check` sin errores y rama remota
`main` en `3ef52f131ce8433ccbc6634fddcff488dd6e567a`, coincidente con la
base local. Las validaciones funcionales de navegador están documentadas
en las entradas de cada módulo; esta tanda no modifica su comportamiento.
La publicación solicitada tiene como destino `origin/main` del repositorio
`os-c-ar/ag-selector`, sin reescritura del historial.

---

## 2026-10-30 09:49 — Organización del menú de opciones del encabezado

**Solicitud:** reducir la cantidad de opciones del encabezado, agrupar las
bases de datos con nombres y orden definidos, y trasladar la memoria de cálculo
del eje a la pestaña **② Eje (OG)**.

**Cambios:** se agruparon en el desplegable **Bases de datos**, en este orden:
**Base Datos Clientes**, **Base Datos Aplicaciones**, **Base Datos Propelas**,
**Base Datos Materiales Insumos**, **Base Datos Partes** e **Historial
Selecciones**. Se quitaron sus accesos repetidos del nivel principal de
**Opciones**. La memoria de cálculo se ubicó junto a la descripción inicial de
la pestaña **② Eje (OG)**. Se conserva el acceso global a vinculación de bases
del encabezado.

**Validación:** navegador: orden y textos verificados, cada opción invoca la
función existente correspondiente, el menú principal se cierra al elegir una
opción y la memoria se ejecuta desde Eje (OG), no desde Opciones. Consola sin
errores JavaScript; `git diff --check` sin errores.

---

## 2026-10-30 10:02 — Guardar una alternativa sin modificar la selección original

**Solicitud:** al cargar una selección del historial y modificarla para una
oferta o alternativa, permitir guardarla como nuevo registro sin sobrescribir
la selección de origen.

**Cambios:** al cargar un registro aparece **Guardar como nueva selección**,
además de **Actualizar selección**. La nueva acción solicita una referencia
obligatoria (por ejemplo, "Oferta revisada" o "Alternativa con otro motor");
cancelar o dejarla vacía no guarda nada. Al confirmar, crea un registro nuevo,
marca su relación con el registro activo y lo deja activo para que las
actualizaciones posteriores afecten a la copia, no al original.

El historial añade una columna **Referencia / versión**. Los registros
anteriores se muestran como **Selección original** y las copias con su
referencia. La referencia también se incluye al exportar a Excel. Se actualizó
la explicación del flujo en el historial de selecciones.

**Validación:** se comprobó la visibilidad condicional del botón, cancelar
el diálogo, referencia vacía, creación de una sola copia, conservación íntegra
del registro inicial, vínculo de origen, activación de la copia y actualización
posterior de la copia únicamente. La referencia se presenta en el historial y
se incluye en la exportación. Recarga del navegador sin errores JavaScript y
`git diff --check` sin errores.

---

## 2026-10-30 10:15 — Actualización de materiales e insumos con Excel

**Solicitud:** descargar la base actual de materiales/insumos en formato Excel,
editarla en ese mismo formato y volver a cargar la información actualizada.

**Cambios:** la base **Materiales e Insumos** incluye acciones **Descargar Excel**
y **Cargar Excel actualizado**. La descarga genera `Base_Materiales_Insumos.xlsx`
con hojas `Materiales` e `Instrucciones`; los encabezados, orden de columnas
y autofiltro forman la plantilla. Incluye ID, categoría,
material/servicio, unidad, valor unitario, proveedor, última cotización y peso
unitario (incluido porque lo usan los cálculos de partes).

La carga exige la hoja `Materiales` y los encabezados de la plantilla. Es una
reposición completa: las filas retiradas del Excel se eliminan de la base al
confirmar. Se conservan IDs existentes para no romper referencias; filas nuevas
con ID vacío reciben un ID consecutivo superior a los IDs existentes. Se
rechazan IDs duplicados, datos fuera de las columnas, fórmulas, filas
incompletas y valores negativos o no numéricos. Se confirma la cantidad antes
de reemplazar la base, se informa el resultado y se recalculan las partes que
usan esos materiales. Importaciones canceladas o inválidas mantienen intacta
la base actual. La importación/exportación JSON existente se conserva.

**Validación:** generación y lectura de un libro XLSX con SheetJS, revisión de
las dos hojas, columnas, encabezados, IDs y fila de datos. En navegador se
probaron reposición completa, IDs existentes y nuevos, formatos numéricos
colombianos, ceros, peso opcional, fechas, confirmación/cancelación y rechazo
de duplicados, categoría/unidad ausente, precio negativo, columnas/encabezados
alterados, hojas vacías y fórmulas. En todos los casos inválidos o cancelados
se conservó la base anterior. Los 523 registros operativos se restauraron
después de las pruebas; consola sin errores de ejecución y `git diff --check`
sin errores. La biblioteca XLSX se carga bajo demanda desde el CDN ya utilizado
por otras funciones de la aplicación.

---

## 2026-11-20 17:47 — Rama `dev` para trabajar desde otro PC sin desplegar en GitHub Pages

**Solicitud:** poder seguir trabajando en el proyecto desde otro computador con la misma cuenta de
GitHub, sin que esos cambios se publiquen automáticamente en la página de prueba
`https://os-c-ar.github.io/ag-selector/`.

**Análisis realizado:** se confirmó que GitHub Pages está configurado para desplegar directamente
desde la rama `main` (no existe workflow de GitHub Actions ni rama `gh-pages`), por lo que cualquier
`git push` a `main` publica el sitio de inmediato. Se plantearon tres alternativas (rama de
desarrollo separada, cambiar la fuente de Pages a otra rama, o despliegue manual vía Actions); se
eligió la primera por ser la más simple y reversible.

**Cambios implementados:**
- Se creó la rama **`dev`** a partir del estado de `main`.
- Los cambios locales pendientes sin commitear (`calculator.js`, `diagram.js`, `index.html`,
  `offer.js`, `records.js`, `shaft.js`, `styles.css`, y los archivos nuevos `FILES/registros.json`
  y `parts_coding.js`) se confirmaron en `dev` con el commit `"WIP: trabajo en progreso"`.
- Se publicó `dev` en el remoto (`git push -u origin dev`). `main` no se modificó ni se le hizo
  push, por lo que la web de prueba sigue sirviendo el despliegue anterior sin cambios.

**Flujo adoptado para trabajar desde varios equipos:**
- Sincronizar (`git pull` / `git push`) sobre la rama `dev` desde cualquier PC mientras el trabajo
  esté en progreso.
- Solo cuando `dev` esté lista para publicarse: `git checkout main && git pull origin main &&
  git merge dev && git push origin main`. Ese último `push` a `main` es el único paso que dispara
  el despliegue en GitHub Pages.

**Nota sobre continuidad del chat:** esta conversación de Copilot está asociada a este equipo/sesión
y no se sincroniza automáticamente a otro PC solo por iniciar sesión con la misma cuenta de GitHub.
Para continuar el trabajo desde otro equipo se recomienda abrir un chat nuevo ahí y pedir
explícitamente que lea este archivo (`FILES/Historial_Chat_Desarrollo.md`) como contexto, tal como
ya indica la sección "Cómo se mantiene actualizado" más abajo.

**Validación:** `git status` confirmó el working tree limpio tras el commit; `git log --oneline`
verificó que `main` conserva su último commit (`83ff6a0`) sin cambios y que `dev` lo extiende con el
nuevo commit (`01239d1`); la salida de `git push` confirmó la creación de la rama remota
`origin/dev`.

---

## 2026-11-21 13:06 — Revisión y actualización del historial

**Solicitud:** revisar el documento `FILES/Historial_Chat_Desarrollo.md` y mantenerlo actualizado
como registro narrativo del trabajo realizado en la conversación.

**Revisión realizada:**
- Se verificó el contenido completo del historial y su estructura cronológica.
- Se confirmó que el estado técnico actual coincide con la última entrada documentada: la rama
  activa es `dev`, está sincronizada con `origin/dev` y el working tree está limpio.
- Se comprobó que no existen cambios locales pendientes ni modificaciones nuevas que deban
  registrarse además de esta revisión del propio historial.
- Se mantuvo el contenido previo sin reescribir ni eliminar entradas anteriores.

**Cambios implementados:**
- Se añadió esta entrada para dejar trazabilidad del cierre y revisión del documento.
- Se actualizó la sección "Cómo se mantiene actualizado" para describir correctamente el flujo
  actual con la rama `dev`, sin asumir que toda la trazabilidad técnica ocurre necesariamente en
  `main`.

**Validación:** `git status --short --branch` confirmó que `dev` está sincronizada con
`origin/dev` y no tiene cambios pendientes antes de incorporar esta actualización documental.

---

## 2026-11-21 23:59 — Botón flotante para guardar o actualizar selecciones

**Solicitud:** agregar, adicional al botón existente dentro de **Opciones**, un botón flotante
siempre visible para guardar o actualizar la selección actual.

**Cambios implementados:**
- Se añadió en `index.html` un botón flotante permanente identificado como
  `btnFloatingSaveSelection`.
- El botón reutiliza directamente `saveCurrentSelection()` de `records.js`, conservando la lógica
  existente: crea un registro nuevo cuando no hay una selección cargada y actualiza el registro
  activo cuando sí existe.
- Se sincronizó el texto y el título del nuevo botón con `_setSaveButtonMode()`: muestra
  **Guardar selección** inicialmente y **Actualizar selección** al cargar un registro del historial.
- Se agregaron estilos en `styles.css` para ubicarlo con `position: fixed` cerca de la esquina
  inferior derecha, mantenerlo por encima de las pestañas y ocultarlo al imprimir.
- Se mantuvo el botón original dentro del menú **Opciones** sin modificar su comportamiento.

**Validación:** se verificaron los tres archivos modificados y `git diff --check` finalizó sin
errores. No existe un controlador de pruebas disponible en el workspace ni un entorno de ejecución
JavaScript local para ejecutar validaciones adicionales del navegador.

---

## 2026-11-24 22:35 — Auditoría de preparación para beta y continuidad entre equipos

**Solicitud:** realizar una revisión crítica global de arquitectura, prácticas de programación,
funcionalidad y estética, sin cambiar el código; luego actualizar el historial y publicar el estado
en GitHub para continuar desde otro computador.

**Alcance y resultado de la revisión:**
- Se leyó este historial y se inspeccionó la estructura de los módulos, el flujo de cálculo,
  persistencia, controles de interfaz y pantalla inicial en navegador. La auditoría no modificó
  código.
- La herramienta ya cubre selección, geometría y cálculo de ejes, costeo, oferta, codificación,
  catálogos, historial y exportación. La recomendación general es consolidar fiabilidad y
  verificabilidad antes de añadir más módulos.
- **Prioridad P0, previa a beta:** crear pruebas de regresión de cálculos contra casos aprobados y
  hojas de referencia; unificar validación de entradas/unidades y evitar exportar resultados
  incompletos; hacer visibles y recuperables los fallos de persistencia, respaldos y conflictos.
- **Prioridad P1, durante la preparación:** reducir gradualmente dependencias globales y lógica de
  persistencia duplicada; establecer versionado de esquema para archivos compartidos; añadir
  validación automática y una rutina reproducible de publicación.
- **Prioridad P2:** mejorar etiquetas y accesibilidad de controles/diálogos, adaptar la interfaz a
  pantallas menores, revisar el botón flotante porque puede cubrir campos, documentar operación y
  gestionar la disponibilidad de bibliotecas CDN sin conexión.
- No se encontró una suite automatizada de pruebas ni configuración de build/CI en la raíz revisada.
  Los cálculos se coordinan en varios módulos; los archivos se cargan mediante scripts globales en
  orden explícito. La persistencia local y por archivos vinculados no siempre informa claramente de
  errores de guardado. Son observaciones de auditoría para planificar, no cambios realizados.

**Decisiones de alcance confirmadas por el usuario:**
- La beta inicial se dirigirá a escritorio con Chrome/Edge.
- Los datos se compartirán mediante archivos JSON en carpetas sincronizadas.
- Los resultados son apoyo de ingeniería y deben ser revisados/aprobados por un ingeniero; no se
  consideran aprobación autónoma del diseño.

**Estado de código y publicación:**
- La auditoría no alteró código. Al inicio de esta tarea había cambios locales pendientes de la
  tanda anterior del botón flotante y su ajuste visual en `index.html`, `records.js` y `styles.css`,
  además de sus entradas de historial.
- Se actualizará y publicará ese conjunto en la rama `dev` (`origin/dev`). `main` se mantiene sin
  cambios y no se solicita desplegar GitHub Pages.

**Contexto para iniciar el siguiente chat en el otro PC:**
- Hacer `git checkout dev` y `git pull origin dev`; comprobar `git status` y leer esta entrada junto
  con las prioridades P0 anteriores. Continuar el trabajo en `dev`; no fusionar ni publicar en
  `main` sin autorización explícita.
- Empezar acordando casos de cálculo de referencia para convertirlos en pruebas repetibles, después
  abordar validación/persistencia. No iniciar una reescritura completa de arquitectura.
- Prompt sugerido: “Lee `FILES/Historial_Chat_Desarrollo.md` y continúa el plan de preparación para
  beta en la rama `dev`. Mantén el alcance acordado (Chrome/Edge de escritorio, JSON compartido en
  carpeta sincronizada, revisión humana de cálculos). Comencemos por definir e implementar pruebas
  de regresión de los cálculos, sin publicar en `main`.”

**Validación:** el diff será revisado y comprobado con `git diff --check`; la rama remota se
verificará después de publicar. No se ejecutarán pruebas funcionales nuevas en esta tarea.

---

## 2026-11-25 11:55 — Auditoría crítica profunda por dimensiones (arquitectura, prácticas, funcionalidad y estética)

**Solicitud:** repetir la auditoría global con un nivel de profundidad sustancialmente mayor en los cuatro ejes (arquitectura, prácticas de programación, funcionalidad y estética), sin modificar el código de la aplicación; generar un listado exhaustivo y accionable de recomendaciones por aspecto para construir después un plan de mejoras; actualizar este historial y publicar en `origin/dev` para continuar desde otro computador.

**Metodología aplicada:** inspección estática línea por línea de los 19 módulos JavaScript, `index.html` (2.238 líneas), `styles.css` (1.928 líneas), `.gitignore`, `FILES/Variables_Plantilla_Cotizacion.md` y el estado interno del repositorio Git (`.git/refs` e índice). No se alteró ningún archivo de código ni de estilos.

### 1. Arquitectura y gestión de datos / repositorio

**Hallazgos críticos y estructurales:**
- **Higiene crítica del repositorio Git:**
  1. Existen archivos ocultos `desktop.ini` generados por sincronización de escritorio (Google Drive / Windows Explorer) **dentro de `.git/refs/`** (`refs/heads/desktop.ini`, `refs/remotes/origin/desktop.ini`, `refs/tags/desktop.ini` y 30 rutas bajo `refs/agents/...`). Esto provoca errores fatales en `git fetch` (`fatal: bad object refs/.../desktop.ini`).
  2. Aunque `.gitignore` incluye `desktop.ini`, `.tmp_docx_out/` y `.tmp_docx_template/`, **siguen versionados en el índice de Git** 86 archivos de esas rutas porque fueron confirmados antes de añadirse las reglas de exclusión.
  3. `FILES/registros.json` (raíz de `FILES/`) está versionado en Git (confirmado en `01239d1`), exponiendo datos operativos en el repositorio y generando confusión frente a la ubicación oficial `FILES/DATABASE/registros.json`.
- **DOM como bus de estado y acoplamiento en cascada:** no existe un modelo numérico central de la selección actual. `calculator.js` formatea resultados con `toLocaleString('es-CO')` y los escribe en `<input>` del DOM; acto seguido, `shaft.js`, `og_shaft.js`, `coding.js`, `gradient.js` y `offer.js` releen esos textos formateados desde el DOM y los vuelven a parsear con 5 funciones distintas (`codParseNum`, `ogParseNum`, `gradReadNumEsCO`, `_num`, `parseFloat`). Esto introduce redondeos intermedios (p. ej. `potenciaRequerida` redondeada a 2 decimales antes de alimentar `gradient.js`) y fragilidad por formato regional.
- **Divergencia de reconexión al inicio (bug de datos obsoletos en equipo compartido):** al recargar la página (`DOMContentLoaded`), solo `propellers.js` y `standard_agitators.js` releen el JSON vinculado en disco y actualizan memoria/`localStorage`. Los otros **6 módulos** (`database.js`, `materials.js`, `costeo_db.js`, `records.js`, `clients.js`, `staff.js`) ejecutan `TryAutoReconnect()` haciendo únicamente `setFileHandle(handle)` y `markSynced(await readText(handle))`, **sin cargar el contenido del archivo en memoria**. Resultado: si otro usuario actualizó `clientes.json` o `registros.json` en Google Drive mientras esta pestaña estaba cerrada, la aplicación arranca mostrando datos viejos de `localStorage`, pero marca como `lastSyncedText` el texto nuevo del disco, **anulando la guardia de conflicto** y sobrescribiendo silenciosamente los cambios ajenos en el siguiente guardado.
- **Asimetría de madurez entre los 8 módulos de bases de datos:**
  - *Estándar alto (`propellers.js`, `standard_agitators.js`):* cola de promesas (`enqueue`) que serializa escrituras concurrentes, `checkConflict(..., requireRead = true)`, validación estricta de esquema con `version: 1`, y preservación del `handle` + mensaje visible si falla una escritura.
  - *Estándar legado (los otros 6 módulos):* escrituras `_writeFile()` tipo *fire-and-forget* sin cola (dos ediciones rápidas pueden entrelazar `createWritable()`), `requireRead = false`, estructuras heterogéneas (`registros.json`, `materiales.json` y `partes_costeo.json` guardan arrays crudos sin `version`, mientras `database`, `clients` y `staff` usan objetos `{ version: 1, ... }`), y en caso de error de E/S hacen `_fileHandle = null` silenciosamente sin avisar al usuario.
- **Carga global por orden estricto de 19 `<script>`:** sin namespaces ni módulos ES; el orden en `index.html` es frágil (p. ej. `propellers.js` ejecuta `NFS_PROPELLERS.load()` en el nivel superior durante la carga y depende de que `PROPELLERS`, `PROP_WEIGHT`, `TYPE_TO_WEIGHT`, `APP_TO_COD` y `COD` ya existan en `window`).
- **Dependencias externas por CDN sin fijación de integridad ni respaldo offline:** `ExcelJS` (`costeo.js`), `SheetJS/xlsx` (`records.js`, `materials.js`, `costeo_db.js` — con 3 cargadores duplicados `_ensureXLSX*`) y `PizZip` (`offer.js`) se descargan bajo demanda desde `cdn.jsdelivr.net` sin atributo `integrity` (SRI) ni copia local para trabajo en planta sin internet.

**Recomendaciones de Arquitectura:**
- **R-ARQ-01 (P0):** Limpiar el repositorio en `dev`: `git rm --cached -r .tmp_docx_out .tmp_docx_template desktop.ini FILES/desktop.ini FILES/registros.json`, eliminar los `desktop.ini` dentro de `.git/refs/` y documentar cómo excluir `.git/` de la indexación/personalización de carpetas de Windows/Drive.
- **R-ARQ-02 (P0):** Corregir la reconexión automática en los 6 módulos legados para que, al reconectar un `handle` con permiso en el arranque, **lean, validen e hidraten en memoria + `localStorage`** el contenido actual del archivo en disco antes de fijar `markSynced`.
- **R-ARQ-03 (P0):** Extraer en `persist.js` un adaptador único de repositorio (`createSyncedStore({ key, schemaVersion, validate, serialize, defaults })`) que unifique para las 8 bases: cola de escritura serializada, `checkConflict` estricto, manejo visible de errores sin desconectar en silencio y reconexión consistente.
- **R-ARQ-04 (P1):** Introducir un objeto de estado numérico calculado en memoria (similar a `_cstComputed` en `costeo.js`, p. ej. `NFS_CALC_STATE`) como fuente única de verdad entre Selección, Geometría, Eje, Gradiente, Codificación y Oferta, dejando el DOM exclusivamente para presentación.
- **R-ARQ-05 (P1):** Unificar el envoltorio de esquema `{ version: 1, updatedAt, items: [...] }` en los 3 JSON que aún usan arrays en raíz (`registros`, `materiales`, `partes_costeo`), manteniendo lectura retrocompatible con arrays legados.
- **R-ARQ-06 (P2):** Centralizar un único cargador de librerías externas con SRI y copia local en `FILES/VENDOR/` (o `vendor/`) como *fallback* automático cuando no haya conexión a internet en visitas a planta.

---

### 2. Prácticas de programación, calidad de código y seguridad

**Hallazgos específicos en el código:**
- **Bugs latentes de conversión numérica y localización (`parseFloat` vs `es-CO`):**
  - En `shaft.js` (línea 196): `const Pmotor = parseFloat(P_str) || 0;` lee `#motorCercano` (que usa punto decimal con `.toFixed(2)`), pero `sh_L1/L2/L3` usan `parseFloat` mientras `L` usa `codParseNum(L_str)`. Si algún campo pasa a formatearse con `fmt()`, `parseFloat("1,50")` truncará silenciosamente a `1`.
  - En `calculator.js` (líneas 247-248, 260, 274): `parseFloat(el.value) || 0` (y `viscosidad || 1`, `densidad || 1`, `_num('cst_dolar') || 1`, `_num('cst_cantidad') || 1`) convierte entradas vacías, `0` o errores de tipeo en valores por defecto silenciosos (`1`), ocultando entradas inválidas en lugar de señalizarlas.
- **Excepción no capturada que interrumpe la cascada de cálculo:** en `shaft.js` (línea 239), `propWeight(n)` lanza `throw new Error(...)` si una propela tiene peso inválido; como `calculate()` invoca `calculateShaft()` antes que `calculateOG()` sin `try/catch`, un fallo ahí aborta `calculateOG()`.
- **Vulnerabilidad XSS / rotura de documento en ventana emergente (`generarMemoriaEje` en `og_shaft.js`, líneas 224-311):** los campos `nombreTanque`, `tagAgitador`, `fecha` y `cliente` se interpolan **sin escapar HTML** dentro de `w.document.write(html)`. Un cliente o tanque con caracteres `<`, `>` o `"` (frecuente para pulgadas, p. ej. `Tanque 3" <A>`) rompe el marcado HTML del reporte imprimible o inyecta scripts. También en `calculator.js` (`buildReferenceTable`, línea 424) `p.label` y `p.intensidad` se insertan con `innerHTML` sin escapar.
- **Colisión y polución del espacio global (`window`):** decenas de funciones auxiliares cortas (`fmt`, `fmtS`, `setPass`, `_e`, `_esc`, `_num`, `_set`) viven en el ámbito global. Por ejemplo, `og_shaft.js` depende implícitamente de `fmt()` (definida en `calculator.js`) y de `setPass()` y `TUBE_SCH40/80` + `SIGMA_Y` (definidas en `shaft.js`), sin declararlo ni validarlo.
- **Código muerto / referencias huérfanas:**
  - `costeo_db.js` llama en dos sitios (`closeCostPartsModal` línea 887 e `importCostPartsFromExcel` línea 1044) a `if (typeof refreshCosteoCatalogSelectors === 'function') refreshCosteoCatalogSelectors()`, pero **esa función no existe en todo el proyecto**; al cerrar el modal de Partes o importar desde Excel, los `<select data-field="codigo">` de las filas actuales de Costeo **no se reconstruyen** hasta que el usuario cambie manualmente la categoría.
  - `dblink.js` (líneas 221-225) captura con `catch (_) {}` cualquier JSON inválido al vincular por carpeta y **aun así vincula el archivo y hace `markSynced(text)`**, de modo que el siguiente cambio local sobrescribirá un archivo externo corrupto o de otra estructura sin haber avisado jamás.
  - En `costeo_db.js` (`exportCostPartsJSON`, línea 975), el archivo descargado se llama `costeo_partes.json`, mientras que `dblink.js` y `FILES/DATABASE/` esperan el nombre **`partes_costeo.json`**, causando desconexión si se exporta y copia a `DATABASE`.
- **Ausencia total de pruebas automatizadas y linters:** cálculos críticos de ingeniería (potencia, caudal, geometría cónica, esfuerzos de eje macizo/tubular, velocidades críticas, fórmulas de presupuesto y normalizador XML de Word) carecen de pruebas unitarias repetibles.

**Recomendaciones de Prácticas de Programación:**
- **R-PRG-01 (P0):** Crear una suite ligera de pruebas automatizadas sin dependencias pesadas (usando el runner nativo `node --test` de Node.js) que valide las funciones puras de cálculo contra casos patrón de las hojas Excel de referencia (`SELECCION DE AG`, `Cálculo del eje agitador_.xlsx`, `CA_NNN_26_PRESUPUESTO.xlsx` y `CODIGO AGITADOR 2.xlsx`).
- **R-PRG-02 (P0):** Corregir los 3 defectos puntuales detectados en la revisión estática: (a) implementar `refreshCosteoCatalogSelectors()` en `costeo.js` (llamando a `renderMatRows()`), (b) corregir el nombre de exportación `costeo_partes.json` → `partes_costeo.json` en `costeo_db.js`, y (c) no silenciar errores de JSON al vincular archivos en `dblink.js`, `materials.js` y `costeo_db.js`.
- **R-PRG-03 (P0):** Escapar todas las interpolaciones HTML restantes (`generarMemoriaEje` en `og_shaft.js` y `buildReferenceTable` en `calculator.js`) centralizando una única utilidad `NFS_UTIL.escapeHtml()` y `NFS_UTIL.parseNumber()` / `NFS_UTIL.formatNumber()`.
- **R-PRG-04 (P1):** Reemplazar los *fallbacks* silenciosos (`|| 0`, `|| 1`) en entradas numéricas por validación explícita con `valueAsNumber` y `Number.isFinite()`, propagando `NaN` de forma controlada hacia la UI (`–` + mensaje de campo inválido) en vez de calcular con `1` implícito.
- **R-PRG-05 (P1):** Añadir configuración mínima de ESLint (`eslint.config.js`) para navegador con declaración explícita de globales compartidos, detectando variables no definidas, funciones huérfanas y sombras de nombres antes de cada commit.

---

### 3. Funcionalidad, cálculos de ingeniería y flujos de negocio

**Hallazgos funcionales y de dominio:**
- **Persistencia incompleta en el Historial de Selecciones (`records.js`):**
  - `gatherSelectionData()` guarda datos de Selección (pestaña ①), Codificación y Costeo (`[id^="cst_"]`), y guarda `STANDARD_PRODUCT_FIELDS` (que cubre parte de Eje/OG), pero `restoreSelectionData()` **solo restaura `agitatorProductFields` cuando `!rec.standardApplication`** y **nunca llama a `ogOnMaterialChange()` ni sincroniza la pestaña ④ Gradiente (`grad1_mu`, `grad2_*`) ni la pestaña ⑥ Codificación de partes**. Más aún: si se cambia `og_material` al restaurar, `restoreSelectionData` asigna el `<select>` pero hay que verificar que `og_sigmaS`/`og_sigmaT` editados manualmente se preserven y que `calculateOG()` y `calculateShaft()` se ejecuten al restaurar.
  - La exportación de un registro a Excel (`exportRecordToExcel` en `records.js`) **no incluye** las secciones nuevas añadidas posteriormente: ni el resumen del presupuesto/precio comercial de Costeo, ni las consideraciones técnicas/comerciales separadas (internas vs. cliente), ni las separaciones individuales `%D2/%D3/%D4`, ni el modo manual de longitud de eje, ni el modelo estándar aplicado (aunque sí viajan ocultos en el JSON de `NFS_DATA`).
- **Coexistencia confusa de dos motores de cálculo de eje (`page2` oculta vs `page3` visible):**
  - La pestaña `② Diseño del Eje` (`page2`, `shaft.js`) está oculta con `style="display:none"` en la barra de navegación, mientras `② Eje (OG)` (`page3`, `og_shaft.js`) está visible. Sin embargo, **`shaft.js` se sigue ejecutando en cada `calculate()`**, y el módulo de **Agitadores Estándar** (`standard_agitators.js`) toma sus campos constructivos (`sh_diam_in`, `sh_material`, `sh_schedule`, `sh_FS`, etc.) de `page2` (que el usuario no puede ver ni editar en interfaz salvo a través del modal de estándares). Además, `shaft.js` incluye verificación de velocidad crítica (`0.9 * Ncr >= RPM`) y carga radial del motorreductor que `og_shaft.js` **no calcula**, dejando al ingeniero sin visibilidad de velocidad crítica en la pestaña activa.
- **Inconsistencia en porcentajes de la pestaña Costeo (`page4`):**
  - `cst_margen_materiales_pct` y `cst_margen_ingenieria_pct` se ingresan en porcentaje entero (`30` = 30 %), pero justo debajo `cst_imprevistos_pct` (`0.05`), `cst_financiero_pct` (`0.011`), `cst_administrativos_pct` (`0.02`), `cst_comision_pct` (`0.02`) y `cst_polizas_pct` (`0`) llevan la etiqueta **`(%)` pero exigen decimales fraccionarios (`0` a `0.99`)**. Si un usuario escribe `5` creyendo poner `5 %` (como hizo arriba con `30 %`), el formulario queda inválido (`max="0.99"`) o, si escribe `0.5`, aplica **50 %** en lugar de **0,5 %**. Es un riesgo alto de error en cotizaciones reales.
- **Desconexión de viscosidad y actualización en pestaña Gradiente (`gradient.js`):**
  - `calculateGradientTab1()` solo se recalcula al cambiar de pestaña hacia `page5` o al editar `grad1_mu`, pero no al final de `calculate()` si el usuario imprime todas las pestañas. Además, usa por defecto `μ = 0.001 Pa·s` (agua) sin ofrecer un botón o sincronización opcional con la viscosidad en `cps` de la pestaña ① (`1 cP = 0.001 Pa·s`), lo que puede llevar a calcular `G` con viscosidad de agua para un fluido distinto.
- **Desincronización entre encabezado principal y encabezado de Costeo:**
  - `updateCostingFromSelection()` copia `cotizacion` → `cst_cotizacion_no` y `agitadorSeleccionado` → `cst_codigo_equipo` **solo cuando el destino está vacío (`if (el && !el.value)`)**, y **nunca sincroniza `tagAgitador` → `cst_tag` ni `proceso` → `cst_aplicacion`**. Si el usuario corrige el número de cotización o cambia de agitador después del primer cálculo, `cst_cotizacion_no` y `cst_codigo_equipo` quedan congelados con el valor viejo, provocando discrepancias entre el `.xlsx` de Presupuesto y el `.docx` de Oferta.
- **Generación de oferta Word (`offer.js`) y validaciones previas:**
  - En `_offerCurrentData()`, existen dos propiedades muertas/engañosas (`monedaOferta: 'COP (Pesos colombianos)'` y `sitioEntrega: 'En sus instalaciones...'`) que luego son sobrescritas por `Object.assign(map, data.costeoOferta)` en `_buildOfferPlaceholderMap()`.
  - `generateOfferDraft()` permite exportar una oferta Word incluso cuando hay **advertencias críticas activas** en la selección: dimensiones de cono inválidas (`volumenUtil = NaN` → `–` en Word), propelas fuera de la altura del tanque (`geometryWarning`), nivel de agitación fuera del rango recomendado, o potencia requerida superior a la instalada en un estándar, sin pedir confirmación explícita al ingeniero.
  - Solo reemplaza variables en `word/document.xml`, pero **no procesa encabezados ni pies de página** (`word/header1.xml`, `word/footer1.xml`), donde las plantillas corporativas suelen colocar `{{cotizacion}}`, `{{fecha}}` o `{{cliente}}`.
- **Escalabilidad y gestión del Historial y Catálogos:**
  - El modal de Historial (`records.js`) carece de **buscador/filtro** por cliente, cotización, código o fecha; con decenas o cientos de cotizaciones compartidas en equipo será difícil localizar un registro.
  - No existe indicador de **"cambios sin guardar"** (*dirty state*) ni advertencia `beforeunload`: si se carga un registro o se edita un presupuesto largo y se cierra la pestaña o se carga otro registro accidentalmente, se pierde el trabajo.
  - En `materials.js` la edición en tabla (`_editMaterial`) no expone la columna `pesoUnitario` (solo se edita vía Excel), aunque sí existe en el modelo de datos.

**Recomendaciones de Funcionalidad:**
- **R-FUN-01 (P0):** Unificar la convención de entrada de **todos** los campos porcentuales de Costeo (`imprevistos`, `financiero`, `administrativos`, `comisión`, `pólizas`) al mismo formato humano (`5` = 5 %) ya usado en los márgenes, con migración automática de registros antiguos igual a `cst_margenes_formato`.
- **R-FUN-02 (P0):** Implementar compuerta de validación previa a exportar Oferta Word y Presupuesto Excel: bloquear si hay datos geométricos/numéricos inválidos (`NaN`) y mostrar un resumen de advertencias de ingeniería activas (RPM > máx, nivel fuera de rango, potencia > motor estándar, eje fuera de rango) exigiendo confirmación consciente antes de emitir el documento.
- **R-FUN-03 (P0):** Extender `offer.js` para reemplazar variables también en `word/header*.xml` y `word/footer*.xml` del `.docx`, y documentar en `FILES/Variables_Plantilla_Cotizacion.md` las variables de tanque cónico (`fondo_tanque`, `altura_cono`, `diametro_fondo_cono`) que ya existen en código pero faltaban en la tabla de la guía.
- **R-FUN-04 (P1):** Resolver la dualidad `shaft.js` vs `og_shaft.js` con criterio de ingeniería: definir si la verificación de velocidad crítica y los parámetros guardados por `standard_agitators.js` deben integrarse/mostrarse en la pestaña activa `② Eje (OG)` o si `Diseño del Eje` debe rehabilitarse como subvista avanzada.
- **R-FUN-05 (P1):** Sincronizar de forma reactiva (salvo edición manual explícita) `cotizacion`, `tagAgitador`, `proceso` y `agitadorSeleccionado` con los campos de encabezado de Costeo; añadir buscador en Historial de Selecciones y en Partes de Costeo (`costPartsModal`, que hoy lista cientos de partes sin filtro).
- **R-FUN-06 (P1):** Añadir control de cambios sin guardar (*dirty state* + aviso `beforeunload` + botón **"Nueva selección / Limpiar formulario"** para salir limpiamente del modo `Actualizar selección` sin recargar el navegador).

---

### 4. Estética, experiencia de usuario (UX), accesibilidad e impresión

**Hallazgos visuales y de interfaz:**
- **Numeración rota en la barra de pestañas (`index.html`, líneas 156-165):** al haberse ocultado `tabBtn2`, las pestañas visibles muestran: `① Selección de Agitador`, `② Eje (OG)`, `③ Costeo Agitador`, **`④ Gradiente de Floculación`**, **`④ Decodificador`** (número ④ duplicado), `⑤ AGITADORES ESTÁNDAR` (única en MAYÚSCULAS sostenidas) y `⑥ Codificación de partes`.
- **Numeración heredada inconexa en Sección 4 Resultados (`index.html`, líneas 534-589):** dentro de `"4. RESULTADOS"`, los campos saltan a `"6. Nivel de agitación obtenido"`, `"7. Potencia requerida"`, `"8. Agitador seleccionado"`, `"9. Motoreductor seleccionado"` y tarjetas `"10..13"` (vestigio de la numeración de filas del Excel original, sin ítems 5).
- **Colisión visual del botón flotante (`#btnFloatingSaveSelection`) y z-index:**
  - Ubicado fijo en `right: 24px; bottom: 24px; z-index: 1500`. Como `.modal-overlay` tiene `z-index: 1000`, **el botón flotante "Guardar selección" permanece visible y clicable ENCIMA del fondo oscuro y encima de los botones "Cerrar / Exportar" del pie de los 7 modales** (`dbModal`, `recModal`, `clientsModal`, `staffModal`, `materialsModal`, `costPartsModal`, `dbLinkModal`). Además, en las páginas principales cubre los últimos controles inferiores derechos si no hay `padding-bottom` suficiente.
- **Inconsistencia entre dos sistemas de modales distintos:** 7 ventanas usan `<div class="modal-overlay hidden">` (que **no atrapan el foco del teclado, no se cierran con la tecla `Escape`** y permiten hacer tabulación hacia el formulario de atrás), mientras que 3 editores recientes (`#propellerEditor`, `#standardEditor`, `#processRecommendationsDialog`) usan `<dialog>` nativo con `showModal()`.
- **Accesibilidad (a11y) y usabilidad de formularios:**
  - La mayoría de los `<label class="field-label">` en `page1`, `page2`, `page3` y `page4` **no tienen atributo `for="..."`** vinculado al `id` del `<input>`/`<select>`, impidiendo hacer clic en la etiqueta para enfocar el campo y dejando a lectores de pantalla sin nombre accesible.
  - Uso intensivo de diálogos bloqueantes nativos `alert()`, `confirm()` y `prompt()` (más de 45 ocurrencias) para validaciones, errores y confirmaciones, rompiendo la estética institucional y bloqueando el hilo principal.
  - La barra `.tab-nav` carece de semántica `role="tablist"` / `role="tab"` / `aria-selected`.
- **Rigidez de diseño (`min-width: 900px` en `body`) y desbordamiento en ventanas divididas:**
  - `body { min-width: 900px; }` fuerza scroll horizontal global en portátiles con pantalla dividida (50 % de 1366 px o 1536 px), salvo en la pestaña 8 donde se parcheó con `body.parts-page-active { min-width: 0; }`.
  - En `.two-col-layout`, la columna derecha del diagrama es fija de `480px` sin `@media` query para apilarse bajo `1150px`, comprimiendo en exceso la tabla de 8 columnas de propelas (`.prop-row` suma ~700 px rígidos en CSS Grid).
- **Defecto grave al imprimir (`@media print` en `styles.css`, línea 2088):**
  - `.page-content.hidden { display: block !important; }` fuerza a que al pulsar **"🖨 Imprimir"** se impriman simultáneamente **las 8 pestañas completas** —incluyendo la pestaña oculta `page2` (Diseño del Eje), el Decodificador vacío, el catálogo completo de Agitadores Estándar, la tabla de precios internos/márgenes de Costeo y el codificador de linternas—, exponiendo información interna o generando decenas de páginas no deseadas.

**Recomendaciones de Estética y UX:**
- **R-UX-01 (P0):** Corregir `z-index` del botón flotante (`< 1000` u ocultarlo cuando haya cualquier modal/diálogo abierto), añadir espacio inferior de seguridad en `.main-content` (`padding-bottom: 88px`) y corregir la secuencia numérica y capitalización de las pestañas (`①` a `⑦`) y de los ítems de `"4. RESULTADOS"`.
- **R-UX-02 (P1):** Rediseñar `@media print` para que imprima únicamente la pestaña activa (o un modo de "Ficha técnica de selección" limpio sin pestañas administrativas ni márgenes internos de costeo).
- **R-UX-03 (P1):** Migrar progresivamente los `<div class="modal-overlay">` al elemento nativo `<dialog>` (o añadirles cierre con `Escape` y gestión de foco) y sustituir los `alert`/`prompt` más frecuentes por modales propios y notificaciones tipo *toast* diferenciadas por severidad (éxito, advertencia, error persistente).
- **R-UX-04 (P2):** Eliminar `min-width: 900px` del `body`, añadir *breakpoints* responsivos (`@media (max-width: 1200px)` para apilar `.two-col-layout` y permitir scroll horizontal local en `.propeller-table`), y asociar todos los `<label for="...">` con sus controles.

---

### Síntesis para el próximo paso (construcción del Plan de Mejoras en el otro PC)

Se recomienda estructurar el Plan de Mejoras en **4 fases incrementales sobre la rama `dev`** (sin tocar `main` hasta cerrar Fase 2):
1. **Fase 0 — Saneamiento de repositorio y bugs inmediatos (rápida, bajo riesgo):** R-ARQ-01 (limpieza de Git y `.git/refs`), R-PRG-02 (`refreshCosteoCatalogSelectors`, nombre `partes_costeo.json`, validación JSON al vincular), R-PRG-03 (escape XSS en memoria de eje) y R-UX-01 (numeración de pestañas y `z-index` del botón flotante).
2. **Fase 1 — Integridad de datos compartidos y red de seguridad de cálculos (bloqueante para beta):** R-ARQ-02 + R-ARQ-03 (reconexión real desde disco + adaptador único `createSyncedStore` con cola de escritura), R-PRG-01 (suite `node --test` contra casos patrón de los Excel originales) y, al cierre de la fase, **corroboración manual en navegador real de todos los cambios implementados en Fase 0 y Fase 1** (no validados funcionalmente durante su implementación por falta de Node.js/navegador en el entorno de la sesión).
3. **Fase 2 — Coherencia funcional y compuertas de ingeniería (bloqueante para beta):** R-FUN-01 (porcentajes unificados en Costeo), R-FUN-02 (validaciones previas a exportar Word/Excel), R-FUN-03 (headers/footers en `.docx` + guía de variables), R-FUN-04 (definición `shaft.js` vs `og_shaft.js`) y R-UX-02 (impresión controlada).
4. **Fase 3 — Desacoplamiento interno, ergonomía y trabajo offline (mejora continua):** R-ARQ-04 (estado numérico central), R-ARQ-05 (versionado uniforme de JSON), R-ARQ-06 (librerías locales offline), R-FUN-05/06 (buscadores en Historial/Partes, *dirty state*, botón "Nueva selección"), R-FUN-07 (revisar si el modelo de cálculo de `shaft.js`, hoy desactivado por R-FUN-04, aporta algo que `og_shaft.js` no cubra antes de decidir si se elimina definitivamente o se fusiona) y R-UX-03/04 (modales `<dialog>`, etiquetas `for`, diseño adaptable).

**Estado de código y validación:**
- Cero líneas de código de la aplicación modificadas (`*.js`, `index.html`, `styles.css` intactos).
- Único archivo editado: `FILES/Historial_Chat_Desarrollo.md`, verificado con `git diff --check` y publicado en `origin/dev` (`main` permanece intacta).

---

## 2026-12-02 12:20 — Registro del LLM/asistente usado en cada actualización

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Solicitud:** que, a partir de ahora, cada vez que se actualice este historial se indique con cuál
LLM (modelo o asistente de IA) se trabajó esa tanda de cambios, para dejar constancia de qué
herramienta generó cada entrada.

**Cambios implementados:**
- Se añadió una nota en la cabecera del documento señalando que, desde esta fecha, cada entrada
  incluye un campo **`LLM:`** indicando el asistente/modelo utilizado.
- Se agregó el punto **4** en la sección **"Cómo se mantiene actualizado"** formalizando esta regla:
  toda entrada nueva debe llevar, justo debajo del encabezado fechado, una línea `LLM:` con el
  nombre del asistente o modelo usado (o la herramienta, si el modelo exacto no se puede precisar).
- Esta misma entrada sirve de primer ejemplo del formato.

---

## 2026-12-03 10:36 — Reorganización de "2. CARACTERÍSTICAS DEL TANQUE": perfil, fondos y cuerpo cónico

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Solicitud:** reorganizar la sección "2. CARACTERÍSTICAS DEL TANQUE" con cinco puntos: (a) renombrar
"Tipo de tanque" a "Perfil transversal"; (b) añadir la opción "Toriesférico" al fondo del tanque,
con su representación gráfica; (c) añadir "Geometría del cuerpo principal" (Cilíndrico vertical /
Cónico), con diámetro superior/inferior para el caso cónico, su representación gráfica y su efecto
en la relación diámetro de propela/diámetro de tanque (Rp) de la sección de ubicación de la propela;
(d) mostrar los campos calculados de esta sección con dos cifras decimales; (e) actualizar este
historial.

**Análisis realizado:**
- Se revisó `index.html` (sección 2), `calculator.js` (cálculo de tanque, Rp y listeners de
  alternancia de campos), `diagram.js` (diagrama de elevación y vista superior) y `agitator_geometry.js`
  (posición de propelas) para entender cómo el diámetro del tanque, el fondo cónico existente y la
  posición de cada propela se combinaban hoy en el cálculo de Rp y en el dibujo del tanque.
- Se identificó que el fondo cónico ya existente (`fondoConico`/`alturaCono`/`diametroFondoCono`)
  podía generalizarse junto con el nuevo fondo toriesférico y el nuevo cuerpo cónico bajo un mismo
  modelo de "perfil de diámetro vs. altura", evitando triplicar la lógica de volumen/diagrama.

**Cambios implementados:**
- Nuevo módulo compartido `tank_shape.js` (cargado antes de `diagram.js` y `calculator.js`) con
  `readCircularTankShape()`, `tankDiameterProfile()`, `diameterAtHeight()` y `tankVolumeAtHeight()`:
  centraliza la geometría del tanque circular (cuerpo cilíndrico o cónico; fondo plano, cónico o
  toriesférico) en un único perfil de puntos `{altura, diámetro}`, usado tanto por `calculator.js`
  como por `diagram.js`. El fondo toriesférico se aproxima como un casquete esférico (muestreado en
  20 segmentos) definido únicamente por su altura; el volumen se integra sumando volúmenes de
  frustum entre muestras consecutivas del perfil (fórmula que también reproduce exactamente el
  cilindro y el cono ya existentes, sin cambiar sus resultados previos).
- `index.html`: la etiqueta "Tipo de tanque" pasó a "Perfil transversal" (mismos `id`/`name`, sin
  romper compatibilidad). Se añadió la opción "Toriesférico" a "Fondo del tanque" (con su propio
  campo "Altura del fondo toriesférico" y nota de validación), y una nueva sección "Geometría del
  cuerpo principal" (Cilíndrico vertical / Cónico) con los campos "Diámetro superior" / "Diámetro
  inferior" para el caso cónico (mutuamente excluyente con el fondo conformado: al elegir cuerpo
  cónico el fondo queda forzado a plano, ya que el cuerpo ya cierra en el diámetro inferior).
- `calculator.js`: `calculate()` reescribe el bloque de tanque usando el perfil compartido (área
  superficial evaluada al nivel de líquido, volumen útil por integración del perfil); nueva función
  `updateTankFieldVisibility()` centraliza el show/hide de los grupos de campos (perfil, cuerpo,
  fondo); el cálculo de Rp por propela ahora usa el diámetro del tanque a la altura real de cada
  propela (`geometry.positions`) en vez de un diámetro nominal constante, aplicando así la forma del
  tanque (cónico o con fondo conformado) a la relación propela/tanque. Se añadieron validaciones y
  notas de advertencia para las nuevas combinaciones de dimensiones inválidas.
- `diagram.js`: `_diagRenderPanel()` se generalizó para dibujar el contorno del tanque (y su
  `clipPath` de líquido/bafles) a partir del mismo perfil de alturas/diámetros, soportando de forma
  uniforme el tanque plano, cónico, toriesférico y de cuerpo cónico (incluye anotaciones "Hc/Øf" para
  el fondo cónico y "Hf" para el toriesférico, y un rótulo de diámetro superior/inferior para el
  cuerpo cónico). La vista superior añade un círculo punteado interior cuando el diámetro de la base
  difiere del diámetro superior (cuerpo cónico o fondo conformado).
- `records.js` y `offer.js`: se extendió la captura/restauración/exportación (Excel y XML de
  respaldo) y el mapa de variables de la oferta Word con `geometriaCuerpo`, `diametroSuperior`,
  `diametroInferior` y `alturaTorisferico`, manteniendo compatibilidad con registros antiguos (sin
  estos campos se asume cuerpo cilíndrico y fondo plano).
- Formato de los campos calculados de la sección 2 (`areaSuperficial`, `volumenUtil`,
  `diametroEquiv`) a dos cifras decimales (antes 4, 4 y 3 respectivamente).
- `FILES/Variables_Plantilla_Cotizacion.md`: se documentaron `geometria_cuerpo`, `diametro_superior`,
  `diametro_inferior` y `altura_fondo_torisferico`, y se completaron `fondo_tanque`, `altura_cono` y
  `diametro_fondo_cono` (ya existían en código pero no estaban documentados).

**Validación:** revisión manual de la geometría (fórmulas de casquete esférico y frustum
verificadas analíticamente contra los casos límite cilindro/cono ya existentes) y de la consistencia
de los nuevos `id`/`name` entre `index.html`, `calculator.js`, `diagram.js`, `records.js` y
`offer.js`. No se contó con Node.js en el entorno de la sesión para ejecutar pruebas automatizadas
ni un navegador para renderizar el diagrama; se recomienda una verificación visual en el navegador
real antes de publicar.

---

## 2026-12-21 14:48 — Implementar `refreshCosteoCatalogSelectors()` (R-PRG-02, punto a)

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Solicitud:** implementar el primer punto de R-PRG-02 de la auditoría del 25-nov-2026: la función
`refreshCosteoCatalogSelectors()`, invocada desde `costeo_db.js` al cerrar el modal de Partes de
Costeo y al terminar una importación desde Excel, no existía en ningún archivo del proyecto, por lo
que esas dos llamadas (protegidas con `typeof ... === 'function'`) no hacían nada en silencio y los
`<select data-field="codigo">` de las filas de materiales ya dibujadas en la pestaña ③ Costeo
quedaban con el catálogo desactualizado tras editar/importar partes.

**Análisis realizado:**
- Se confirmó con búsqueda global que `refreshCosteoCatalogSelectors` no estaba definida en ningún
  `.js` del repositorio.
- Se identificó que `_matCodeOptionsHtml(categoria, selectedCode)` (`costeo.js`) arma las `<option>`
  de cada select de código leyendo `NFS_COSTEO_DB.getByCategory(categoria)` en el momento del render,
  y que `renderMatRows()` es la función que reconstruye todas las filas de la tabla de materiales
  (y por tanto vuelve a invocar `_matCodeOptionsHtml` con el catálogo ya actualizado).
- Se verificó que el `<select data-field="categoria">` usa `NFS_COST_CATEGORIES` (lista fija, no
  depende del catálogo editable), por lo que no requiere refresco adicional.

**Cambios implementados:**
- `costeo.js`: se añadió `refreshCosteoCatalogSelectors()` justo después de `renderMatRows()`,
  delegando en esta última para reconstruir la tabla de materiales con el catálogo vigente en
  memoria. No se modificó `costeo_db.js` (las dos llamadas existentes, protegidas con
  `typeof ... === 'function'`, quedan operativas automáticamente al existir la función).

**Validación:** revisión manual de que no existían definiciones duplicadas de la función ni
conflictos de nombre, y de que `costeo_db.js`/`costeo.js` se cargan ambos antes de que el usuario
pueda disparar el cierre del modal o una importación (el `typeof` se evalúa en tiempo de ejecución,
no de carga). No se contó con Node.js ni navegador en el entorno de la sesión para ejecutar pruebas
automatizadas o funcionales; se recomienda verificar en el navegador real que, tras editar o
importar partes y cerrar el modal, el select de código de una fila ya existente ofrece la parte
nueva sin necesidad de cambiar manualmente la categoría.

---

## 2026-12-21 14:51 — Corregir nombre de exportación de partes de Costeo (R-PRG-02, punto b)

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Solicitud:** implementar el segundo punto de R-PRG-02: `exportCostPartsJSON()` en `costeo_db.js`
descargaba el catálogo de partes con el nombre `costeo_partes.json`, mientras que `dblink.js` (y el
archivo real en `FILES/DATABASE/`) usan el nombre `partes_costeo.json` para el enlace automático por
carpeta compartida. Si un usuario exportaba el catálogo y copiaba el archivo descargado tal cual a
`FILES/DATABASE/`, el nombre no coincidía y el enlace automático de `dblink.js` no lo detectaba.

**Cambios implementados:**
- `costeo_db.js`: en `exportCostPartsJSON()`, se cambió el nombre de descarga de `costeo_partes.json`
  a `partes_costeo.json`, alineándolo con `filename: 'partes_costeo.json'` de `dblink.js` y con el
  archivo real `FILES/DATABASE/partes_costeo.json`. Sin cambios de contenido ni de lógica de
  importación (`importCostPartsJSON()` ya aceptaba cualquier nombre de archivo).

**Validación:** revisión manual confirmando que no quedan otras referencias a `costeo_partes.json`
en el código (solo persisten menciones históricas del hallazgo original en este mismo historial). No
se contó con Node.js ni navegador en el entorno de la sesión para ejecutar pruebas funcionales; se
recomienda confirmar en el navegador que el botón "Exportar JSON" del modal de Partes sugiere ahora
`partes_costeo.json` como nombre de archivo.

---

## 2026-12-21 14:52 — No silenciar errores de JSON al vincular archivos (R-PRG-02, punto c)

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Solicitud:** implementar el tercer y último punto de R-PRG-02: en `dblink.js` (vinculación
automática por carpeta `DATABASE`), `materials.js` (`materialsConnectFile`) y `costeo_db.js`
(`costPartsConnectFile`), cuando el archivo JSON seleccionado/detectado estaba vacío o tenía un
formato inválido, el error se silenciaba con `catch (_) {}`. El archivo quedaba igualmente vinculado
(`setFileHandle` + `markSynced(text)`) y la insignia de la interfaz mostraba "vinculado" como si todo
hubiera salido bien, sin que el usuario se enterara de que el contenido real del archivo nunca se
cargó en memoria.

**Cambios implementados:**
- `dblink.js` (`_dbLinkConnectFolder`-equivalente, bucle de `DB_LINK_REGISTRY`): se añadió un arreglo
  `warnings` que acumula, por cada base cuyo `entry.apply(mod, text)` falle, el nombre de la base,
  el archivo y el mensaje de error. El resumen final (`alert` de "Vinculación por carpeta
  completada") ahora incluye una sección adicional listando esas bases vinculadas con contenido
  inválido, dejando claro que se conservaron los datos previos en memoria. Se mantiene el
  comportamiento original de igualmente vincular el archivo (no se interrumpe el flujo), solo se
  deja de ocultar el problema.
- `materials.js` (`materialsConnectFile`) y `costeo_db.js` (`costPartsConnectFile`): el `catch (_) {}`
  que envolvía `importJSON(text)` se reemplazó por un `alert()` inmediato indicando que el archivo se
  vinculó pero su contenido no es un JSON válido para esa base, y que se conservan los datos actuales
  en memoria, incluyendo el mensaje de error original.
- No se modificó la decisión de diseño existente de vincular el archivo igualmente aunque su
  contenido no sea válido (permite, por ejemplo, vincular un archivo recién creado vacío a la espera
  de la primera escritura); solo se corrigió que el usuario se entere cuando eso ocurre.

**Validación:** revisión manual de los tres puntos modificados y de que el resto del flujo
(`setFileHandle`, `markSynced`, `refreshUI`) no cambió. No se contó con Node.js ni navegador en el
entorno de la sesión para pruebas funcionales; se recomienda verificar en el navegador real
vinculando un archivo `.json` vacío o con contenido no-JSON en cada uno de los tres flujos
(conexión individual de Materiales, conexión individual de Partes de Costeo, y "Vincular carpeta
DATABASE…") y confirmar que ahora aparece una advertencia visible en vez de fallar en silencio.

---

## 2026-12-21 14:55 — Numeración de pestañas, ítems vestigiales de "4. RESULTADOS" y z-index del botón flotante (R-UX-01)

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Solicitud:** implementar R-UX-01 de la auditoría del 25-nov-2026: corregir la numeración rota de la
barra de pestañas (`④` duplicado en "Gradiente de Floculación" y "Decodificador"), la capitalización
inconsistente ("AGITADORES ESTÁNDAR" en mayúsculas sostenidas frente al resto en Title Case), los
ítems numéricos vestigiales de "4. RESULTADOS" (saltaban de "Longitud real del eje" a "6., 7., 8.,
9." y luego "10.-13." sin que existiera un "5.", resabio de la numeración de filas del Excel
original) y el `z-index` del botón flotante "Guardar selección", que quedaba clicable por encima de
los 7 modales `modal-overlay`.

**Cambios implementados:**
- `index.html` (barra `.tab-nav`): renumerada la secuencia visible de `④` a `⑦` →
  `④ Gradiente de Floculación`, `⑤ Decodificador`, `⑥ Agitadores Estándar` (capitalización alineada
  con el resto de pestañas), `⑦ Codificación de partes`. No se tocaron los `id` (`tabBtn5`…`tabBtn8`)
  ni los `onclick="switchTab(n)"`, solo el texto visible del botón.
- `index.html` (sección "4. RESULTADOS"): se eliminaron los prefijos numéricos vestigiales `6.`, `7.`,
  `8.`, `9.` de las etiquetas de campo y `10.`-`13.` de las tarjetas resumen, dejando las etiquetas
  sin numerar (igual que el resto de campos de esa misma sección, p. ej. "Longitud real del eje:",
  "Intensidad recomendada:", "Estado:"). No se tocaron los `id` de los campos ni la lógica de
  `calculator.js` que los llena.
- `styles.css`: `.btn-floating-save-sel` bajó su `z-index` de `1500` a `900` (por debajo de
  `.modal-overlay` y `.actions-menu-list`, ambos en `1000`), de modo que ya no queda clicable encima
  del fondo oscuro ni de los botones "Cerrar/Exportar" de los modales. `.main-content` aumentó su
  `padding-bottom` de `40px` a `88px` como espacio de seguridad para que el botón flotante no tape
  los últimos controles de cada pestaña.

**Validación:** revisión manual confirmando que no quedaban referencias a los textos de pestaña
antiguos (`④ Decodificador`, `⑤ AGITADORES ESTÁNDAR`) ni a los prefijos numéricos retirados, y que
los `id`/`onclick` de los botones de pestaña y los `id` de los campos de "4. RESULTADOS" permanecen
intactos. No se contó con Node.js ni navegador en el entorno de la sesión para pruebas visuales; se
recomienda verificar en el navegador real la numeración de pestañas, que el botón flotante ya no
cubra los botones de los modales al abrirlos, y que el espacio inferior añadido no rompa el diseño
en pantallas pequeñas.

---

## 2026-12-21 15:00 — Destrackear `FILES/registros.json` y añadir corroboración manual al cierre de Fase 1

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Solicitud:** ejecutar el último punto pendiente de Fase 0 (`FILES/registros.json` versionado por
error en `FILES/` raíz, cuando la ubicación oficial es `FILES/DATABASE/registros.json`, ya excluida
del repositorio) y, en paralelo, añadir al final de Fase 1 un punto de corroboración manual en
navegador real de todo lo implementado en Fase 0 y Fase 1 (ninguno de los cambios de código de esas
fases se ha podido probar funcionalmente todavía, por no contar con Node.js ni navegador en el
entorno de esta sesión).

**Análisis realizado:**
- Se confirmó que `FILES/registros.json` está versionado en Git (`01239d1`) y que no es referenciado
  por ningún módulo `.js` del proyecto (solo se resuelve la base de "Historial de selecciones" vía
  `dblink.js` contra `FILES/DATABASE/registros.json`, ya ignorado desde antes).
- Se verificó que ambos archivos existen en disco con tamaños y fechas distintas (`FILES/registros.json`:
  49.935 bytes, 03-dic-2026; `FILES/DATABASE/registros.json`: 40.986 bytes, 23-oct-2026), confirmando
  que son copias divergentes y no un enlace simbólico ni el mismo archivo duplicado por error de ruta.
  No se intentó reconciliar su contenido en esta tarea: el destrackeo no modifica ni elimina ningún
  archivo en disco, solo saca `FILES/registros.json` del índice de Git.

**Cambios implementados:**
- `git rm --cached FILES/registros.json`: el archivo permanece intacto en disco; deja de rastrearse
  en Git.
- `.gitignore`: se añadió la regla `FILES/registros.json` para que no vuelva a versionarse por
  accidente en un futuro commit.
- Sección "Síntesis para el próximo paso" (plan de 4 fases): se amplió la descripción de **Fase 1**
  para incluir, como último punto de esa fase, la corroboración manual en navegador real de los
  cambios de Fase 0 y Fase 1.

**Corrección de una afirmación previa:** en la entrada anterior se indicó que con R-UX-01 "se cerró
toda la Fase 0 salvo [`FILES/registros.json`]"; eso fue inexacto — **R-PRG-03** (escapar las
interpolaciones HTML restantes en `generarMemoriaEje` de `og_shaft.js` y `buildReferenceTable` de
`calculator.js`) también pertenece a Fase 0 y todavía no se ha implementado. Con el destrackeo de
`FILES/registros.json`, el único punto de Fase 0 que queda pendiente es **R-PRG-03**.

**Validación:** revisión manual de que `FILES/registros.json` sigue presente en disco tras el
`git rm --cached` y de que no hay referencias de código a esa ruta. No se contó con Node.js ni
navegador en el entorno de la sesión para pruebas adicionales.

---

## 2026-12-21 15:04 — R-PRG-03: escapar HTML en memoria de eje y tabla de procesos (cierra Fase 0)

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Solicitud:** implementar el último punto pendiente de Fase 0, R-PRG-03, para evitar inyección de
HTML/script a través de campos de texto libre o datos de la base de datos interpolados sin escapar
en plantillas HTML.

**Análisis realizado:**
- `og_shaft.js` → `generarMemoriaEje()`: construye un documento HTML completo (abierto en una
  ventana nueva vía `window.open`) interpolando directamente los valores de `nombreTanque`,
  `tagAgitador`, `fecha` y `cliente` (campos de texto libre del formulario) sin escapar. El resto de
  interpolaciones de esa función (`og_P`, `og_Mmax`, etc.) son resultados numéricos calculados, no
  texto libre, por lo que no se tocaron.
- `calculator.js` → `buildReferenceTable()`: construye filas de tabla con `tr.innerHTML` interpolando
  `p.label` y `p.intensidad`, que provienen de `NFS_DB.getProcesos()` — datos de "Procesos"
  editables por el usuario en la pestaña Base de datos — también sin escapar.
- No existía ninguna utilidad `escapeHtml` centralizada en el proyecto (la mención a `NFS_UTIL` en
  la auditoría era una recomendación de diseño, no código existente).

**Cambios implementados:**
- `persist.js` (primer script cargado por `index.html`, línea 2433): se agregó el namespace
  `NFS_UTIL` con una función `escapeHtml(value)` que reemplaza `& < > " '` por sus entidades HTML;
  queda disponible globalmente para cualquier módulo cargado después.
- `og_shaft.js` → `generarMemoriaEje()`: se envolvieron `nombreTanque`, `tagAgitador`, `fecha` y
  `cliente` con `NFS_UTIL.escapeHtml(...)` antes de interpolarlos en la plantilla de la memoria de
  cálculo.
- `calculator.js` → `buildReferenceTable()`: se envolvieron `p.label` y `p.intensidad` con
  `NFS_UTIL.escapeHtml(...)` antes de asignarlos a `tr.innerHTML`.

**Implicaciones:** si un usuario escribe, por ejemplo, `<img src=x onerror=alert(1)>` como nombre de
tanque, cliente o nombre de proceso, ahora se mostrará como texto literal en vez de ejecutarse como
HTML/script. No cambia ningún valor numérico ni el comportamiento normal de la aplicación con datos
"limpios"; el único efecto visible es que los caracteres `& < > " '` dentro de esos campos de texto
se mostrarán correctamente escapados (p. ej. `&amp;`) en la memoria de cálculo y en la tabla de
referencia de procesos, tal como ocurre en cualquier renderizado HTML seguro.

**Con este cambio se cierra la Fase 0 completa** (R-ARQ-01, R-PRG-02, R-PRG-03, R-UX-01).

**Validación:** revisión manual de ambos archivos y de `persist.js`; no se detectaron otras
interpolaciones de texto libre sin escapar en esas dos funciones. No se contó con Node.js ni
navegador en el entorno de la sesión para pruebas funcionales — se recomienda verificar en el
navegador real que la memoria de cálculo del eje y la tabla de referencia de procesos se sigan
viendo y generando correctamente (incluida la impresión/descarga de la memoria), y probar
puntualmente con un nombre de tanque o proceso que contenga caracteres como `<`, `>` o `&`.

---

## 2026-12-21 15:32 — R-ARQ-02: reconexión real desde disco en los 6 módulos legados (inicia Fase 1)

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Solicitud:** implementar el primer punto de Fase 1, R-ARQ-02: corregir la reconexión automática
de archivo al arranque en los 6 módulos legados (`database.js`, `clients.js`, `staff.js`,
`materials.js`, `records.js`, `costeo_db.js`) para que lean, validen e hidraten en memoria el
contenido real del archivo en disco antes de marcarlo como sincronizado (`markSynced`).

**Análisis realizado:**
- Cada módulo expone una función `_xxxTryAutoReconnect()` ejecutada en `DOMContentLoaded`, que
  recupera el `handle` persistido (`NFS_HANDLES.load`), confirma permiso y leía el texto del archivo
  solo para pasarlo a `markSynced(text)` (que únicamente fija la línea base de comparación de
  conflictos), sin parsear ni volcar ese contenido a la estructura en memoria/`localStorage`.
- Esto difiere del flujo de vinculación manual (`xxxConnectFile()`) de los mismos módulos, que sí
  lee, valida (`JSON.parse` + verificación de forma) e hidrata los datos (`loadFromObject`,
  `importObject`, `importJSON`, según el módulo) antes de marcar sincronizado.
- Efecto del bug: al reabrir la app con un archivo ya vinculado en una sesión anterior, si ese
  archivo fue modificado por otro usuario/equipo mientras tanto, la app seguía mostrando los datos
  cacheados viejos pero quedaba marcada internamente como sincronizada con el contenido nuevo del
  disco, pudiendo enmascarar conflictos de escritura reales en guardados posteriores.
- Los módulos `propellers.js`, `standard_agitators.js` y `dblink.js` ya seguían el patrón correcto
  (hidratar antes de marcar sincronizado) y sirvieron de referencia para esta corrección.

**Cambios implementados** (mismo patrón en los 6 archivos, replicando la lógica de validación ya
usada en cada `xxxConnectFile()` manual):
- `database.js` → `_dbTryAutoReconnect()`: parsea el JSON, valida `Array.isArray(parsed.procesos)`,
  llama a `NFS_DB.loadFromObject(parsed)` y `_dbRenderTable()` antes de `markSynced`.
- `clients.js` → `_clientsTryAutoReconnect()`: valida `Array.isArray(parsed.contacts)`, llama a
  `NFS_CLIENTS.importObject(parsed)` y refresca filtro/lista de encabezado/tabla.
- `staff.js` → `staffTryAutoReconnect()`: usa `NFS_STAFF.importObject(parsed)` (lanza si no es válido)
  y refresca filtro/lista de encabezado/tabla.
- `materials.js` → `_materialsTryAutoReconnect()`: usa `NFS_MATERIALS.importJSON(text)` y refresca
  tabla y datalist de categorías.
- `records.js` → `_recTryAutoReconnect()`: valida `Array.isArray(parsed)`, llama a
  `NFS_RECORDS.importObject(parsed)` y refresca tabla/badge.
- `costeo_db.js` → `_costPartsTryAutoReconnect()`: usa `NFS_COSTEO_DB.importJSON(text)` y refresca la
  tabla de partes de costeo.
- En todos los casos: si el JSON es inválido/con forma inesperada, se muestra un `alert()` explicando
  que se conservan los datos actuales en memoria (mismo criterio de R-PRG-02c), en vez de fallar o
  corromper silenciosamente el estado.

**Implicaciones:** al reabrir la app con un archivo ya vinculado, ahora sí se reflejan los cambios
reales hechos en disco desde la última sesión (por ejemplo, por otro usuario en una carpeta
compartida), y la línea base de sincronización (`markSynced`) corresponde al contenido que
efectivamente se cargó en memoria, evitando falsos negativos/positivos en la detección de conflictos
de escritura.

**Validación:** revisión manual de los 6 módulos, confirmando que cada reconexión automática replica
exactamente la validación y las llamadas de refresco de UI de su vinculación manual equivalente. No
se contó con Node.js ni navegador en el entorno de la sesión — se recomienda verificar en el
navegador real: vincular cada archivo manualmente, cerrar y reabrir la app (o recargar), y confirmar
que los datos mostrados correspondan al contenido actual del archivo en disco, incluyendo el caso de
editar el archivo externamente entre una sesión y otra.

---

### 2026-12-21 16:10 — R-ARQ-03: unificación del write-path de sincronización (piloto completo, 6 módulos)

LLM: GitHub Copilot Chat (VS Code, Copilot SDK)

**Problema:** los 6 módulos "legados" (`database.js`, `clients.js`, `staff.js`, `materials.js`,
`records.js`, `costeo_db.js`) reimplementaban cada uno su propia versión del flujo de escritura a
disco (`_fileHandle`, `_lastSyncedText`, `_writeFile()`), con pequeñas inconsistencias entre sí y sin
la detección estricta de conflictos ni el manejo visible de errores que ya tenían `propellers.js` y
`standard_agitators.js`.

**Decisión de alcance (piloto, elegida por el usuario):** en vez de migrar los 6 módulos al patrón
completo `save()`/`commit()` de `propellers.js` (que exigiría reescribir cada método de mutación como
`async` y tocar todos los puntos de llamada en la UI), se creó un adaptador más acotado,
`createSyncedStore({ serialize, onConflict })` en `persist.js`, que centraliza únicamente:
- una cola de escritura serializada (`enqueue`/`pending`),
- la detección estricta de conflictos (`NFS_HANDLES.checkConflict(handle, baseline, true)`),
- y el estado de error visible vía `getFileError()`.

Esto permite que cada módulo conserve su API síncrona existente (`add()`, `update()`, `remove()`, …)
y su convención `_afterMutate()` de "fire-and-forget", evitando una reescritura en cascada de la UI.

**Cambios por módulo** (idénticos en estructura):
1. Se elimina `_fileHandle`/`_lastSyncedText`/`_writeFile()`.
2. Se agrega `const _syncStore = createSyncedStore({ serialize, onConflict })`, donde `onConflict`
   reutiliza exactamente la misma lógica de parseo/validación/hidratación que cada módulo ya tenía
   para adoptar cambios externos (parchado en R-ARQ-02).
3. `_afterMutate()` ahora llama a `_syncStore.write()` y, al resolver, dispara el "flash" de guardado
   y refresca el indicador de estado del archivo.
4. La API pública delega `setFileHandle`/`getFileHandle`/`markSynced` en `_syncStore` y expone
   `getFileError()`.
5. La función `xxxUpdateFileStatus()` de cada módulo ahora muestra primero un estado de advertencia
   (⚠️) si `getFileError()` no es nulo, antes de los estados conectado/desconectado habituales.
   En `staff.js` se preservó la firma `staffUpdateFileStatus(message)`, priorizando el mensaje de
   error cuando está presente.

**Módulos migrados:** `database.js` (piloto), `clients.js`, `staff.js`, `materials.js`, `records.js`,
`costeo_db.js`. Se verificó (grep) que no quedan referencias residuales a `_fileHandle`/
`_lastSyncedText` en ninguno de los 6 archivos, y que `persist.js` se carga antes que todos ellos en
`index.html`.

**Implicaciones:** ahora los 6 módulos comparten exactamente la misma semántica de conflicto y de
reporte de error que `propellers.js`/`standard_agitators.js` (los 8 "stores" vinculados vía
`dblink.js` quedan homogéneos en su manejo de escritura), reduciendo el riesgo de sobreescribir
silenciosamente cambios hechos por otro usuario/computador en una carpeta compartida. El usuario verá
un mensaje de advertencia explícito en la barra de estado del archivo si una escritura falla (por
ejemplo, por pérdida de permiso o conflicto no resuelto), en vez de quedar en silencio.

**Validación:** revisión manual del código de los 6 módulos y de `createSyncedStore()`; no se contó
con Node.js ni navegador en el entorno de la sesión (ver nota separada sobre ausencia de Node.js en
esta máquina). Se recomienda encarecidamente verificar en el navegador real, para cada uno de los 6
módulos: vincular el archivo JSON correspondiente, realizar una edición, confirmar que se guarda en
disco; y simular un conflicto editando el archivo externamente mientras la app está abierta, para
confirmar que se muestra el estado de advertencia y se adopta la versión externa en vez de
sobreescribirla.

---
### 2026-12-21 16:45 — R-PRG-01: suite de pruebas automatizadas con `node --test` + instalación de Node.js

LLM: GitHub Copilot Chat (VS Code, Copilot SDK)

**Novedad de entorno:** se instaló Node.js LTS (`v26.15.1`, npm `11.21.3`) en la máquina del usuario vía
`winget install OpenJS.NodeJS.LTS` (antes no estaba disponible en absoluto, ni siquiera fuera de esta
sesión). Se ajustó además la política de ejecución de PowerShell a `RemoteSigned` para el usuario actual
(`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`), permitiendo usar `npm` directamente. Esto habilita
por primera vez verificación sintáctica real (`node --check`) y ejecución de pruebas automatizadas en el
flujo de trabajo de este proyecto.

**Qué se implementó:** una suite ligera de pruebas con el runner nativo `node --test` (sin dependencias de
producción nuevas), ubicada en `test/`:
- `test/helpers/load-scripts.js`: un cargador basado en el módulo `vm` de Node que ejecuta los `*.js` del
  navegador dentro de un sandbox con un `document`/`localStorage` mínimos (stubs), permitiendo probar las
  funciones puras de cada archivo sin necesidad de jsdom ni de un navegador real. Soporta precargar
  múltiples archivos en el mismo contexto (respetando el orden de carga de `index.html`) y sembrar valores
  de un DOM falso para los pocos casos que sí leen/escriben elementos por id.
- `test/calculator.test.js`: `viscosityFactor`, `propellerFlow`, `propellerPower`, `selectMotor`,
  `checkIntensity`, `fmt`.
- `test/shaft.test.js`: `linInterp`, `tubeData`, `standardShaftSize`, `solveShaftDiam` (incluye una prueba
  que verifica que la raíz hallada satisface la ecuación de diseño original).
- `test/og_shaft.test.js`: `ogMaterialLimits`, `ogFmtInch`, `ogParseNum`, `ogPipeSizes`, y una prueba de
  integración de `calculateOG()` que reproduce **exactamente** el caso de referencia de la hoja "Eje " de
  `FILES/Cálculo del eje agitador_.xlsx` (P=0.75kW, N=90rpm, una propela con L=2.5m/fH=2/D=1000mm, material
  SS 316): `TQmax=79.577 N·m`, `Mmax=120.00 N·m`, `ds(shear)=0.02607 m`, `ds(tensile)=0.02819 m` — los 4
  valores coinciden con las celdas del Excel original hasta el redondeo mostrado en pantalla.
- `test/costeo.test.js`: `_categoryLabel`, `_safeMargin`, `_cstFieldNum`, `_cstMoneyFmt` (`costeo_db.js` +
  `costeo.js`, cargando también `persist.js` porque `costeo_db.js` ya depende de `createSyncedStore()`
  desde R-ARQ-03).
- `test/coding.test.js`: `codParseNum`.
- `package.json`: `"test": "node --test test/"`.

**Alcance y limitaciones:** se cubrieron las funciones genuinamente *puras* (sin lectura/escritura de DOM)
de `calculator.js`, `shaft.js`, `og_shaft.js` y `coding.js`, más un caso de integración de `calculateOG()`
usando un DOM simulado mínimo. Las funciones fuertemente acopladas a la UI (`calculateShaft()`,
`buildAgitatorCode()`, `calculateCosteo()`, etc.) **no** se probaron directamente — extenderles cobertura
requeriría una librería de DOM más completa (p. ej. `jsdom`) o refactorizarlas para separar cálculo de
renderizado, lo cual queda fuera de alcance de este punto y podría abordarse en una fase posterior si se
decide invertir en ello.

**Validación:** `npm test` → 31/31 pruebas pasan. Se verificó también `node --check` sobre los 8 archivos
tocados en R-ARQ-02/R-ARQ-03 y sobre los nuevos archivos de prueba, todos sin errores de sintaxis. Se
agregó `node_modules/` y `package-lock.json` a `.gitignore` (la librería `xlsx` usada únicamente para leer
los valores de referencia del Excel durante el desarrollo de las pruebas se instaló de forma temporal con
`--no-save` y no quedó como dependencia del proyecto).

---
### 2026-12-22 11:50 — R-FUN-04: desactivar el cálculo silencioso de `shaft.js` (código zombi)

LLM: GitHub Copilot Chat (VS Code, Copilot SDK)

**Hallazgo:** la pestaña "② Diseño del Eje" (`shaft.js`) está oculta en `index.html`
(`id="tabBtn2" style="display:none"`) desde hace tiempo, reemplazada en la UI por "② Eje (OG)"
(`og_shaft.js`), que es la que efectivamente ve el usuario y alimenta el botón "Memoria de
cálculo (Eje)" (`generarMemoriaEje()`). Sin embargo, `calculateShaft()` seguía siendo invocada en
cada recálculo desde `calculator.js` y `propellers.js`, escribiendo en campos `sh_*` de un panel
que nadie ve y que ningún otro módulo lee (`records.js`, `offer.js`, `coding.js` no referencian
ningún id `sh_*`). Además, `shaft.js` usa un modelo matemático distinto al de `og_shaft.js`
(Newton-Raphson contra el límite de fluencia combinando flexión+peso+torsión, en vez del clásico
shear/tensile stress que sí coincide con `Cálculo del eje agitador_.xlsx`, verificado en R-PRG-01).

**Decisión (opción 2 de las 3 propuestas):** no se borra el archivo ni la pestaña oculta (se
conserva por si se decide revisarlo/reutilizarlo más adelante), pero se eliminan las 3 llamadas que
lo ejecutaban en segundo plano sin que nadie viera ni usara el resultado:
- `calculator.js` (dentro de `calculate()`): se quitó `if (typeof calculateShaft === 'function')
  calculateShaft();`, dejando un comentario explicando por qué.
- `propellers.js`: se quitaron las 2 llamadas (una en el callback de recarga del catálogo, otra en
  `start()`).
- Se deja intacta la llamada dentro de `switchTab(n)` en `shaft.js` (sólo se dispararía si alguien
  invocara `switchTab(2)` manualmente desde la consola, ya que el botón que la dispara está oculto
  y ningún otro código llama `switchTab(2)`); no se tocó para no alterar el comportamiento interno
  de ese módulo que queda fuera de alcance de este punto.

**Implicaciones:** se elimina trabajo de cómputo redundante en cada interacción del usuario (cada
cambio de dato ya no recalcula un panel invisible), sin ningún cambio de comportamiento visible ni
de datos exportados (se confirmó que `sh_*` no alimenta ningún entregable).

**Seguimiento añadido al plan:** se agregó **R-FUN-07** a la Fase 3, para revisar más adelante si
el modelo de cálculo de `shaft.js` aporta algo que `og_shaft.js` no cubra, antes de decidir si se
elimina definitivamente el archivo/pestaña o se fusiona alguna parte útil.

**Validación:** `node --check` sobre `calculator.js` y `propellers.js` (sin errores), y `npm test`
(31/31 pruebas siguen pasando, sin regresiones). Recomendado verificar manualmente en navegador que
el flujo normal de cálculo (pestaña "① Selección de Agitador" → "② Eje (OG)") sigue funcionando
igual que antes.

---

### 2026-12-22 — R-FUN-01: unificación del formato de los campos porcentuales de Costeo

LLM: GitHub Copilot Chat (VS Code, Copilot SDK)

**Problema encontrado:** en el módulo de Costeo (`costeo.js`), los campos de margen
(`cst_margen_materiales_pct`, `cst_margen_ingenieria_pct`) ya usaban formato "humano" (se escribe
`30` para 30%, y el cálculo divide entre 100), pero los otros cinco campos porcentuales
(`cst_imprevistos_pct`, `cst_financiero_pct`, `cst_administrativos_pct`, `cst_comision_pct`,
`cst_polizas_pct`) exigían escribir directamente la fracción (`0.05` para 5%, `0.011` para 1.1%),
sin dividir entre 100 en el cálculo. Esto era inconsistente para quien diligencia el formulario y
confirmado en el HTML: esos 5 inputs tenían `step="0.001" max="0.99"` y sin sufijo "%", a diferencia
de los márgenes (`step="0.1" max="99.9"` con `<span>%</span>`).

**Cambios realizados:**
- `index.html`: los 5 inputs ahora usan `step="0.1" max="99.9"` y muestran `<span>%</span>`, igual
  que los márgenes. Se simplificó la etiqueta quitando el "(%)" redundante del texto.
- `costeo.js` → `setCosteoDefaults()`: los valores por defecto pasan de fracción a formato humano
  (`0.05`→`5`, `0.011`→`1.1`, `0.02`→`2`, `0.02`→`2`; `cst_polizas_pct` sigue en `0`).
- `costeo.js` → `calculateCosteo()`: los 5 campos ahora se dividen entre 100 antes de multiplicar
  contra `subtotalMatIng`, igual que los márgenes.
- `costeo.js` → exportación a Excel (sección "Imprevistos"/"Gastos Financieros"/etc.): también se
  divide entre 100 antes de escribir el valor en la celda con formato de porcentaje, para que Excel
  siga mostrando el mismo porcentaje que antes.
- `costeo.js` → `restoreCosteoFromRecord()`: se añadió una migración automática para registros
  antiguos. Como muchos registros ya tenían `cst_margenes_formato = 'porcentaje'` (de la migración
  previa de los márgenes) pero con estos 5 campos aún en fracción, se usa un **marcador
  independiente** `cst_pct_otros_formato`: si un registro no lo trae en `'porcentaje'`, se
  multiplican por 100 los 5 campos al cargarlo, y luego se marca el registro como ya migrado. Esto
  cubre tanto los registros muy antiguos (sin ningún marcador) como los intermedios (con
  `cst_margenes_formato` ya migrado pero estos 5 campos todavía en fracción).
- `index.html`: se agregó el campo oculto `cst_pct_otros_formato` (junto a `cst_margenes_formato`),
  recolectado automáticamente por `collectByPrefix('cst_')` en `records.js` al guardar.

**Implicaciones:** los registros guardados antes de este cambio se migran automáticamente y de
forma transparente al abrirlos (una sola vez); no requieren edición manual. El cálculo final
(valores en pesos) no cambia para ningún registro existente, solo cambia la forma en que se
despliega/edita el número en el campo porcentual.

**Validación:** `node --check` sobre `costeo.js` (sin errores). Se agregaron 2 pruebas nuevas en
`test/costeo.test.js`: una que confirma la conversión humano→fracción usada en el cálculo (5% de
1.000.000 = 50.000, etc.) y otra que confirma la migración automática de `restoreCosteoFromRecord`
(registro con marcador `cst_margenes_formato` ya migrado pero los 5 campos en fracción → se
migran una sola vez, y una segunda carga con `cst_pct_otros_formato` ya en `'porcentaje'` no vuelve
a dividir). `npm test`: 33/33 pruebas pasan. Pendiente verificación manual en navegador: abrir un
registro guardado antes de este cambio y confirmar que los 5 campos se muestran ya en formato
humano y que el total en pesos no cambió.

---

### 2026-12-22 — R-FUN-02: compuerta blanda de advertencias antes de exportar Oferta/Presupuesto

LLM: GitHub Copilot Chat (VS Code, Copilot SDK)

**Alcance implementado (bloque blando únicamente):** por decisión explícita, se implementó solo la
parte de "mostrar resumen de advertencias + exigir confirmación consciente" del punto original de
backlog. La compuerta dura (bloquear si hay `NaN`/datos numéricos inválidos) **queda pendiente**
para un siguiente punto si se decide abordarla.

**Advertencias de ingeniería detectadas (ya calculadas hoy, pero "silenciosas" para quien exporta):**
1. RPM seleccionadas superan en más de 10% la RPM de referencia de la propela 1 (`calculate()`,
   nota `#rpmWarningNote`).
2. Nivel de agitación fuera del rango recomendado para el proceso (`#nivelAgitacion` con clase
   `status-warn`/`status-error`, texto en `#estadoAgitacion`).
3. Potencia requerida mayor a la del motor estándar más grande disponible (`selectMotor()` no
   encuentra motor → `#motorCercano` queda en "–").
4. Ningún tamaño comercial de eje tubular (1" a 8", SCH40/SCH80) cumple simultáneamente los
   criterios de corte y tensión calculados en `calculateOG()` (`#og_shearOK_*`/`#og_tensOK_*`).

**Cambios realizados:**
- `calculator.js`: se agregaron `collectEngineeringWarnings()` (lee las 4 señales anteriores desde
  el DOM, que ya refleja el último `calculate()`/`calculateOG()` ejecutado) y
  `confirmExportWithWarnings(warnings)` (si hay advertencias, arma un resumen y usa `confirm()` del
  navegador para pedir continuar o cancelar; si no hay advertencias, no interrumpe nada).
- `offer.js` → `generateOfferDraft()`: se agregó la llamada a la compuerta al inicio de la función,
  antes de reunir los datos de la oferta; si el usuario cancela, se aborta sin generar el `.docx`.
- `costeo.js` → `exportCosteoToExcel()`: misma compuerta al inicio, antes de deshabilitar el botón y
  generar el Excel.

**Implicaciones:** si no hay advertencias activas, exportar se comporta exactamente igual que antes
(sin ningún diálogo adicional). Si hay una o más advertencias, aparece un `confirm()` con el resumen;
cancelar detiene la exportación sin generar archivo, continuar exporta igual que hoy. No cambia
ningún cálculo ni el contenido de los documentos generados.

**Validación:** `node --check` sobre `calculator.js`, `offer.js` y `costeo.js` (sin errores). Se
agregaron 6 pruebas nuevas en `test/calculator.test.js` para `collectEngineeringWarnings` (sin
advertencias, RPM, nivel de agitación, motor) y `confirmExportWithWarnings` (sin advertencias no
pregunta; con advertencias delega en `confirm()` y respeta su resultado). `npm test`: 39/39 pruebas
pasan. Pendiente verificación manual en navegador: forzar una RPM por encima del máximo recomendado
y confirmar que al exportar Oferta o Presupuesto aparece el diálogo de confirmación con el mensaje
correcto, y que cancelar no genera el archivo.

---

### 2026-12-22 — R-FUN-03: reemplazo de variables también en encabezados/pies del `.docx`

LLM: GitHub Copilot Chat (VS Code, Copilot SDK)

**Alcance:** de los dos sub-puntos del backlog original, la documentación de variables de tanque
cónico en `FILES/Variables_Plantilla_Cotizacion.md` (`fondo_tanque`, `altura_cono`,
`diametro_fondo_cono`) ya se había completado en un punto anterior de Fase 0/1 (ver entrada previa
sobre geometría de tanque cónico/toriesférico). Lo pendiente era únicamente el código.

**Problema:** `generateOfferDraft()` solo leía/reemplazaba/reescribía `word/document.xml` dentro
del `.docx`. Si la plantilla tenía variables (`{{cliente}}`, `{{cotizacion}}`, etc.) en el
encabezado o pie de página (`word/header*.xml`, `word/footer*.xml` — habitual en plantillas
corporativas con logo + "Cotización N° {{cotizacion}}" repetido en cada página), esas variables
nunca se reemplazaban y quedaban visibles tal cual en el documento final.

**Cambio realizado:** en `offer.js` → `generateOfferDraft()`, justo después de escribir el
`document.xml` final, se agregó un bloque que:
- Busca todos los archivos del zip que calcen con `word/(header|footer)N.xml` (vía
  `zip.file(/regex/)`, soportado por PizZip igual que JSZip).
- A cada uno le aplica el mismo `_normalizePlaceholderRuns()` + `_replaceKnownPlaceholders()` ya
  usado para el cuerpo (sin inserción de diagrama ni bloque de respaldo `_appendOfferBlock`, que
  son exclusivos del cuerpo del documento).
- Reescribe cada archivo modificado de vuelta al zip antes de generar el `.docx` final.

**Implicaciones:** si la plantilla no usa variables en encabezado/pie, el cambio es invisible (no
hay archivos que calcen o no hay marcadores que reemplazar). Si las usa, ahora se reemplazan igual
que en el cuerpo del documento.

**Validación:** `node --check` sobre `offer.js` (sin errores) y `npm test` (39/39, sin regresiones;
`offer.js` no tiene suite de pruebas automatizadas propia porque depende de `DOMParser`/PizZip/zip
real, igual que se documentó en R-PRG-01 para las funciones fuertemente acopladas a la UI). Pendiente
verificación manual en navegador: generar una oferta con una plantilla `.docx` que tenga una
variable en el encabezado o pie de página, y confirmar que se reemplaza correctamente en el
documento final.

---

## 2026-12-22 — Mejora estética (fuera de backlog formal): motorreductor realista en el "DIAGRAMA GENERAL"

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Solicitud:** el usuario pausó la ejecución del plan formal de Fase 2 para pedir una mejora
visual puntual: en el diagrama general (tanque + agitador), el bloque "MOTOR" debía representar
un motorreductor (motor + reductor), no un motor simple, y debía mostrar una etiqueta con la
potencia y la velocidad de salida del motorreductor.

**Cambio realizado** en `diagram.js`:
- `drawTankDiagram()` ahora lee `#motorCercano` (potencia del motor estándar más cercano, ya
  calculada por `calculator.js`) y `#rpm` (rpm de operación del agitador, que equivale a la
  velocidad de salida del motorreductor) y arma un texto `motorLabel` (p. ej. "7.50 kW · 170 rpm"),
  o `null` si falta alguno de los dos valores.
- `motorLabel` se propaga a través de `_drawCircularDiagram`, `_drawSquareDiagram` y
  `_drawRectangularDiagram` (solo en el panel de vista frontal, para no duplicar la etiqueta en
  las dos proyecciones del tanque rectangular) hasta `_diagRenderPanel`.
- En `_diagRenderPanel`, el antiguo rectángulo único con el texto "MOTOR" se reemplazó por un
  ícono de dos piezas dentro de la misma huella (`mW`×`mH`) ya reservada: una caja reductora
  (rectángulo con esquinas redondeadas, acoplada al eje) y, a un costado, un cilindro más pequeño
  que representa el motor, con 3 líneas finas que simulan las aletas de refrigeración típicas de
  un motor TEFC. Cuando `motorLabel` existe, se agrega como texto junto al conjunto (mismo estilo
  que las etiquetas de diámetro de hélice).

**Implicaciones:** cambio puramente visual, sin impacto en cálculos ni en datos exportados. Si no
hay motor seleccionado (`motorCercano === '–'`) o no hay rpm válida, el ícono se dibuja igual pero
sin la etiqueta de potencia/velocidad (igual que antes no se mostraba ningún dato numérico).

**Validación:** `node --check diagram.js` sin errores; `npm test` 39/39 sin regresiones (no hay
suite automatizada para `diagram.js`, que es código de renderizado SVG/DOM puro — igual
limitación documentada para otros módulos de UI). Pendiente verificación visual manual en
navegador.

---

## 2026-12-22 (continuación) — Selector de tipo de motorreductor (coaxial / ejes paralelos / engranajes cónicos)

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Solicitud:** el usuario pidió mejorar aún más el ícono del motorreductor y agregar una opción
para elegir el tipo de motorreductor (coaxial, ejes paralelos o engranajes cónicos), reflejando la
selección en el dibujo, indicando que debía proceder sin requerir más aprobaciones por una
ausencia temporal.

**Cambios realizados:**
- `index.html`: nuevo campo `<select id="tipoMotorreductor">` (junto al resultado "Motor más
  cercano"), con las 3 opciones y `onchange="calculate()"` para redibujar el diagrama al cambiar.
- `diagram.js`: `drawTankDiagram()` lee `#tipoMotorreductor` (`motorType`, por defecto `COAXIAL`
  si el campo no existe) y lo propaga igual que `motorLabel` a través de
  `_drawCircularDiagram`/`_drawSquareDiagram`/`_drawRectangularDiagram` hasta `_diagRenderPanel`.
- `_diagRenderPanel` ahora dibuja 3 variantes distintas del motorreductor, manteniendo siempre el
  mismo punto de acople del eje (`cx`, borde inferior en `mTop + mH`):
  - **Coaxial:** motor cilíndrico apilado directamente sobre la caja reductora, compartiendo el
    mismo eje vertical de salida (aletas de refrigeración horizontales).
  - **Ejes paralelos:** motor montado al costado de la reductora, a la misma altura, eje paralelo
    pero desplazado del eje de salida (diseño previo, aletas verticales).
  - **Engranajes cónicos:** caja reductora con marca diagonal (sugiriendo el juego de engranajes
    cónicos internos) y el motor representado por su vista de frente (dos círculos concéntricos),
    indicando que su eje es perpendicular al eje de salida vertical.
  - La etiqueta de potencia/rpm se reposiciona según el ancho real de cada variante para no
    superponerse con el ícono.

**Implicaciones:** cambio visual + un nuevo campo de entrada opcional; no afecta cálculos,
exportaciones ni otros módulos. Si el campo no existe en el DOM (por ejemplo, en una versión de
`index.html` desactualizada), `diagram.js` usa `COAXIAL` como valor por defecto sin lanzar errores.

**Validación:** `node --check diagram.js` sin errores; `npm test` 39/39 sin regresiones (misma
limitación de cobertura que el resto de `diagram.js`, código de renderizado SVG puro). Pendiente
verificación visual manual en navegador para las 3 variantes.

---

## 2026-12-22 (continuación) — Linterna de rodamientos y mejora de fidelidad del motorreductor

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Solicitud:** el usuario compartió una imagen de referencia ("Forced Right-Angle": motor
horizontal con aletas → caja reductora helicoidal-cónica a 90° → eje vertical hacia el impulsor) y
pidió acercar el dibujo a esa apariencia, además de agregar un elemento adicional llamado
"linterna de rodamientos" (bearing pedestal): el cuerpo cilíndrico con bridas que aloja los
rodamientos del eje entre el motorreductor y el tanque.

**Cambios realizados en `diagram.js`:**
- Se aumentó el alto reservado para el conjunto motor-reductor (`mH`, de 20 a 30 px en las 3
  funciones de dibujo) para dar espacio a los nuevos elementos sin tocar el resto del layout.
- Se agregó la **linterna de rodamientos**: un cuerpo rectangular (cilíndrico en vista) de color
  azul más claro que el resto del conjunto, con dos bridas finas (arriba y abajo), ubicado siempre
  justo sobre el tanque, por debajo del motorreductor y por encima del eje. Es común a las 3
  variantes de motorreductor.
- Se rediseñó la variante **engranajes cónicos** siguiendo la imagen de referencia: el motor ahora
  se dibuja como un cilindro horizontal completo (cápsula con extremos redondeados + aletas de
  refrigeración), acoplado mediante una caja reductora trapezoidal que gira la transmisión en
  ángulo recto hacia el eje vertical de salida (reemplaza el diseño anterior de "vista de frente"
  con círculos concéntricos).
- Las variantes coaxial y ejes paralelos se ajustaron para repartir el nuevo alto disponible entre
  el conjunto motor-reductor y la linterna, manteniendo su lógica de diseño previa.

**Implicaciones:** cambio puramente visual; no afecta cálculos, datos exportados ni el punto de
acople del eje con el tanque (sigue siendo `mTop + mH`, ahora con mayor presupuesto vertical).

**Validación:** `node --check diagram.js` sin errores; `npm test` 39/39 sin regresiones. Pendiente
verificación visual manual en navegador comparando con la imagen de referencia.

---
## 2026-12-22 — Detalle del motorreductor según imagen de referencia

**Solicitud:** aproximar la parte superior del diagrama general a la imagen compartida del
motorreductor de engranajes cónicos con linterna de rodamientos.

**Cambios:** se redibujó el motor horizontal con aletas y caja de conexiones, la caja reductora
y la linterna con bridas apoyada sobre el tanque. Las variantes coaxial y de ejes paralelos
conservan sus propias disposiciones. Se reservó más espacio sobre el tanque y se desplazaron
los títulos de las vistas rectangulares para evitar superposiciones. El conjunto sigue siendo
una representación esquemática, no un plano dimensional. El diagrama también se utiliza en
la oferta, por lo que su imagen exportada refleja el nuevo dibujo.

**Validación:** `npm test` (42/42), incluidas pruebas del diagrama para las tres variantes y las
vistas circular, cuadrada y rectangular; revisión visual en navegador de las tres variantes.

---
## 2026-12-22 — Accionamiento y linterna independientes en el diagrama

**Solicitud:** usar los planos compartidos como referencia para las configuraciones coaxial,
cónica y de ejes paralelos, y mostrar la linterna de rodamientos solo cuando esté seleccionada.

**Cambios:** el diagrama separa accionamiento, linterna opcional, pletina y acople. La selección
«Con linterna» o «Sin linterna» actualiza las vistas inmediatamente. En velocidad directa se
representa un motor con torreta en lugar de un motorreductor; en velocidad reducida se utiliza el
tipo seleccionado. Los tres tipos de motorreductor se conservaron y se ajustaron las formas del
conjunto superior. Las figuras son esquemáticas y no establecen dimensiones de fabricación.

El tipo de motorreductor se guarda en las selecciones y estándares. Los registros y estándares
anteriores que no incluyen ese campo se recuperan como coaxiales, el valor original por defecto.
La imagen del diagrama utilizada en la oferta refleja la configuración seleccionada.

**Validación:** pruebas de las combinaciones con y sin linterna, accionamiento directo, vistas y
compatibilidad de registros y estándares anteriores; revisión visual en navegador y generación
de la imagen PNG usada en la oferta.

---
## 2026-12-22 — Escala orientativa del accionamiento según potencia

**Solicitud:** proporcionar al motorreductor una proporción más coherente con la potencia y el
tamaño del tanque, en lugar de dibujarlo con un tamaño fijo en píxeles.

**Referencias consultadas:** [dimensiones IEC de DRG Motor](https://drgmotor.com/en/iec-motor-dimensions-frame-finder)
(diámetro exterior de carcasa AC), fichas de motores de cuatro polos de Techtop para
[0,75 kW](https://techtop.com.au/products/TAI-80/),
[3 kW](https://techtop.com.au/products/TAI-100/),
[7,5 kW](https://techtop.com.au/products/TCI-132/) y
[15 kW](https://techtop.com.au/products/tci-160/), y
[CHT Motor de 0,09 kW](https://shop.chtmotor.com/en/product/motore-cht-a-56b-ie1-4-poli/).
Por ejemplo, se toman como referencias aproximadas de carcasa 167 mm para 0,75 kW,
205,4 mm para 3 kW y 314 mm para 15 kW.

**Cambio:** se utiliza la potencia comercial seleccionada para elegir una referencia de motor
de cuatro polos y se aplica la escala geométrica del tanque al conjunto. Para potencias
intermedias se toma el siguiente tamaño de referencia. Los rótulos conservan su tamaño de
lectura y el encuadre se amplía cuando es necesario. Sin potencia válida o por encima de
160 kW se informa que el tamaño no está disponible, en vez de inventar una dimensión.

**Limitaciones:** el diámetro de carcasa es orientativo, no equivale a la altura de eje IEC.
El resto del conjunto se escala esquemáticamente; la carcasa reductora, la linterna y la pletina
no se dimensionan con esta tabla. El tamaño real del reductor depende, entre otros factores,
del torque, la relación, el factor de servicio y el fabricante, como muestra el
[catálogo de motorreductores cónico-helicoidales Motovario](https://my.motovario.com/uploads/pdf_static/TECHNICAL%20CATALOGUE_B_IEC_STD_EN_rev0_2017.pdf).
No usar el dibujo para fabricar.

**Validación:** pruebas de proporción entre tanques y potencias, igualdad de escala entre vistas,
ausencia de datos y encuadre; revisión visual de un mismo motor con tanques pequeño y grande.

---
## 2026-12-22 — Conservación local de planos de referencia

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Solicitud:** conservar los planos compartidos y las observaciones obtenidas para futuras sesiones.

**Documentación:** se guardaron nueve planos y un índice técnico en la carpeta local
`FILES/PLANOS_REFERENCIA/`. El índice `LEEME.md` relaciona cada archivo con las configuraciones y
detalles observados. La carpeta está excluida de Git por el contenido de proyectos y posibles datos
de clientes: ni los planos ni el índice se sincronizan con GitHub y deben respaldarse por separado.
Para consultarlos en otra sesión se necesita acceso a esta carpeta o a una copia autorizada.

**Criterios generales:** distinguir motorreductor, linterna opcional, pletina y acople; no confundir
la torreta de un motor directo con una linterna de rodamientos. Los ejemplos no proporcionan
dimensiones universales: el diagrama sigue siendo orientativo y no sirve como plano de fabricación.

**Validación:** las nueve copias se verificaron contra sus originales mediante sumas SHA-256 y se
comprobó la exclusión de la carpeta de Git.

---
## 2026-12-23 — R-ARQ-04: estado numérico central de la selección

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Solicitud:** implementar R-ARQ-04 para evitar que los módulos posteriores dependan de resultados
numéricos redondeados y vueltos a interpretar desde la interfaz.

**Cambios:** `calculate()` publica una instantánea numérica inmutable con geometría, potencias,
caudales, motor y otros resultados de la selección. Los cálculos de eje y gradiente, la codificación,
el diagrama y la captura de estándares consumen esos valores; el gradiente se actualiza al recalcular
la selección. El historial y la oferta reciben resultados formateados desde la misma instantánea,
manteniendo la estructura de registros existente. El diámetro equivalente se limpia al pasar de un
tanque rectangular a uno circular. Si el cálculo falla, no se conserva accesible la instantánea
anterior; una geometría inválida no deja un volumen o gradiente previo.

**Implicaciones:** las cifras mostradas conservan su formato, pero los cálculos posteriores usan
mayor precisión. Por ello pueden variar los esfuerzos del eje, el gradiente o alguna codificación
en un límite de redondeo; una potencia muy pequeña puede visualizarse como `0,00` y seguir siendo
positiva internamente. Los documentos y registros siguen mostrando los valores redondeados, no
una nueva precisión de presentación. La validación estricta de entradas y el bloqueo de exportación
por datos inválidos no forman parte de este cambio y siguen pendientes.

**Validación:** `npm test` con 54 pruebas aprobadas; pruebas de precisión, recálculo y datos
inválidos. En navegador se verificaron selección, diagrama, eje, gradiente, cambio de geometría,
datos de oferta y restauración en memoria de una selección; no se generó una oferta Word real.

---
## 2026-12-23 — R-FUN-02: bloqueo duro antes de exportar

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Solicitud:** impedir la generación de ofertas Word y presupuestos Excel con datos esenciales
inválidos, conservando las advertencias de ingeniería como decisiones confirmables.

**Cambios:** ambas exportaciones validan la geometría activa, fluido, velocidad, propelas y sus
posiciones, longitud del eje y esfuerzos admisibles. También comprueban resultados calculados
finitos y positivos donde corresponde. En costeo se validan cantidad de equipos, tasa de cambio,
porcentajes, cuotas, empaque, transporte y cantidades y precios de las filas; para la oferta se
valida adicionalmente la moneda y el precio final. Se permiten ceros válidos, como precios,
factores de carga o diámetros en el vértice de un cono. Los valores inválidos de las filas de
costeo se conservan visibles para corregirlos, incluso al restaurar una selección.

**Implicaciones:** la exportación enumera los errores y se detiene antes de solicitar confirmación
o abrir la plantilla. Las advertencias de RPM, nivel de agitación, potencia del motor y eje siguen
permitiendo continuar o cancelar. La tasa de cambio debe ser positiva para ambos documentos: el
presupuesto incluye valores en USD y la oferta ya la exigía también para precios en COP.

**Validación:** `npm test` con 64 pruebas aprobadas y `git diff --check` sin errores. En navegador
se comprobaron bloqueos, corrección de datos y aceptación o cancelación de advertencias. Se
generaron en memoria un Excel real, reabierto con ExcelJS, y un Word real con la plantilla local,
verificado como DOCX; no se guardaron archivos de prueba.

**Continuidad desde otro equipo:** los cambios de estas dos etapas se trabajan en la rama `dev`.
En el otro PC, actualizar esa rama desde `origin/dev` y consultar este historial antes de continuar
con el plan. Las bases de datos vivas de `FILES/DATABASE/`, los planos de `FILES/PLANOS_REFERENCIA/`
y los datos guardados en el navegador no se sincronizan mediante Git; deben trasladarse o respaldarse
por separado y de forma autorizada cuando se necesiten.

---
## 2026-12-28 — R-UX-02: impresión limitada a la pestaña activa

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Solicitud:** corregir la impresión para que no incluya simultáneamente todas las pestañas ocultas,
que el sistema conserva visibles por una regla previa dentro de `@media print`.

**Cambio:** en [styles.css](../styles.css) se reemplazó
la regla de impresión que mostraba con `display: block !important` todas las páginas ocultas por
`display: none !important`. El navegador sigue mostrando únicamente la pestaña activa al pulsar
**🖨 Imprimir**. La navegación, los encabezados de acciones y el botón flotante continúan excluidos
de la impresión.

**Prueba de regresión:** se añadió una comprobación en [test/print.test.js](../test/print.test.js)
para impedir que vuelva a habilitarse la impresión conjunta de pestañas. `npm test` confirmó
**65 pruebas aprobadas**.

---
## 2026-12-28 — R-ARQ-05: envoltorio versionado para bases JSON

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Solicitud:** unificar el formato de las bases JSON de historial de selecciones, materiales e
insumos y partes de costeo, manteniendo compatibilidad con archivos antiguos que usan un array
directamente en la raíz.

**Cambio:** en [persist.js](../persist.js) se incorporaron funciones compartidas para
serializar y leer bases con el esquema `{ "version": 1, "updatedAt": "...", "items": [...] }`.
Los arrays legacy continúan aceptándose al importar, reconectar o migrar desde `localStorage`.
[records.js](../records.js), [materials.js](../materials.js) y [costeo_db.js](../costeo_db.js)
ahora usan el envoltorio versionado para exportaciones, almacenamiento del navegador y conflictos
de archivos. [dblink.js](../dblink.js) y el vínculo directo del historial aceptan ambos formatos.

**Migración local:** los tres archivos físicos de `FILES/DATABASE/` se convirtieron a un array
contenido dentro de `items`, conservando 8 registros, 523 materiales y 554 partes. Estos archivos
vivos pueden seguir excluidos de Git por contener datos operativos; deben respaldarse por separado
según la política ya definida para las bases locales.

**Validación:** se añadió [test/json_store.test.js](../test/json_store.test.js) para comprobar
lectura retrocompatible, envoltorio v1 y conteos de las bases físicas. `node --check` confirmó
la sintaxis de los módulos modificados y `npm test` aprobó **68 pruebas**.

---
## 2026-12-28 — R-ARQ-06: librerías externas locales y verificadas

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Solicitud:** centralizar las cargas de librerías externas y permitir continuar exportando
documentos y archivos Excel cuando no haya conexión a Internet.

**Cambio:** se creó `NFS_VENDOR` en [persist.js](../persist.js) como cargador único para PizZip,
XLSX y ExcelJS. Cuando una librería se solicita por primera vez, el cargador prueba primero su
copia local en `FILES/VENDOR/` y después el CDN de jsDelivr. Las cargas se cachean y se verifican
mediante integridad SHA-384 SRI.

Las funciones anteriores de carga quedaron reemplazadas en [offer.js](../offer.js),
[costeo.js](../costeo.js), [records.js](../records.js), [materials.js](../materials.js) y
[costeo_db.js](../costeo_db.js), por lo que todas las funciones reutilizan la misma instancia.
Se conservaron PizZip 3.1.6, XLSX 0.18.5 y ExcelJS 4.4.0.

**Validación:** se añadió [test/vendor.test.js](../test/vendor.test.js) para comprobar que existan
las tres copias locales y que sus hashes coincidan con la integridad configurada. `node --check`
confirmó la sintaxis de los módulos modificados y `npm test` aprobó **69 pruebas**.

---
## 2026-12-28 — R-FUN-05: sincronización reactiva y buscadores

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Solicitud:** sincronizar de forma reactiva los datos principales de selección con los campos de
Costeo y facilitar la consulta del historial y del catálogo de partes.

**Cambio:** [costeo.js](../costeo.js) ahora copia cambios de cotización, TAG del agitador,
proceso y agitador seleccionado hacia cotización/pedido, TAG, aplicación, código de equipo y modelo
de Costeo. El sistema conserva explícitamente los valores que el usuario edita manualmente en esos
campos, evitando que un recálculo los sobrescriba.

Se añadieron filtros de texto en [index.html](../index.html) para el historial de selecciones y
la base de partes de costeo. [records.js](../records.js) busca entre referencia, cliente,
cotización, tanque, código, proceso y agitador; [costeo_db.js](../costeo_db.js) busca por categoría,
código, descripción y precio.

**Validación:** se añadió [test/functional_search.test.js](../test/functional_search.test.js).
`node --check` confirmó la sintaxis de los módulos modificados y `npm test` aprobó **71 pruebas**.

---
## 2026-12-28 — R-FUN-06: cambios pendientes y nueva selección

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Solicitud:** detectar cambios sin guardar, advertir antes de abandonar el documento y permitir
limpiar el formulario sin recargar el navegador ni permanecer en modo `Actualizar selección`.

**Cambio:** [records.js](../records.js) mantiene una firma de la selección, detecta cambios
posteriores a cargar o guardar y compara el estado actual antes de salir. Un botón de actualización
muestra `*` mientras existan cambios pendientes. Se añadió `beforeunload` para impedir salir
accidentalmente con datos modificados.

El botón **＋ Nueva selección** limpia los controles principales, restaura las listas y cálculos
predeterminados, sale del modo `Actualizar selección` y conserva el historial existente. La limpieza
no recarga la página ni elimina registros. [costeo.js](../costeo.js) incorpora el restablecimiento
de los datos de Costeo a sus valores predeterminados.

**Validación:** se añadió [test/dirty_state.test.js](../test/dirty_state.test.js) para comprobar
la presencia de la advertencia, el marcador de cambios y el botón sin recarga. `node --check`
confirmó la sintaxis de los módulos modificados y `npm test` aprobó **73 pruebas**.

---
## 2026-12-28 — R-UX-03: modales nativos y mensajes diferenciados

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Solicitud:** migrar progresivamente los modales de bases de datos e historial al elemento
`<dialog>` y mejorar la consistencia de cierre, Escape, foco y mensajes.

**Cambio:** los nueve modales principales ahora usan `<dialog>`:
Partes de Costeo, Materiales, BOM, Vinculación de bases, Propelas, Procesos, Historial, Clientes
y Elaboradores. También se conservaron los diálogos nativos anteriores de estándar, propela y
recomendaciones de proceso.

[persist.js](../persist.js) incorpora `openNativeModal()` y `closeNativeModal()` como
operaciones centrales. Los módulos que abrían o cerraban los modales dejaron de manipular clases
`hidden` y delegan en el elemento nativo. La hoja de estilos añadió el fondo modal, el cierre al
hacer clic fuera y el tratamiento visual del nuevo contenedor.

[records.js](../records.js) amplió el sistema de notificaciones con severidades
`success`, `warning` y `error`, conservando su apariencia compacta tipo toast.

**Validación:** se añadió [test/dialog_accessibility.test.js](../test/dialog_accessibility.test.js)
para comprobar que los modales principales sean `<dialog>`, que exista el cierre centralizado y
que se conserve el comportamiento de apertura/cierre. `node --check` confirmó la sintaxis de los
modulos modificados y `npm test` aprobó **75 pruebas**.

---
## 2026-12-28 — R-UX-04: diseño adaptable y asociación de etiquetas

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Solicitud:** eliminar la dependencia de una pantalla mínima, apilar contenido en ventanas
estrechas, mantener las tablas amplias dentro de un scroll local y mejorar la asociación de
etiquetas con sus controles.

**Cambio:** [styles.css](../styles.css) dejó de aplicar `min-width: 900px` al cuerpo y añadió
breakpoints para 1200 px y 800 px. En ventanas menores, el diseño de dos columnas pasa a una sola,
los encabezados y controles se apilan y los diálogos usan el ancho disponible.

Las tablas de propelas y Costeo mantienen scroll horizontal únicamente dentro de su contenedor.
Los modales y tablas administrativas también tienen ajustes de ancho, encabezado, pie y cuerpo para
no desbordar la ventana.

[persist.js](../persist.js) asociará al cargar la página las etiquetas sin `for` con el control
coexistente dentro de su contenedor inmediato, asignando un ID automático cuando falte. Esta
asociación se aplica sin modificar datos ni cálculos.

**Validación:** se añadió [test/responsive_accessibility.test.js](../test/responsive_accessibility.test.js)
para comprobar la eliminación del ancho global mínimo, los breakpoints, el scroll localizado y la
asociación automática de etiquetas. `node --check` confirmó la sintaxis modificada y `npm test`
aprobó **78 pruebas**.

---
## 2026-12-28 — Plan de versiones para usuarios

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Acuerdo:** la versión 1.0 corresponde al commit `9bdc208` de `main`, identificado mediante
la etiqueta Git `v1.0.0`. La rama `main` queda reservada para versiones publicadas; la etiqueta
conserva la referencia a la 1.0 aunque la rama avance posteriormente.

La rama `dev` se identifica como **2.0.0 — en pruebas**; `package.json` utiliza `2.0.0-dev`.
La versión definitiva 2.0 aún no está publicada ni se ha fusionado a `main`.

**Criterios futuros:** las correcciones usan el tercer número (por ejemplo, 2.0.1); las mejoras
incrementales, el segundo (2.1.0, 2.2.0); y los cambios grandes o incompatibles, el primero
(3.0.0). Cada publicación debe incluir notas breves con novedades, correcciones y acciones
necesarias para usuarios.

**Notas preliminares de 2.0:** mejoras de validación antes de exportar, cálculos, bases de datos,
costeo, diagramas, impresión y presentación adaptable. Estas funciones aún requieren validación
antes de anunciarlas como definitivas.

**Antes de publicar 2.0:** respaldar las bases y datos del navegador; comprobar compatibilidad de
lectura y escritura, incluida la vuelta a 1.0; verificar en navegador los flujos principales,
advertencias de cambios sin guardar, impresión, exportaciones, archivos vinculados, uso sin
conexión y presentación en pantallas pequeñas. Resolver los problemas encontrados, confirmar
los resultados y preparar notas definitivas antes de promover a `main`. R-FUN-07 permanece en pausa.

---
## 2026-12-28 — Plan futuro de usuarios, roles y auditoría

**LLM:** GitHub Copilot Chat (VS Code, Copilot SDK).

**Solicitud:** preparar una propuesta para controlar el acceso mediante usuario y contraseña,
restringir acciones por rol y registrar la actividad de cada usuario. El trabajo queda pendiente
para una etapa posterior; no se ha implementado ni se ha asignado a una versión.

**Situación actual:** la aplicación se ejecuta en el navegador y utiliza almacenamiento local y
archivos vinculados. Un inicio de sesión implementado solo en la página no impediría modificar el
código o acceder directamente a los archivos, ni proporcionaría una auditoría confiable.

**Arquitectura propuesta:** navegador → servidor de la aplicación → base de datos central.
El servidor verificaría las credenciales y los permisos y registraría las operaciones. Podría
instalarse en la red local de la empresa sin depender necesariamente de internet. Se debe evaluar
la migración y el funcionamiento de los archivos vinculados, la importación, la exportación y el
trabajo sin conexión.

**Roles y permisos iniciales propuestos, sujetos a definición:**

| Acción | Administrador | Ingeniero | Comercial | Consulta |
|---|---|---|---|---|
| Consultar selecciones | Sí | Sí | Sí | Sí |
| Crear y modificar selecciones | Sí | Sí | No | No |
| Consultar y preparar ofertas | Sí | Según permiso | Sí | Según permiso |
| Modificar costos y catálogos | Sí | Según permiso | Según permiso | No |
| Eliminar registros | Sí | Según permiso | No | No |
| Gestionar usuarios y roles | Sí | No | No | No |
| Consultar auditoría | Sí | No | No | No |

Los permisos sensibles, como la consulta de costos, pueden separarse de los roles generales.
La matriz debe revisarse con el usuario antes de implementarla.

**Auditoría propuesta:** registrar inicios y cierres de sesión, intentos fallidos, creaciones y
modificaciones de selecciones, cambios de costos o catálogos, eliminaciones, exportaciones
relevantes y cambios de usuarios o permisos. Cada evento debe identificar usuario, fecha y hora,
acción, registro afectado y resultado. En cambios importantes se podrán conservar valores
anteriores y nuevos, sin incluir contraseñas ni datos innecesarios. Las operaciones críticas y sus
eventos de auditoría deben guardarse de forma conjunta para no registrar uno sin el otro.

**Seguridad:** cuentas individuales; contraseñas protegidas mediante una función segura de hash;
permisos comprobados en el servidor; sesiones con vencimiento y cierre; protección ante intentos
repetidos; recuperación de acceso y desactivación de usuarios; conexión protegida, respaldos y
acceso restringido a la base y los archivos. Se recomienda evaluar un segundo factor,
especialmente para administradores. El acceso directo al servidor o a copias de los archivos
requiere controles de infraestructura adicionales.

**Etapas propuestas:**

1. Definir usuarios, roles, permisos, datos sensibles y eventos que se registrarán.
2. Diseñar el servidor y la base de datos, con migración y respaldo de la información actual.
3. Implementar acceso, sesiones y administración de usuarios.
4. Aplicar permisos por módulo y operación, incluidos archivos y exportaciones.
5. Incorporar auditoría y una pantalla de consulta para administradores.
6. Probar seguridad, flujos reales, migración, recuperación, concurrencia y uso sin internet.

**Decisiones pendientes:** ubicación y administración del servidor, cantidad y concurrencia de
usuarios, necesidad de trabajar sin conexión a la red local, matriz definitiva de permisos,
tratamiento de archivos y política de conservación de auditoría. Estas decisiones condicionan
el alcance, la tecnología y la complejidad de la solución.

---
## Cómo se mantiene actualizado

Este archivo **no se regenera automáticamente** (es un documento narrativo, no un reporte generado
por un script ni por un hook de git). La forma en que se mantiene al día es:

1. **Dentro de esta misma conversación**: al cierre de cada tanda de cambios relevante, se añade una
   nueva entrada fechada al final de este archivo, siguiendo el mismo formato de las anteriores. Esto
   se hace como parte del flujo normal de trabajo del asistente en este chat, sin que el usuario deba
   pedirlo cada vez — basta con continuar la conversación.
2. **Si se abre un chat nuevo** (otra sesión), el asistente no tiene memoria automática de esta
   conversación a menos que se le indique continuarla o se le pida leer este archivo como contexto;
   en ese caso conviene pedir explícitamente "actualiza `FILES/Historial_Chat_Desarrollo.md` con lo
   avanzado en este chat".
3. **Trazabilidad técnica vía git (activa desde 2026-10-22 12:34)**: los cambios de este chat se
   van confirmando con `git commit` y mensajes descriptivos tras cada tanda aceptada; `git log`
   queda como fuente de verdad técnica (diffs exactos, autoría, fecha), y este Markdown sigue
   sirviendo como resumen narrativo legible en español. Desde 2026-11-20 se utiliza la rama `dev`
   para trabajo en progreso y su sincronización con `origin/dev`; `main` se mantiene reservada para
   despliegues mediante publicación explícita. Los commits y pushes al remoto requieren la
   autorización correspondiente del usuario.
4. **Identificación del LLM/asistente utilizado (activa desde 2026-12-02)**: dado que el trabajo
   puede continuarse desde distintos equipos, chats o herramientas (no siempre el mismo modelo de
   lenguaje), cada nueva entrada debe incluir, justo debajo del encabezado fechado, una línea
   **`LLM:`** indicando con qué asistente/modelo se realizó esa tanda de cambios (por ejemplo,
   `LLM: GitHub Copilot Chat (VS Code, Copilot SDK)` u otro nombre de modelo si se conoce con
   certeza). Si no se puede precisar el modelo exacto, basta con identificar la herramienta/asistente
   usado. Esto permite entender más adelante si diferencias de estilo o enfoque entre tandas se deben
   a un cambio de LLM.
