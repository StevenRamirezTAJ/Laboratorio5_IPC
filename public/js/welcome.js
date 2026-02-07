/* ============================================
   PÁGINA DE BIENVENIDA
   ============================================ */

document.addEventListener('DOMContentLoaded', function() {
    const startBtn = document.getElementById('startBtn');

    if (startBtn) {
        startBtn.addEventListener('click', function() {
            // Limpiar datos previos
            Utils.removeData('calibrationData');
            Utils.removeData('gazeData');
            
            // Redirigir a calibración
            window.location.href = 'calibration.html';
        });
    }
});
