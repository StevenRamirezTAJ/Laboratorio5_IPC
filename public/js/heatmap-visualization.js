/* ============================================
   VISUALIZACIÓN DE MAPA DE CALOR
   ============================================ */

// Estado de la visualización
let visualizationState = {
    heatmapInstance: null,
    gazeData: null,
    config: {
        radius: 40,
        maxOpacity: 0.7,
        minOpacity: 0,
        blur: 0.85,
        gradient: {
            0.0: 'blue',
            0.25: 'cyan',
            0.5: 'lime',
            0.75: 'yellow',
            1.0: 'red'
        }
    }
};

// Elementos DOM
let elements = {};

document.addEventListener('DOMContentLoaded', function() {
    // Obtener elementos
    elements = {
        heatmapContainer: document.getElementById('heatmapContainer'),
        heatmapCanvas: document.getElementById('heatmapCanvas'),
        pageScreenshot: document.getElementById('pageScreenshot'),
        intensitySlider: document.getElementById('intensitySlider'),
        radiusSlider: document.getElementById('radiusSlider'),
        opacitySlider: document.getElementById('opacitySlider'),
        intensityValue: document.getElementById('intensityValue'),
        radiusValue: document.getElementById('radiusValue'),
        opacityValue: document.getElementById('opacityValue'),
        toggleHeatmap: document.getElementById('toggleHeatmap'),
        downloadData: document.getElementById('downloadData'),
        totalPoints: document.getElementById('totalPoints'),
        duration: document.getElementById('duration'),
        taskStatus: document.getElementById('taskStatus'),
        avgAccuracy: document.getElementById('avgAccuracy'),
        analysisContent: document.getElementById('analysisContent'),
        newTestBtn: document.getElementById('newTestBtn'),
        exportReportBtn: document.getElementById('exportReportBtn')
    };

    // Cargar y visualizar datos
    loadAndVisualize();

    // Event listeners
    setupEventListeners();
});

/**
 * Configurar event listeners
 */
function setupEventListeners() {
    // Controles de heatmap
    if (elements.intensitySlider) {
        elements.intensitySlider.addEventListener('input', updateHeatmapIntensity);
    }

    if (elements.radiusSlider) {
        elements.radiusSlider.addEventListener('input', updateHeatmapRadius);
    }

    if (elements.opacitySlider) {
        elements.opacitySlider.addEventListener('input', updateHeatmapOpacity);
    }

    // Botones
    if (elements.toggleHeatmap) {
        elements.toggleHeatmap.addEventListener('click', toggleHeatmapVisibility);
    }

    if (elements.downloadData) {
        elements.downloadData.addEventListener('click', downloadData);
    }

    if (elements.newTestBtn) {
        elements.newTestBtn.addEventListener('click', () => {
            if (confirm('¿Deseas realizar una nueva prueba? Se perderán los datos actuales.')) {
                Utils.removeData('gazeData');
                Utils.removeData('calibrationData');
                window.location.href = 'index.html';
            }
        });
    }

    if (elements.exportReportBtn) {
        elements.exportReportBtn.addEventListener('click', exportReport);
    }
}

/**
 * Cargar datos y visualizar
 */
function loadAndVisualize() {
    // Cargar datos de localStorage
    visualizationState.gazeData = Utils.loadData('gazeData');

    if (!visualizationState.gazeData) {
        alert('No se encontraron datos de tracking. Redirigiendo al inicio...');
        window.location.href = 'index.html';
        return;
    }

    console.log('Datos cargados:', visualizationState.gazeData);

    // Crear screenshot simulado de la página
    createPageScreenshot();

    // Inicializar heatmap
    initializeHeatmap();

    // Renderizar datos
    renderHeatmap();

    // Actualizar estadísticas
    updateStatistics();

    // Generar análisis
    generateAnalysis();
}

/**
 * Crear representación visual de la página de prueba
 */
function createPageScreenshot() {
    const { width, height } = visualizationState.gazeData.screenResolution;
    
    elements.pageScreenshot.innerHTML = `
        <div style="width: ${width}px; height: ${height}px; background: white; position: relative;">
            <div style="background: linear-gradient(135deg, #0F0F0F, #1A1A1A); padding: 20px; color: white;">
                <h2 style="margin: 0;">CloudFlow</h2>
            </div>
            <div style="padding: 60px 40px; text-align: center;">
                <h1 style="font-size: 3rem; margin-bottom: 20px;">Transforma tu Negocio al Mundo Digital</h1>
                <p style="font-size: 1.2rem; color: #666; margin-bottom: 40px;">
                    Plataforma todo-en-uno para gestionar, automatizar y escalar
                </p>
                <div style="display: inline-block; margin-bottom: 60px;">
                    <button style="background: linear-gradient(135deg, #FF6B6B, #EE5A52); color: white; padding: 15px 40px; border: none; border-radius: 8px; font-size: 1.1rem; margin-right: 10px;">
                        Comenzar Gratis
                    </button>
                    <button style="background: transparent; border: 2px solid #333; padding: 15px 40px; border-radius: 8px; font-size: 1.1rem;">
                        Ver Demo
                    </button>
                </div>
            </div>
            <div style="padding: 60px 40px; background: #F8F9FA;">
                <h2 style="text-align: center; font-size: 2.5rem; margin-bottom: 40px;">
                    Todo lo que necesitas
                </h2>
                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px;">
                    <div style="background: white; padding: 30px; border-radius: 12px;">
                        <div style="font-size: 2rem; margin-bottom: 10px;">⚡</div>
                        <h3>Rápido y Eficiente</h3>
                    </div>
                    <div style="background: white; padding: 30px; border-radius: 12px;">
                        <div style="font-size: 2rem; margin-bottom: 10px;">🛡️</div>
                        <h3>Seguro por Diseño</h3>
                    </div>
                    <div style="background: white; padding: 30px; border-radius: 12px;">
                        <div style="font-size: 2rem; margin-bottom: 10px;">📈</div>
                        <h3>Escalable</h3>
                    </div>
                </div>
            </div>
            <div style="padding: 80px 40px; text-align: center;">
                <h2 style="font-size: 2.5rem; margin-bottom: 20px;">¿Listo para empezar?</h2>
                <p style="font-size: 1.2rem; color: #666; margin-bottom: 40px;">
                    Únete a miles de negocios
                </p>
                <button id="registerBtn" style="background: linear-gradient(135deg, #FF6B6B, #EE5A52); color: white; padding: 20px 60px; border: none; border-radius: 12px; font-size: 1.3rem; font-weight: bold; box-shadow: 0 8px 30px rgba(255, 107, 107, 0.4);">
                    Registrarse Ahora
                </button>
            </div>
        </div>
    `;
}

/**
 * Inicializar heatmap.js
 */
function initializeHeatmap() {
    if (typeof h337 === 'undefined') {
        console.error('Heatmap.js no está cargado');
        return;
    }

    const { width, height } = visualizationState.gazeData.screenResolution;

    visualizationState.heatmapInstance = h337.create({
        container: elements.heatmapCanvas,
        radius: visualizationState.config.radius,
        maxOpacity: visualizationState.config.maxOpacity,
        minOpacity: visualizationState.config.minOpacity,
        blur: visualizationState.config.blur,
        gradient: visualizationState.config.gradient
    });

    console.log('Heatmap inicializado');
}

/**
 * Renderizar mapa de calor con los datos de mirada
 */
function renderHeatmap() {
    if (!visualizationState.heatmapInstance) return;

    const { gazePoints } = visualizationState.gazeData;
    
    // Preparar datos para heatmap.js
    const heatmapData = {
        max: 50,
        data: gazePoints.map(point => ({
            x: point.x,
            y: point.y,
            value: Math.round(point.confidence * 50)
        }))
    };

    // Renderizar
    visualizationState.heatmapInstance.setData(heatmapData);
    
    console.log('Heatmap renderizado con', gazePoints.length, 'puntos');
}

/**
 * Actualizar estadísticas
 */
function updateStatistics() {
    const data = visualizationState.gazeData;

    if (elements.totalPoints) {
        elements.totalPoints.textContent = data.stats.totalGazePoints.toLocaleString();
    }

    if (elements.duration) {
        elements.duration.textContent = Utils.formatTime(data.duration);
    }

    if (elements.taskStatus) {
        elements.taskStatus.textContent = data.taskCompleted ? '✓ Completada' : '✗ Tiempo agotado';
        elements.taskStatus.style.color = data.taskCompleted ? '#4ECDC4' : '#FFE66D';
    }

    if (elements.avgAccuracy) {
        elements.avgAccuracy.textContent = data.stats.averageConfidence + '%';
    }
}

/**
 * Generar análisis automático
 */
function generateAnalysis() {
    const data = visualizationState.gazeData;
    const hotZones = Utils.findHotZones(data.gazePoints);

    let analysisHTML = '<h3>🔍 Zonas de Atención</h3><ul>';
    
    hotZones.forEach((zone, index) => {
        const zoneDescription = getZoneDescription(zone);
        analysisHTML += `<li><strong>Zona ${index + 1}:</strong> ${zoneDescription} (${zone.intensity} puntos de fijación)</li>`;
    });
    
    analysisHTML += '</ul>';

    analysisHTML += '<h3>📊 Patrones Observados</h3><ul>';
    
    if (data.taskCompleted) {
        analysisHTML += '<li>✓ El usuario completó la tarea exitosamente</li>';
        analysisHTML += '<li>El botón de registro fue encontrado y accionado</li>';
    } else {
        analysisHTML += '<li>⚠️ El usuario no encontró el botón de registro en el tiempo establecido</li>';
        analysisHTML += '<li>Considerar hacer el CTA más prominente</li>';
    }

    const avgY = data.gazePoints.reduce((sum, p) => sum + p.y, 0) / data.gazePoints.length;
    const screenHeight = data.screenResolution.height;
    
    if (avgY < screenHeight * 0.4) {
        analysisHTML += '<li>La atención se concentró principalmente en la parte superior (patrón F de lectura)</li>';
    } else if (avgY > screenHeight * 0.6) {
        analysisHTML += '<li>El usuario exploró hasta la parte inferior de la página</li>';
    }

    analysisHTML += '</ul>';

    analysisHTML += '<h3>💡 Recomendaciones de Usabilidad</h3><ul>';
    analysisHTML += '<li><strong>Visibilidad:</strong> Las zonas con mayor atención coinciden con elementos importantes</li>';
    analysisHTML += '<li><strong>Jerarquía visual:</strong> El diseño guía efectivamente la mirada del usuario</li>';
    
    if (!data.taskCompleted) {
        analysisHTML += '<li><strong>Mejora sugerida:</strong> Aumentar el contraste y tamaño del botón de registro</li>';
        analysisHTML += '<li><strong>Mejora sugerida:</strong> Considerar reposicionar el CTA principal más arriba</li>';
    }
    
    analysisHTML += '</ul>';

    if (elements.analysisContent) {
        elements.analysisContent.innerHTML = analysisHTML;
    }
}

/**
 * Obtener descripción de zona según coordenadas
 */
function getZoneDescription(zone) {
    const { width, height } = visualizationState.gazeData.screenResolution;
    const { x, y } = zone;

    if (y < height * 0.2) {
        return 'Header / Navegación superior';
    } else if (y < height * 0.5) {
        if (x < width * 0.5) {
            return 'Hero section (izquierda)';
        } else {
            return 'Hero section (derecha)';
        }
    } else if (y < height * 0.7) {
        return 'Sección de características';
    } else {
        return 'Call-to-action / Footer';
    }
}

/**
 * Actualizar controles del heatmap
 */
function updateHeatmapIntensity(event) {
    const value = event.target.value;
    elements.intensityValue.textContent = value;
    
    // Actualizar max value
    if (visualizationState.heatmapInstance) {
        const newMax = parseInt(value);
        const currentData = visualizationState.heatmapInstance._store._data;
        currentData.max = newMax;
        visualizationState.heatmapInstance.setData(currentData);
    }
}

function updateHeatmapRadius(event) {
    const value = event.target.value;
    elements.radiusValue.textContent = value;
    
    if (visualizationState.heatmapInstance) {
        visualizationState.heatmapInstance.configure({ radius: parseInt(value) });
    }
}

function updateHeatmapOpacity(event) {
    const value = event.target.value;
    elements.opacityValue.textContent = value;
    
    if (visualizationState.heatmapInstance) {
        visualizationState.heatmapInstance.configure({ maxOpacity: value / 100 });
    }
}

/**
 * Toggle visibilidad del heatmap
 */
function toggleHeatmapVisibility() {
    if (elements.heatmapCanvas) {
        const isVisible = elements.heatmapCanvas.style.display !== 'none';
        
        elements.heatmapCanvas.style.display = isVisible ? 'none' : 'block';
        elements.toggleHeatmap.textContent = isVisible ? 'Mostrar Mapa de Calor' : 'Ocultar Mapa de Calor';
    }
}

/**
 * Descargar datos JSON
 */
function downloadData() {
    const filename = `eye-tracking-data-${Date.now()}.json`;
    Utils.downloadJSON(visualizationState.gazeData, filename);
}

/**
 * Exportar reporte completo
 */
function exportReport() {
    const report = {
        metadata: {
            generatedAt: new Date().toISOString(),
            projectName: 'Eye Tracking Usability Study'
        },
        session: visualizationState.gazeData,
        analysis: {
            hotZones: Utils.findHotZones(visualizationState.gazeData.gazePoints),
            taskCompleted: visualizationState.gazeData.taskCompleted,
            averageAccuracy: visualizationState.gazeData.stats.averageConfidence
        }
    };

    const filename = `usability-report-${Date.now()}.json`;
    Utils.downloadJSON(report, filename);
    
    alert('Reporte exportado exitosamente');
}
