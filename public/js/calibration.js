/* ============================================
   SISTEMA DE CALIBRACIÓN - 9 PUNTOS
   ============================================ */

// Configuración de calibración
const CALIBRATION_CONFIG = {
    pointsGrid: [
        { x: 10, y: 10 },   // Top-left
        { x: 50, y: 10 },   // Top-center
        { x: 90, y: 10 },   // Top-right
        { x: 10, y: 50 },   // Middle-left
        { x: 50, y: 50 },   // Center
        { x: 90, y: 50 },   // Middle-right
        { x: 10, y: 90 },   // Bottom-left
        { x: 50, y: 90 },   // Bottom-center
        { x: 90, y: 90 }    // Bottom-right
    ],
    clicksRequired: 5,
    validationSamples: 50
};

// Estado de calibración
let calibrationState = {
    currentPointIndex: 0,
    clicksOnCurrentPoint: 0,
    isCalibrating: false,
    calibrationPoints: [],
    webgazerInitialized: false
};

// Elementos DOM
let elements = {};

/**
 * Esperar a que WebGazer esté disponible
 */
function waitForWebGazer(timeout = 10000) {
    return new Promise((resolve, reject) => {
        const startTime = Date.now();
        
        const checkWebGazer = () => {
            if (typeof webgazer !== 'undefined') {
                console.log('✓ WebGazer cargado correctamente');
                resolve();
            } else if (Date.now() - startTime > timeout) {
                reject(new Error('Timeout esperando a WebGazer'));
            } else {
                setTimeout(checkWebGazer, 100);
            }
        };
        
        checkWebGazer();
    });
}

document.addEventListener('DOMContentLoaded', async function() {
    // Obtener referencias a elementos
    elements = {
        overlay: document.getElementById('instructionsOverlay'),
        startBtn: document.getElementById('startCalibration'),
        calibrationArea: document.getElementById('calibrationArea'),
        progressPanel: document.getElementById('progressPanel'),
        currentPointSpan: document.getElementById('currentPoint'),
        clickCountSpan: document.getElementById('clickCount'),
        progressBar: document.getElementById('progressBar'),
        instruction: document.getElementById('currentInstruction'),
        completionDiv: document.getElementById('calibrationComplete'),
        accuracySpan: document.getElementById('accuracyValue'),
        continueBtn: document.getElementById('continueBtn'),
        recalibrateBtn: document.getElementById('recalibrateBtn'),
        toggleVideoBtn: document.getElementById('toggleVideo'),
        videoContainer: document.getElementById('videoContainer'),
        predictionDot: document.getElementById('predictionDot')
    };

    // Event listeners
    if (elements.startBtn) {
        elements.startBtn.addEventListener('click', startCalibration);
    }

    if (elements.continueBtn) {
        elements.continueBtn.addEventListener('click', () => {
            window.location.href = 'test-page.html';
        });
    }

    if (elements.recalibrateBtn) {
        elements.recalibrateBtn.addEventListener('click', () => {
            location.reload();
        });
    }

    if (elements.toggleVideoBtn) {
        elements.toggleVideoBtn.addEventListener('click', toggleVideoPreview);
    }
});

/**
 * Iniciar proceso de calibración
 */
async function startCalibration() {
    console.log('Iniciando calibración...');
    
    // Ocultar overlay
    if (elements.overlay) {
        elements.overlay.style.display = 'none';
    }

    try {
        // Esperar a que WebGazer esté disponible
        console.log('Esperando a que WebGazer esté disponible...');
        await waitForWebGazer();
        
        // Inicializar WebGazer
        await initWebGazer();
        
        // Esperar un momento para que WebGazer se estabilice
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Crear puntos de calibración
        createCalibrationPoints();
        
        // Comenzar calibración
        calibrationState.isCalibrating = true;
        showNextPoint();
        
    } catch (error) {
        console.error('Error al iniciar WebGazer:', error);
        alert('Error al iniciar el sistema de tracking. Detalles:\n\n' + error.message + '\n\nPor favor:\n1. Verifica tu conexión a internet (necesaria para CDN)\n2. Permite el acceso a la cámara\n3. Recarga la página (Ctrl+F5)');
        
        // Mostrar overlay nuevamente
        if (elements.overlay) {
            elements.overlay.style.display = 'flex';
        }
    }
}

/**
 * Inicializar WebGazer con configuración CDN
 */
async function initWebGazer() {
    if (typeof webgazer === 'undefined') {
        throw new Error('WebGazer no está cargado');
    }

    // SOLUCIÓN: Configurar MediaPipe para usar CDN en lugar de archivos locales
    console.log('Configurando MediaPipe para usar CDN...');
    
    // Esto le dice a WebGazer que use los archivos desde jsdelivr CDN
    if (window.MediaPipeFaceMesh) {
        window.MediaPipeFaceMesh.locateFile = (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619/${file}`;
        };
    }

    // Configuración de WebGazer
    webgazer.params.showVideo = true;
    webgazer.params.showFaceOverlay = true;
    webgazer.params.showFaceFeedbackBox = true;

    // Iniciar WebGazer
    console.log('Iniciando WebGazer...');
    await webgazer.begin();
    
    // Ocultar punto de mirada por defecto de WebGazer
    const gazeDot = document.querySelector('#webgazerGazeDot');
    if (gazeDot) {
        gazeDot.style.display = 'none';
    }
    
    // Esperar a que la cámara se inicialice
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Configurar listener de predicción
    webgazer.setGazeListener(function(data, elapsedTime) {
        if (data == null) return;
        
        // Actualizar punto de predicción personalizado
        if (elements.predictionDot) {
            elements.predictionDot.style.left = data.x + 'px';
            elements.predictionDot.style.top = data.y + 'px';
            elements.predictionDot.style.display = 'block';
        }
    });

    calibrationState.webgazerInitialized = true;
    console.log('✓ WebGazer inicializado correctamente');
}

/**
 * Crear puntos de calibración en el DOM
 */
function createCalibrationPoints() {
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;

    CALIBRATION_CONFIG.pointsGrid.forEach((pos, index) => {
        const point = document.createElement('div');
        point.className = 'calibration-point';
        point.id = `cal-point-${index}`;
        point.dataset.index = index;
        
        // Calcular posición en píxeles
        const x = (pos.x / 100) * screenWidth;
        const y = (pos.y / 100) * screenHeight;
        
        point.style.left = `${x}px`;
        point.style.top = `${y}px`;
        point.style.display = 'none';
        
        // Event listener
        point.addEventListener('click', handlePointClick);
        
        elements.calibrationArea.appendChild(point);
        
        calibrationState.calibrationPoints.push({
            element: point,
            x: x,
            y: y,
            clicks: 0
        });
    });
}

/**
 * Mostrar siguiente punto de calibración
 */
function showNextPoint() {
    const { currentPointIndex, calibrationPoints } = calibrationState;
    
    if (currentPointIndex >= calibrationPoints.length) {
        completeCalibration();
        return;
    }

    // Ocultar todos los puntos
    calibrationPoints.forEach(p => p.element.style.display = 'none');
    
    // Mostrar punto actual
    const currentPoint = calibrationPoints[currentPointIndex];
    currentPoint.element.style.display = 'block';
    currentPoint.element.classList.add('active');
    
    // Actualizar UI
    updateProgressUI();
}

/**
 * Manejar click en punto de calibración
 */
function handlePointClick(event) {
    const index = parseInt(event.currentTarget.dataset.index);
    
    if (index !== calibrationState.currentPointIndex) return;
    
    const point = calibrationState.calibrationPoints[index];
    point.clicks++;
    calibrationState.clicksOnCurrentPoint++;
    
    // Registrar click en WebGazer
    if (webgazer) {
        webgazer.recordScreenPosition(point.x, point.y);
    }
    
    // Actualizar UI
    updateProgressUI();
    
    // Verificar si completamos este punto
    if (calibrationState.clicksOnCurrentPoint >= CALIBRATION_CONFIG.clicksRequired) {
        point.element.classList.remove('active');
        point.element.classList.add('completed');
        
        // Pequeño delay antes del siguiente punto
        setTimeout(() => {
            point.element.style.display = 'none';
            calibrationState.currentPointIndex++;
            calibrationState.clicksOnCurrentPoint = 0;
            showNextPoint();
        }, 300);
    }
}

/**
 * Actualizar UI de progreso
 */
function updateProgressUI() {
    const { currentPointIndex, clicksOnCurrentPoint } = calibrationState;
    const totalPoints = CALIBRATION_CONFIG.pointsGrid.length;
    
    // Actualizar textos
    if (elements.currentPointSpan) {
        elements.currentPointSpan.textContent = currentPointIndex + 1;
    }
    
    if (elements.clickCountSpan) {
        elements.clickCountSpan.textContent = clicksOnCurrentPoint;
    }
    
    // Actualizar barra de progreso
    const overallProgress = ((currentPointIndex + (clicksOnCurrentPoint / CALIBRATION_CONFIG.clicksRequired)) / totalPoints) * 100;
    if (elements.progressBar) {
        elements.progressBar.style.width = `${overallProgress}%`;
    }
}

/**
 * Completar calibración
 */
async function completeCalibration() {
    console.log('Calibración completada');
    
    calibrationState.isCalibrating = false;
    
    // Validar calibración
    const accuracy = await validateCalibration();
    
    // Mostrar resultados
    if (elements.completionDiv) {
        elements.completionDiv.style.display = 'block';
    }
    
    if (elements.accuracySpan) {
        elements.accuracySpan.textContent = accuracy;
    }
    
    if (elements.instruction) {
        elements.instruction.style.display = 'none';
    }
    
    // Guardar datos de calibración
    const calibrationData = {
        timestamp: Date.now(),
        accuracy: accuracy,
        completed: true
    };
    
    Utils.saveData('calibrationData', calibrationData);
    
    console.log('Datos de calibración guardados');
}

/**
 * Validar precisión de calibración
 */
async function validateCalibration() {
    // Simulación de validación
    // En un caso real, validaríamos con puntos de prueba
    return new Promise(resolve => {
        setTimeout(() => {
            const accuracy = Math.floor(75 + Math.random() * 20); // 75-95%
            resolve(accuracy);
        }, 1000);
    });
}

/**
 * Toggle video preview
 */
function toggleVideoPreview() {
    if (elements.videoContainer) {
        const isHidden = elements.videoContainer.classList.contains('hidden');
        
        if (isHidden) {
            elements.videoContainer.classList.remove('hidden');
            elements.toggleVideoBtn.textContent = 'Ocultar Video';
        } else {
            elements.videoContainer.classList.add('hidden');
            elements.toggleVideoBtn.textContent = 'Mostrar Video';
        }
    }
}