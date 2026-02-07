/* ============================================
   UTILIDADES COMUNES
   ============================================ */

const Utils = {
    /**
     * Generar ID único
     */
    generateId: function() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    /**
     * Guardar datos en localStorage
     */
    saveData: function(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Error guardando datos:', error);
            return false;
        }
    },

    /**
     * Cargar datos de localStorage
     */
    loadData: function(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error cargando datos:', error);
            return null;
        }
    },

    /**
     * Eliminar datos de localStorage
     */
    removeData: function(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Error eliminando datos:', error);
            return false;
        }
    },

    /**
     * Formatear timestamp a tiempo legible
     */
    formatTime: function(milliseconds) {
        const seconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    },

    /**
     * Calcular precisión promedio de los puntos de mirada
     */
    calculateAverageAccuracy: function(gazePoints) {
        if (!gazePoints || gazePoints.length === 0) return 0;
        
        const validPoints = gazePoints.filter(p => p.confidence && p.confidence > 0);
        if (validPoints.length === 0) return 0;
        
        const sum = validPoints.reduce((acc, p) => acc + p.confidence, 0);
        return Math.round((sum / validPoints.length) * 100);
    },

    /**
     * Encontrar zonas de mayor atención
     */
    findHotZones: function(gazePoints, threshold = 0.7) {
        // Agrupar puntos cercanos
        const clusters = [];
        const clusterRadius = 100; // pixels
        
        gazePoints.forEach(point => {
            let addedToCluster = false;
            
            for (let cluster of clusters) {
                const centerX = cluster.points.reduce((sum, p) => sum + p.x, 0) / cluster.points.length;
                const centerY = cluster.points.reduce((sum, p) => sum + p.y, 0) / cluster.points.length;
                
                const distance = Math.sqrt(
                    Math.pow(point.x - centerX, 2) + 
                    Math.pow(point.y - centerY, 2)
                );
                
                if (distance < clusterRadius) {
                    cluster.points.push(point);
                    addedToCluster = true;
                    break;
                }
            }
            
            if (!addedToCluster) {
                clusters.push({ points: [point] });
            }
        });
        
        // Ordenar por cantidad de puntos y devolver los más importantes
        return clusters
            .sort((a, b) => b.points.length - a.points.length)
            .slice(0, 3)
            .map(cluster => {
                const centerX = Math.round(cluster.points.reduce((sum, p) => sum + p.x, 0) / cluster.points.length);
                const centerY = Math.round(cluster.points.reduce((sum, p) => sum + p.y, 0) / cluster.points.length);
                return {
                    x: centerX,
                    y: centerY,
                    intensity: cluster.points.length
                };
            });
    },

    /**
     * Descargar datos como JSON
     */
    downloadJSON: function(data, filename) {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    },

    /**
     * Capturar screenshot de un elemento
     */
    captureScreenshot: function(element) {
        return new Promise((resolve, reject) => {
            // Crear un canvas temporal
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            // Configurar tamaño
            canvas.width = element.scrollWidth;
            canvas.height = element.scrollHeight;
            
            // Para este proyecto, usaremos html2canvas si está disponible
            // O simplemente guardaremos las dimensiones
            resolve({
                width: element.scrollWidth,
                height: element.scrollHeight,
                timestamp: Date.now()
            });
        });
    },

    /**
     * Validar si WebGazer está listo
     */
    isWebGazerReady: function() {
        return typeof webgazer !== 'undefined' && webgazer.isReady();
    },

    /**
     * Inicializar WebGazer con configuración optimizada
     */
    initializeWebGazer: async function() {
        if (typeof webgazer === 'undefined') {
            console.error('WebGazer no está cargado');
            return false;
        }

        try {
            // Configuración inicial
            webgazer.params.showVideo = false;
            webgazer.params.showFaceOverlay = false;
            webgazer.params.showFaceFeedbackBox = false;
            
            // Iniciar WebGazer
            await webgazer.begin();
            
            console.log('WebGazer inicializado correctamente');
            return true;
        } catch (error) {
            console.error('Error inicializando WebGazer:', error);
            return false;
        }
    },

    /**
     * Mostrar/ocultar punto de predicción
     */
    togglePredictionDot: function(show) {
        const dot = document.getElementById('predictionDot');
        if (dot) {
            dot.style.display = show ? 'block' : 'none';
        }
    },

    /**
     * Actualizar posición del punto de predicción
     */
    updatePredictionDot: function(x, y) {
        const dot = document.getElementById('predictionDot');
        if (dot && x !== null && y !== null) {
            dot.style.left = x + 'px';
            dot.style.top = y + 'px';
        }
    }
};

// Hacer Utils disponible globalmente
window.Utils = Utils;
