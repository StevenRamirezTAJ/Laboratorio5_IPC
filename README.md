# Eye-Tracking Usability Study

##  Descripción del proyecto

Este proyecto académico implementa un sistema completo de análisis de usabilidad web mediante **eye-tracking**, utilizando **WebGazer.js** para el seguimiento de la mirada del usuario y **Heatmap.js** para la visualización de mapas de calor. 

El sistema consta de tres etapas principales:
1. **Calibración** de 9 puntos para ajustar el tracking a cada usuario
2. **Tarea de usabilidad** en una página web de prueba (CloudFlow)
3. **Visualización** mediante mapas de calor y análisis automático

El objetivo es analizar las zonas de atención visual en una interfaz web y relacionar los resultados con principios de usabilidad y diseño centrado en el usuario.

---

## Objetivo

Analizar el comportamiento visual de los usuarios al interactuar con una landing page que simula un producto SaaS (CloudFlow), identificando:

* **Zonas de mayor atención visual** (hot zones)
* **Elementos con baja o nula atención**
* **Correspondencia entre jerarquía visual esperada y atención real**
* **Efectividad del Call-to-Action principal**
* **Patrones de exploración visual** (patrón F, Z, etc.)

### Tarea del usuario:
> **Encontrar y hacer clic en el botón de REGISTRO** dentro de 60 segundos

---

## Tecnologías utilizadas

### Core
* **WebGazer.js v3.0+**
  * Seguimiento de la mirada mediante cámara web
  * Algoritmo de regresión ridge para estimación de coordenadas
  * Ejecución completamente en el navegador (privacidad garantizada)
  * Utiliza TensorFlow.js y MediaPipe Face Mesh

* **Heatmap.js v2.0.5**
  * Generación de mapas de calor a partir de puntos de fijación visual
  * Visualización superpuesta sobre screenshot de la interfaz
  * Controles interactivos (intensidad, radio, opacidad)

### Adicionales
* **TensorFlow.js v3.20.0** - Machine learning para detección facial
* **MediaPipe Face Mesh** - Detección precisa de landmarks faciales (vía CDN)
* **HTML5 / CSS3 / JavaScript vanilla** - Sin frameworks adicionales


### Permisos
* Acceso a la cámara web (se solicitará al iniciar)

---

## Estructura del proyecto

```
eye-tracking-usability-study/
│
├── index.html                      # Página de bienvenida
├── calibration.html                # Sistema de calibración (9 puntos)
├── test-page.html                  # Página de prueba (CloudFlow)
├── results.html                    # Visualización de resultados
│
├── css/
│   ├── styles.css                  # Estilos globales
│   ├── calibration.css             # Estilos de calibración
│   ├── test-page.css               # Estilos de la página de prueba
│   └── results.css                 # Estilos de visualización
│
├── js/
│   ├── welcome.js                  # Lógica página inicial
│   ├── utils.js                    # Utilidades compartidas
│   ├── calibration.js              # Sistema de calibración
│   ├── tracking.js                 # Captura de datos de mirada
│   └── heatmap-visualization.js    # Renderizado de heatmap
│
├── package.json                    # Configuración npm
├── README.md                       # Este archivo

```

---

## Instalación y ejecución

### 1. Clonar o descargar el repositorio


### 2. Instalar dependencias

```bash
npm install
```

### 3. Iniciar servidor local

```bash
npm start
```

El servidor se levantará en `http://localhost:8080`

### 4. Acceder a la aplicación

Abre tu navegador en:
```
http://localhost:8080
```

---

## Diseño de la página de prueba

La página **CloudFlow** simula una landing page real de producto SaaS con:

* **Header** con logo y navegación
* **Hero section** con título, subtítulo y CTAs
* **Sección de características** (3 cards)
* **Testimonial**
* **CTA principal** - Botón "Registrarse Ahora" (objetivo de la tarea)
* **Footer** con links

El diseño sigue principios modernos:
* Gradientes vibrantes
* Espaciado generoso
* Jerarquía tipográfica clara
* Elementos flotantes con animaciones

---

## Referencias

* [WebGazer.js Documentation](https://webgazer.cs.brown.edu/)
* [Heatmap.js Documentation](https://www.patrick-wied.at/static/heatmapjs/)
* [MediaPipe Face Mesh](https://google.github.io/mediapipe/solutions/face_mesh.html)
* Nielsen Norman Group - Eye Tracking Methodology

---

## Autor

**Alejandro Ramírez UISEK**  
Desarrollo: 2025  
Tecnologías: WebGazer.js, Heatmap.js, TensorFlow.js, MediaPipe


## Quick Start

```bash
# Instalación rápida
npm install && npm start

# Luego abre: http://localhost:8080
```
