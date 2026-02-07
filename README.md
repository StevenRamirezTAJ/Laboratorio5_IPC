# Eye-Tracking Usability Study

## Descripción del proyecto

Este proyecto académico implementa una prueba básica de usabilidad web mediante **eye-tracking**, utilizando **WebGazer.js** para el seguimiento de la mirada del usuario y **Heatmap.js** para la visualización de mapas de calor. El objetivo principal es analizar las zonas de atención visual en una interfaz web simple y relacionar los resultados con principios de usabilidad y diseño centrado en el usuario.

La solución se mantiene intencionalmente simple, priorizando el funcionamiento correcto del eye-tracking por sobre la complejidad visual o técnica de la interfaz.

---

## Objetivo

Analizar el comportamiento visual de los usuarios al interactuar con una página web que contiene:

* Un encabezado
* Un bloque de contenido principal
* Un botón de acción (Call To Action)

A partir del seguimiento ocular, se busca identificar:

* Zonas de mayor atención visual
* Elementos con baja o nula atención
* Correspondencia entre la jerarquía visual esperada y la atención real del usuario

---

## Tecnologías utilizadas

* **WebGazer.js** (versión clásica)

  * Seguimiento de la mirada mediante cámara web
  * Algoritmo de regresión para estimación de coordenadas de mirada
  * Ejecución completamente en el navegador

* **Heatmap.js**

  * Generación de mapas de calor a partir de puntos de fijación visual
  * Visualización superpuesta sobre la interfaz

* **HTML5 / CSS3 / JavaScript**

  * Estructura, estilos y lógica de la aplicación

---

## Requisitos para la ejecución

* Navegador moderno (Chrome, Edge o Firefox)
* Cámara web funcional
* Conexión a internet (para cargar librerías desde CDN)
* **Node.js y npm** (para ejecutar el servidor local)
* Servidor con **HTTPS** (requisito de WebGazer)

> Para este proyecto se utiliza **GitHub Pages** o un servidor local levantado con npm.

---

## Estructura del proyecto

```
eye-tracking-webgazer/
│
├── index.html        # Página principal del experimento
├── styles.css        # Estilos de la interfaz
├── script.js         # Lógica de eye-tracking y mapa de calor
└── README.md         # Documento de análisis
```

---

## Instalación y ejecución

1. Clonar o descargar el repositorio.

2. Instalar las dependencias:

```bash
npm install
```

3. Iniciar el servidor local:

```bash
npm start
```

4. Acceder a la aplicación desde el navegador (generalmente en `http://localhost:8080`).

---

## Funcionamiento general

1. El usuario accede a la página web y concede permiso para el uso de la cámara.
2. WebGazer inicia el seguimiento ocular y registra las coordenadas de la mirada durante la interacción.
3. El usuario realiza la tarea definida:

   * **Encontrar y hacer clic en el botón de registro**.
4. Durante un periodo de 30 a 60 segundos, se capturan los puntos de fijación visual.
5. Heatmap.js genera un mapa de calor que muestra las zonas con mayor concentración de atención.

---

## Análisis de usabilidad

Los resultados obtenidos a partir del mapa de calor permiten evaluar la interfaz en relación con principios de usabilidad, tales como:

* **Visibilidad del estado del sistema**: los elementos clave son visibles y reconocibles.
* **Reconocimiento antes que recuerdo**: el botón de acción es explícito y fácil de identificar.
* **Diseño estético y minimalista**: la ausencia de elementos distractores facilita la focalización visual.

---

## Evidencia

El repositorio incluye capturas de pantalla donde se observa:

* El proceso de calibración de WebGazer
* La captura de la mirada del usuario
* El mapa de calor generado sobre la interfaz

---

## Notas técnicas

* Se utiliza la versión clásica de WebGazer para garantizar compatibilidad con entornos estáticos como GitHub Pages.
* Todos los datos de seguimiento se procesan localmente en el navegador del usuario.

---

## Autor

Proyecto académico de análisis de usabilidad web – 2025
