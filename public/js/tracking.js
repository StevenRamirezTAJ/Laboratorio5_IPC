/* ============================================
   TRACKING DE MIRADA EN PÁGINA DE PRUEBA
   ============================================ */

// Configuración del tracking
const TRACKING_CONFIG = {
    duration: 60000, // 60 segundos
    samplingRate: 100, // Capturar cada 100ms
    hideDotAfter: 5000 // Ocultar punto rojo después de 5s
};

// Estado del tracking
let trackingState = {
    isTracking: false,
    startTime: null,
    gazeData: [],
    timerInterval: null,
    samplingInterval: null,
    taskCompleted: false,
    interactions: []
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
    // Obtener elementos
    elements = {
        taskModal: document.getElementById('taskModal'),
        startTaskBtn: document.getElementById('startTaskBtn'),
        timerDisplay: document.getElementById('timerDisplay'),
        timerValue: document.getElementById('timerValue'),
        registerButton: document.getElementById('registerButton'),
        completionModal: document.getElementById('completionModal'),
        viewHeatmapBtn: document.getElementById('viewHeatmapBtn'),
        predictionDot: document.getElementById('predictionDot')
    };

    // Verificar calibración previa
    const calibrationData = Utils.loadData('calibrationData');
    if (!calibrationData || !calibrationData.completed) {
        alert('No se encontró calibración. Redirigiendo...');
        window.location.href = 'calibration.html';
        return;
    }

    // Event listeners
    if (elements.startTaskBtn) {
        elements.startTaskBtn.addEventListener('click', startTracking);
    }

    if (elements.registerButton) {
        elements.registerButton.addEventListener('click', handleRegisterClick);
    }

    if (elements.viewHeatmapBtn) {
        elements.viewHeatmapBtn.addEventListener('click', () => {
            window.location.href = 'results.html';
        });
    }

    // Registrar clics en toda la página
    document.addEventListener('click', recordClick);
});

/**
 * Iniciar tracking de mirada
 */
async function startTracking() {
    console.log('Iniciando tracking...');
    
    // Ocultar modal de tarea
    if (elements.taskModal) {
        elements.taskModal.style.display = 'none';
    }

    // Mostrar timer
    if (elements.timerDisplay) {
        elements.timerDisplay.style.display = 'block';
    }

    try {
        // Esperar a que WebGazer esté disponible
        console.log('Esperando a que WebGazer esté disponible...');
        await waitForWebGazer();
        
        // Inicializar WebGazer
        await initWebGazer();
        
        // Configurar estado inicial
        trackingState.isTracking = true;
        trackingState.startTime = Date.now();
        trackingState.gazeData = [];
        
        // Mostrar punto de predicción inicialmente
        if (elements.predictionDot) {
            elements.predictionDot.style.display = 'block';
        }
        
        // Ocultar punto después de 5 segundos
        setTimeout(() => {
            if (elements.predictionDot) {
                elements.predictionDot.style.opacity = '0.3';
            }
        }, TRACKING_CONFIG.hideDotAfter);
        
        // Iniciar timer de cuenta regresiva
        startTimer();
        
        // Iniciar muestreo de datos
        startSampling();
        
        console.log('Tracking iniciado correctamente');
        
    } catch (error) {
        console.error('Error al iniciar tracking:', error);
        alert('Error al iniciar el tracking. Detalles:\n\n' + error.message + '\n\nPor favor, recarga la página.');
    }
}

/**
 * Inicializar WebGazer para tracking con CDN
 */
async function initWebGazer() {
    if (typeof webgazer === 'undefined') {
        throw new Error('WebGazer no está cargado');
    }

    // Configurar MediaPipe para usar CDN
    console.log('Configurando MediaPipe para usar CDN...');
    if (window.MediaPipeFaceMesh) {
        window.MediaPipeFaceMesh.locateFile = (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619/${file}`;
        };
    }

    // Configuración para tracking (sin video visible)
    webgazer.params.showVideo = false;
    webgazer.params.showFaceOverlay = false;
    webgazer.params.showFaceFeedbackBox = false;

    // Iniciar
    await webgazer.begin();
    
    // Ocultar punto de mirada por defecto de WebGazer
    const gazeDot = document.querySelector('#webgazerGazeDot');
    if (gazeDot) {
        gazeDot.style.display = 'none';
    }
    
    // Configurar listener
    webgazer.setGazeListener(function(data, elapsedTime) {
        if (data == null) return;
        
        // Actualizar punto de predicción personalizado
        if (elements.predictionDot) {
            elements.predictionDot.style.left = data.x + 'px';
            elements.predictionDot.style.top = data.y + 'px';
        }
    });

    console.log('WebGazer inicializado para tracking');
}

/**
 * Iniciar timer de cuenta regresiva
 */
function startTimer() {
    let timeRemaining = TRACKING_CONFIG.duration / 1000; // en segundos
    
    updateTimerDisplay(timeRemaining);
    
    trackingState.timerInterval = setInterval(() => {
        timeRemaining--;
        updateTimerDisplay(timeRemaining);
        
        if (timeRemaining <= 0) {
            endTracking('timeout');
        }
    }, 1000);
}

/**
 * Actualizar display del timer
 */
function updateTimerDisplay(seconds) {
    if (elements.timerValue) {
        elements.timerValue.textContent = seconds;
        
        // Cambiar color si queda poco tiempo
        if (seconds <= 10) {
            elements.timerValue.style.color = '#FFE66D';
        }
    }
}

/**
 * Iniciar muestreo de datos de mirada
 */
function startSampling() {
    trackingState.samplingInterval = setInterval(() => {
        if (!trackingState.isTracking) return;
        
        // Obtener predicción actual
        const prediction = webgazer.getCurrentPrediction();
        
        if (prediction) {
            const gazePoint = {
                x: Math.round(prediction.x),
                y: Math.round(prediction.y),
                timestamp: Date.now(),
                confidence: prediction.confidence || 0.8
            };
            
            trackingState.gazeData.push(gazePoint);
        }
    }, TRACKING_CONFIG.samplingRate);
}

/**
 * Registrar clicks del usuario
 */
function recordClick(event) {
    if (!trackingState.isTracking) return;
    
    const interaction = {
        type: 'click',
        x: event.clientX,
        y: event.clientY,
        timestamp: Date.now(),
        target: event.target.id || event.target.className || 'unknown'
    };
    
    trackingState.interactions.push(interaction);
    
    console.log('Click registrado:', interaction);
}

/**
 * Manejar click en botón de registro (tarea completada)
 */
function handleRegisterClick(event) {
    if (!trackingState.isTracking) return;
    
    trackingState.taskCompleted = true;
    endTracking('completed');
}

/**
 * Finalizar tracking
 */
function endTracking(reason) {
    console.log('Finalizando tracking. Razón:', reason);
    
    // Detener tracking
    trackingState.isTracking = false;
    
    // Limpiar intervalos
    if (trackingState.timerInterval) {
        clearInterval(trackingState.timerInterval);
    }
    
    if (trackingState.samplingInterval) {
        clearInterval(trackingState.samplingInterval);
    }
    
    // Ocultar timer
    if (elements.timerDisplay) {
        elements.timerDisplay.style.display = 'none';
    }
    
    // Pausar WebGazer
    if (typeof webgazer !== 'undefined') {
        webgazer.pause();
    }
    
    // Guardar datos
    saveTrackingData(reason);
    
    // Mostrar modal de completado
    if (elements.completionModal) {
        elements.completionModal.style.display = 'flex';
    }
}

/**
 * Guardar datos de tracking
 */
function saveTrackingData(reason) {
    const sessionData = {
        sessionId: Utils.generateId(),
        timestamp: Date.now(),
        duration: Date.now() - trackingState.startTime,
        completionReason: reason,
        taskCompleted: trackingState.taskCompleted,
        screenResolution: {
            width: window.innerWidth,
            height: window.innerHeight
        },
        gazePoints: trackingState.gazeData,
        interactions: trackingState.interactions,
        stats: {
            totalGazePoints: trackingState.gazeData.length,
            totalInteractions: trackingState.interactions.length,
            averageConfidence: Utils.calculateAverageAccuracy(trackingState.gazeData)
        }
    };
    
    // Guardar en localStorage
    Utils.saveData('gazeData', sessionData);
    
    console.log('Datos guardados:', sessionData.stats);
    console.log('Total de puntos capturados:', sessionData.gazePoints.length);
}