// =============================================
// Zeq - Asistente Virtual Inteligente Mejorado
// Versión: 4.0 con NLP Avanzado y Búsqueda Inteligente
// Incluye: Módulo de Certificados Automáticos
// Modificación: Input con soporte para múltiples líneas
// Modificación 2: Opciones de certificados reducidas a Guardar y Cancelar
// Modificación 3: Filtro mejorado de deudas por curso específico
// =============================================

class ZeqAssistant {
    constructor() {
        this.isOpen = false;
        this.isDragging = false;
        this.dragOffset = { x: 0, y: 0 };
        this.conversationHistory = [];
        this.systemData = this.initializeSystemData();
        this.lastDataHash = '';
        this.currentProcessing = null;
        this.certificadosContexto = null; // Contexto para certificados
        this.isEsperandoRespuestaCertificado = false; // Nueva bandera para controlar estado
        this.isEsperandoOpcionFinal = false; // Bandera para opciones finales
        this.setupGlobalEventListeners();
        this.initializeZeq();
        this.startRealTimeMonitoring();
    }

    // ============================
    // INICIALIZACIÓN DEL SISTEMA
    // ============================

    initializeSystemData() {
        return {
            cursos: [],
            estudiantes: [],
            instructores: [],
            pagos: [],
            inasistencias: [],
            calificaciones: [],
            usuarios: [],
            recordatorios: [],
            certificados: [],
            plantillasCertificados: [],
            backups: [],
            configuraciones: [],
            notificaciones: [],
            logsAuditoria: [],
            inasistenciasEstudiantes: [],
            materias: []
        };
    }

    initializeZeq() {
        // Verificar si ya existe el asistente
        if (document.getElementById('zeqAssistant')) {
            return;
        }

        this.createZeqHTML();
        this.setupEventListeners();
        this.loadPosition();
        this.loadConversationHistory();
        this.loadAllSystemData();
        
        // Verificar dependencias
        if (typeof CryptoJS === 'undefined') {
            console.warn('CryptoJS no está cargado. Algunas funciones pueden no trabajar correctamente.');
        }
        
        setTimeout(() => {
            this.showWelcomeMessage();
        }, 500);
    }

    // ============================
    // INTERFAZ DE USUARIO
    // ============================

    createZeqHTML() {
        const zeqHTML = `
            <div class="chatbot-container" id="zeqAssistant">
                <div class="chatbot-modal" id="chatbotModal">
                    <div class="chatbot-header">
                        <div class="header-title">
                            <span class="chatbot-status" id="chatbotStatus"></span>
                            <i class="fas fa-robot"></i>
                            <div class="title-text">
                                <span class="main-title">Zeq - Asistente Inteligente</span>
                                <span class="sub-title">Versión 4.0</span>
                            </div>
                        </div>
                        <div class="header-actions">
                            <button class="header-btn" id="minimizeChat" title="Minimizar">
                                <i class="fas fa-window-minimize"></i>
                            </button>
                            <button class="header-btn" id="refreshData" title="Actualizar datos">
                                <i class="fas fa-sync-alt"></i>
                            </button>
                            <button class="header-btn" id="clearChat" title="Limpiar chat">
                                <i class="fas fa-eraser"></i>
                            </button>
                            <button class="header-btn" id="exportChat" title="Exportar conversación">
                                <i class="fas fa-download"></i>
                            </button>
                            <button class="chatbot-close" id="closeChatbot" title="Cerrar">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>
                    
                    <div class="chatbot-messages" id="chatMessages"></div>
                    
                    <div class="typing-indicator" id="typingIndicator">
                        <div class="typing-dots">
                            <span></span>
                            <span></span>
                            <span></span>
                        </div>
                        <span id="typingText">Zeq está analizando tu pregunta...</span>
                    </div>
                    
                    <div class="quick-actions" id="quickActions">
                        <button class="quick-action" data-action="estudiantes">
                            <i class="fas fa-users"></i>
                            <span>Estudiantes</span>
                        </button>
                        <button class="quick-action" data-action="cursos">
                            <i class="fas fa-book"></i>
                            <span>Cursos</span>
                        </button>
                        <button class="quick-action" data-action="pagos">
                            <i class="fas fa-money-bill-wave"></i>
                            <span>Pagos</span>
                        </button>
                        <button class="quick-action" data-action="asistencias">
                            <i class="fas fa-calendar-check"></i>
                            <span>Asistencias</span>
                        </button>
                        <button class="quick-action" data-action="calificaciones">
                            <i class="fas fa-graduation-cap"></i>
                            <span>Calificaciones</span>
                        </button>
                        <button class="quick-action" data-action="certificados">
                            <i class="fas fa-certificate"></i>
                            <span>Certificados</span>
                        </button>
                    </div>
                    
                    <div class="suggestions" id="suggestions">
                        <div class="suggestion-title">💡 Sugerencias rápidas:</div>
                        <div class="suggestion-buttons">
                            <button class="suggestion-btn" data-query="estudiantes activos">Estudiantes activos</button>
                            <button class="suggestion-btn" data-query="pagos pendientes">Pagos pendientes</button>
                            <button class="suggestion-btn" data-query="curso programación">Curso programación</button>
                            <button class="suggestion-btn" data-query="certificados masivos">Certificados masivos</button>
                        </div>
                    </div>
                    
                    <div class="chatbot-input-container">
                        <div class="input-wrapper">
                            <div class="text-area-container">
                                <textarea class="chatbot-input" id="chatInput" 
                                       placeholder="Pregunta a Zeq sobre estudiantes, cursos, pagos, certificados..." 
                                       maxlength="1000"
                                       autocomplete="off"
                                       rows="1"></textarea>
                                <div class="textarea-controls">
                                    <span class="char-count" id="charCount">0/1000</span>
                                    <button class="new-line-btn" id="newLineBtn" title="Nueva línea (Shift+Enter)">
                                        <i class="fas fa-arrow-down"></i>
                                    </button>
                                </div>
                            </div>
                            <button class="chatbot-send" id="sendMessage" title="Enviar mensaje">
                                <i class="fas fa-paper-plane"></i>
                            </button>
                        </div>
                        <div class="input-hint" id="inputHint">
                            Presiona Enter para enviar • Shift+Enter para nueva línea
                        </div>
                    </div>
                </div>
                
                <button class="chatbot-button" id="chatbotButton" title="Abrir Zeq Assistant">
                    <i class="fas fa-robot"></i>
                    <span class="notification-dot" id="notificationDot"></span>
                    <span class="update-indicator" id="updateIndicator"></span>
                    <span class="notification-count" id="notificationCount"></span>
                </button>
            </div>
            
            <style>
                /* Estilos base */
                .chatbot-container {
                    position: fixed;
                    z-index: 999999;
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    bottom: 20px;
                    right: 20px;
                }
                
                .chatbot-button {
                    width: 60px;
                    height: 60px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    border: none;
                    color: white;
                    font-size: 24px;
                    cursor: pointer;
                    box-shadow: 0 4px 15px rgba(0,0,0,0.2);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    position: relative;
                    transition: all 0.3s ease;
                    outline: none;
                }
                
                .chatbot-button:hover {
                    transform: scale(1.1);
                    box-shadow: 0 6px 20px rgba(0,0,0,0.3);
                }
                
                .chatbot-button:active {
                    transform: scale(0.95);
                }
                
                .chatbot-button.dragging {
                    cursor: grabbing;
                }
                
                .notification-dot {
                    position: absolute;
                    top: 5px;
                    right: 5px;
                    width: 12px;
                    height: 12px;
                    background: #ff4757;
                    border-radius: 50%;
                    display: none;
                }
                
                .notification-count {
                    position: absolute;
                    top: -5px;
                    right: -5px;
                    background: #ff4757;
                    color: white;
                    font-size: 12px;
                    min-width: 18px;
                    height: 18px;
                    border-radius: 9px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    display: none;
                    padding: 0 5px;
                }
                
                .update-indicator {
                    position: absolute;
                    bottom: 5px;
                    right: 5px;
                    width: 8px;
                    height: 8px;
                    background: #2ed573;
                    border-radius: 50%;
                    display: none;
                    animation: pulse 2s infinite;
                }
                
                .chatbot-modal {
                    position: absolute;
                    bottom: 80px;
                    right: 0;
                    width: 450px;
                    height: 650px;
                    background: white;
                    border-radius: 15px;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.2);
                    display: none;
                    flex-direction: column;
                    overflow: hidden;
                    transition: transform 0.3s ease;
                }
                
                .chatbot-modal.active {
                    display: flex;
                    transform: translateY(0);
                }
                
                .chatbot-modal.minimized {
                    height: 60px;
                }
                
                .chatbot-modal.minimized .chatbot-messages,
                .chatbot-modal.minimized .quick-actions,
                .chatbot-modal.minimized .chatbot-input-container,
                .chatbot-modal.minimized .typing-indicator,
                .chatbot-modal.minimized .suggestions {
                    display: none !important;
                }
                
                .chatbot-header {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 15px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    cursor: move;
                    user-select: none;
                    flex-shrink: 0;
                }
                
                .header-title {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                
                .title-text {
                    display: flex;
                    flex-direction: column;
                }
                
                .main-title {
                    font-size: 14px;
                    font-weight: 600;
                }
                
                .sub-title {
                    font-size: 11px;
                    opacity: 0.8;
                }
                
                .chatbot-status {
                    width: 10px;
                    height: 10px;
                    background: #2ed573;
                    border-radius: 50%;
                    display: inline-block;
                    box-shadow: 0 0 0 rgba(46, 213, 115, 0.4);
                    animation: statusPulse 2s infinite;
                }
                
                @keyframes statusPulse {
                    0% {
                        box-shadow: 0 0 0 0 rgba(46, 213, 115, 0.4);
                    }
                    70% {
                        box-shadow: 0 0 0 10px rgba(46, 213, 115, 0);
                    }
                    100% {
                        box-shadow: 0 0 0 0 rgba(46, 213, 115, 0);
                    }
                }
                
                .header-actions {
                    display: flex;
                    gap: 8px;
                }
                
                .header-btn {
                    background: rgba(255,255,255,0.2);
                    border: none;
                    color: white;
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: background 0.2s;
                }
                
                .header-btn:hover {
                    background: rgba(255,255,255,0.3);
                }
                
                .chatbot-close {
                    background: none;
                    border: none;
                    color: white;
                    font-size: 18px;
                    cursor: pointer;
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: background 0.2s;
                }
                
                .chatbot-close:hover {
                    background: rgba(255,255,255,0.1);
                }
                
                .chatbot-messages {
                    flex: 1;
                    padding: 20px;
                    overflow-y: auto;
                    background: #f8f9fa;
                    scroll-behavior: smooth;
                }
                
                .message {
                    margin-bottom: 15px;
                    display: flex;
                    animation: messageAppear 0.3s ease;
                }
                
                @keyframes messageAppear {
                    from {
                        opacity: 0;
                        transform: translateY(10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                
                .message.user {
                    justify-content: flex-end;
                }
                
                .message.bot {
                    justify-content: flex-start;
                }
                
                .message-content {
                    max-width: 85%;
                    padding: 12px 15px;
                    border-radius: 18px;
                    position: relative;
                    word-wrap: break-word;
                    overflow-wrap: break-word;
                }
                
                .message.user .message-content {
                    background: #667eea;
                    color: white;
                    border-bottom-right-radius: 5px;
                }
                
                .message.bot .message-content {
                    background: white;
                    color: #333;
                    border: 1px solid #e0e0e0;
                    border-bottom-left-radius: 5px;
                }
                
                .message-time {
                    font-size: 11px;
                    color: #999;
                    text-align: right;
                    margin-top: 5px;
                    opacity: 0.8;
                }
                
                .typing-indicator {
                    padding: 15px 20px;
                    display: none;
                    align-items: center;
                    gap: 10px;
                    font-size: 14px;
                    color: #666;
                    background: #f8f9fa;
                    border-top: 1px solid #e0e0e0;
                }
                
                .typing-indicator.active {
                    display: flex;
                }
                
                .typing-dots {
                    display: flex;
                    gap: 4px;
                }
                
                .typing-dots span {
                    width: 8px;
                    height: 8px;
                    background: #667eea;
                    border-radius: 50%;
                    animation: typing 1.4s infinite;
                }
                
                .typing-dots span:nth-child(2) { animation-delay: 0.2s; }
                .typing-dots span:nth-child(3) { animation-delay: 0.4s; }
                
                @keyframes typing {
                    0%, 60%, 100% { transform: translateY(0); }
                    30% { transform: translateY(-5px); }
                }
                
                .quick-actions {
                    display: flex;
                    padding: 10px;
                    background: #f8f9fa;
                    border-top: 1px solid #e0e0e0;
                    gap: 5px;
                    flex-shrink: 0;
                }
                
                .quick-action {
                    flex: 1;
                    padding: 8px 5px;
                    border: none;
                    background: white;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 11px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 5px;
                    transition: all 0.2s;
                    color: #333;
                }
                
                .quick-action:hover {
                    background: #667eea;
                    color: white;
                    transform: translateY(-2px);
                    box-shadow: 0 4px 8px rgba(102, 126, 234, 0.3);
                }
                
                .quick-action i {
                    font-size: 16px;
                }
                
                .suggestions {
                    padding: 10px 15px;
                    background: #f8f9fa;
                    border-top: 1px solid #e0e0e0;
                    display: none;
                }
                
                .suggestions.active {
                    display: block;
                }
                
                .suggestion-title {
                    font-size: 12px;
                    color: #666;
                    margin-bottom: 8px;
                    font-weight: 600;
                }
                
                .suggestion-buttons {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 8px;
                }
                
                .suggestion-btn {
                    padding: 6px 12px;
                    background: white;
                    border: 1px solid #ddd;
                    border-radius: 16px;
                    font-size: 12px;
                    cursor: pointer;
                    transition: all 0.2s;
                    color: #444;
                }
                
                .suggestion-btn:hover {
                    background: #667eea;
                    color: white;
                    border-color: #667eea;
                }
                
                /* MODIFICACIÓN: ÁREA DE TEXTO MEJORADA */
                .chatbot-input-container {
                    padding: 15px;
                    border-top: 1px solid #e0e0e0;
                    background: white;
                    flex-shrink: 0;
                }
                
                .input-wrapper {
                    display: flex;
                    gap: 10px;
                    margin-bottom: 5px;
                }
                
                .text-area-container {
                    flex: 1;
                    position: relative;
                    display: flex;
                    flex-direction: column;
                }
                
                .chatbot-input {
                    flex: 1;
                    padding: 12px 40px 12px 15px;
                    border: 2px solid #e0e0e0;
                    border-radius: 20px;
                    outline: none;
                    font-size: 14px;
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    transition: all 0.3s;
                    resize: none;
                    min-height: 44px;
                    max-height: 200px;
                    overflow-y: auto;
                    line-height: 1.4;
                }
                
                .chatbot-input:focus {
                    border-color: #667eea;
                    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
                }
                
                .chatbot-input:disabled {
                    background: #f5f5f5;
                    cursor: not-allowed;
                }
                
                .textarea-controls {
                    position: absolute;
                    right: 10px;
                    bottom: 10px;
                    display: flex;
                    align-items: center;
                    gap: 5px;
                    background: white;
                    padding: 2px 5px;
                    border-radius: 10px;
                }
                
                .char-count {
                    font-size: 11px;
                    color: #999;
                    min-width: 50px;
                    text-align: center;
                }
                
                .new-line-btn {
                    background: #f0f0f0;
                    border: none;
                    color: #666;
                    width: 24px;
                    height: 24px;
                    border-radius: 50%;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 12px;
                    transition: all 0.2s;
                }
                
                .new-line-btn:hover {
                    background: #667eea;
                    color: white;
                    transform: scale(1.1);
                }
                
                .chatbot-send {
                    width: 45px;
                    height: 45px;
                    border-radius: 50%;
                    background: #667eea;
                    border: none;
                    color: white;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all 0.2s;
                    align-self: flex-end;
                }
                
                .chatbot-send:hover {
                    background: #5a6fd8;
                    transform: scale(1.05);
                }
                
                .chatbot-send:disabled {
                    background: #ccc;
                    cursor: not-allowed;
                    transform: none;
                }
                
                .input-hint {
                    font-size: 11px;
                    color: #999;
                    text-align: center;
                    opacity: 0.7;
                    margin-top: 5px;
                }
                
                /* Estilos para certificados */
                .certificado-proceso-activo {
                    border-left: 4px solid #667eea;
                    background: #f8f9fa;
                    padding: 15px;
                    margin: 10px 0;
                    border-radius: 8px;
                }
                
                .certificado-progreso {
                    display: flex;
                    align-items: center;
                    margin: 10px 0;
                }
                
                .certificado-progreso-bar {
                    flex: 1;
                    height: 10px;
                    background: #e0e0e0;
                    border-radius: 5px;
                    overflow: hidden;
                    margin: 0 10px;
                }
                
                .certificado-progreso-fill {
                    height: 100%;
                    background: #667eea;
                    transition: width 0.3s ease;
                }
                
                .certificado-preview-item {
                    border: 1px solid #e0e0e0;
                    border-radius: 8px;
                    padding: 15px;
                    margin: 10px 0;
                    background: white;
                }
                
                .certificado-campo-form {
                    margin-bottom: 15px;
                }
                
                .certificado-campo-label {
                    display: block;
                    font-weight: 600;
                    margin-bottom: 5px;
                    color: #333;
                }
                
                .certificado-campo-ejemplo {
                    font-size: 12px;
                    color: #666;
                    font-style: italic;
                    margin-top: 3px;
                }
                
                .message-data {
                    margin-top: 10px;
                    border-top: 1px solid #eee;
                    padding-top: 10px;
                }
                
                .data-card {
                    background: white;
                    border: 1px solid #e0e0e0;
                    border-radius: 10px;
                    padding: 15px;
                    margin-top: 10px;
                    box-shadow: 0 2px 5px rgba(0,0,0,0.05);
                }
                
                .data-card h4 {
                    margin: 0 0 10px 0;
                    color: #667eea;
                    font-size: 14px;
                }
                
                .data-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
                    gap: 10px;
                    font-size: 13px;
                }
                
                .data-grid-item {
                    padding: 8px;
                    background: #f8f9fa;
                    border-radius: 6px;
                }
                
                .data-grid-label {
                    font-weight: 600;
                    color: #555;
                    margin-bottom: 4px;
                }
                
                .data-grid-value {
                    color: #333;
                    font-weight: 500;
                }
                
                .status.active {
                    color: #2ed573;
                    font-weight: bold;
                }
                
                .status.inactive {
                    color: #ff4757;
                    font-weight: bold;
                }
                
                .stats-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 10px;
                    text-align: center;
                }
                
                .stat-item {
                    background: #f8f9fa;
                    padding: 10px;
                    border-radius: 8px;
                    transition: transform 0.2s;
                }
                
                .stat-item:hover {
                    transform: translateY(-2px);
                }
                
                .stat-value {
                    font-size: 18px;
                    font-weight: bold;
                    color: #667eea;
                }
                
                .stat-label {
                    font-size: 11px;
                    color: #666;
                    margin-top: 5px;
                }
                
                .pulse {
                    animation: pulse 1s infinite;
                }
                
                @keyframes pulse {
                    0% { transform: scale(1); }
                    50% { transform: scale(1.1); }
                    100% { transform: scale(1); }
                }
                
                .highlight {
                    background: #fffacd;
                    padding: 2px 4px;
                    border-radius: 3px;
                }
                
                .student-list {
                    max-height: 200px;
                    overflow-y: auto;
                    margin: 10px 0;
                    padding: 10px;
                    background: #f8f9fa;
                    border-radius: 8px;
                    border: 1px solid #e0e0e0;
                }
                
                .student-item {
                    padding: 8px;
                    border-bottom: 1px solid #eee;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                
                .student-item:last-child {
                    border-bottom: none;
                }
                
                .student-info {
                    flex: 1;
                }
                
                .student-name {
                    font-weight: 600;
                    color: #333;
                }
                
                .student-details {
                    font-size: 12px;
                    color: #666;
                }
                
                .student-status {
                    font-size: 11px;
                    padding: 2px 8px;
                    border-radius: 10px;
                    font-weight: 600;
                }
                
                .student-status.active {
                    background: #d4edda;
                    color: #155724;
                }
                
                .student-status.inactive {
                    background: #f8d7da;
                    color: #721c24;
                }
                
                .error-message {
                    background: #f8d7da;
                    color: #721c24;
                    padding: 10px;
                    border-radius: 6px;
                    border-left: 4px solid #f5c6cb;
                    margin: 10px 0;
                }
                
                .success-message {
                    background: #d4edda;
                    color: #155724;
                    padding: 10px;
                    border-radius: 6px;
                    border-left: 4px solid #c3e6cb;
                    margin: 10px 0;
                }
                
                .warning-message {
                    background: #fff3cd;
                    color: #856404;
                    padding: 10px;
                    border-radius: 6px;
                    border-left: 4px solid #ffeaa7;
                    margin: 10px 0;
                }
                
                .search-results {
                    margin-top: 15px;
                }
                
                .results-count {
                    font-size: 12px;
                    color: #666;
                    margin-bottom: 10px;
                }
                
                .no-results {
                    text-align: center;
                    padding: 20px;
                    color: #999;
                    font-style: italic;
                }
                
                .loading-spinner {
                    display: inline-block;
                    width: 20px;
                    height: 20px;
                    border: 2px solid #f3f3f3;
                    border-top: 2px solid #667eea;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                    vertical-align: middle;
                    margin-right: 10px;
                }
                
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
                
                /* Estilos para vista previa de certificados */
                .certificado-preview-container {
                    border: 2px solid #667eea;
                    border-radius: 15px;
                    padding: 20px;
                    margin: 15px 0;
                    background: white;
                    position: relative;
                    box-shadow: 0 5px 15px rgba(0,0,0,0.1);
                }
                
                .certificado-header {
                    text-align: center;
                    margin-bottom: 20px;
                    padding-bottom: 15px;
                    border-bottom: 2px solid #667eea;
                }
                
                .certificado-title {
                    font-size: 28px;
                    font-weight: bold;
                    color: #2c3e50;
                    margin-bottom: 10px;
                }
                
                .certificado-subtitle {
                    font-size: 18px;
                    color: #7f8c8d;
                }
                
                .certificado-body {
                    padding: 20px;
                    background: #f9f9f9;
                    border-radius: 10px;
                    margin-bottom: 20px;
                }
                
                .certificado-contenido {
                    font-size: 16px;
                    line-height: 1.8;
                    color: #34495e;
                }
                
                .certificado-datos {
                    margin: 15px 0;
                    padding: 15px;
                    background: #ecf0f1;
                    border-radius: 8px;
                }
                
                .certificado-dato {
                    margin-bottom: 10px;
                    display: flex;
                }
                
                .dato-label {
                    font-weight: bold;
                    width: 150px;
                    color: #2c3e50;
                }
                
                .dato-valor {
                    flex: 1;
                    color: #34495e;
                }
                
                .certificado-footer {
                    text-align: center;
                    margin-top: 30px;
                    padding-top: 15px;
                    border-top: 1px solid #ddd;
                    color: #7f8c8d;
                    font-size: 14px;
                }
                
                .certificado-actions {
                    display: flex;
                    gap: 10px;
                    margin-top: 20px;
                    justify-content: center;
                }
                
                .certificado-action-btn {
                    padding: 8px 15px;
                    background: #667eea;
                    color: white;
                    border: none;
                    border-radius: 5px;
                    cursor: pointer;
                    font-size: 14px;
                    transition: background 0.3s;
                }
                
                .certificado-action-btn:hover {
                    background: #5a6fd8;
                }
                
                /* Scrollbar personalizada */
                .chatbot-messages::-webkit-scrollbar {
                    width: 6px;
                }
                
                .chatbot-messages::-webkit-scrollbar-track {
                    background: #f1f1f1;
                    border-radius: 3px;
                }
                
                .chatbot-messages::-webkit-scrollbar-thumb {
                    background: #c1c1c1;
                    border-radius: 3px;
                }
                
                .chatbot-messages::-webkit-scrollbar-thumb:hover {
                    background: #a8a8a8;
                }
                
                /* Scrollbar para textarea */
                .chatbot-input::-webkit-scrollbar {
                    width: 4px;
                }
                
                .chatbot-input::-webkit-scrollbar-track {
                    background: transparent;
                }
                
                .chatbot-input::-webkit-scrollbar-thumb {
                    background: #c1c1c1;
                    border-radius: 2px;
                }
                
                .chatbot-input::-webkit-scrollbar-thumb:hover {
                    background: #a8a8a8;
                }
                
                /* Responsive */
                @media (max-width: 768px) {
                    .chatbot-modal {
                        width: calc(100vw - 40px);
                        right: 20px;
                        bottom: 80px;
                    }
                    
                    .quick-actions {
                        overflow-x: auto;
                        padding: 10px 5px;
                    }
                    
                    .quick-action {
                        min-width: 60px;
                    }
                    
                    .suggestion-buttons {
                        overflow-x: auto;
                        flex-wrap: nowrap;
                        padding-bottom: 5px;
                    }
                    
                    .textarea-controls {
                        right: 5px;
                        bottom: 5px;
                    }
                    
                    .certificado-preview-container {
                        padding: 15px;
                    }
                    
                    .certificado-title {
                        font-size: 22px;
                    }
                    
                    .certificado-subtitle {
                        font-size: 16px;
                    }
                }
            </style>
        `;

        document.body.insertAdjacentHTML('beforeend', zeqHTML);
        
        this.elements = {
            chatbotContainer: document.getElementById('zeqAssistant'),
            chatbotModal: document.getElementById('chatbotModal'),
            chatbotButton: document.getElementById('chatbotButton'),
            closeButton: document.getElementById('closeChatbot'),
            minimizeButton: document.getElementById('minimizeChat'),
            chatMessages: document.getElementById('chatMessages'),
            chatInput: document.getElementById('chatInput'),
            sendButton: document.getElementById('sendMessage'),
            newLineBtn: document.getElementById('newLineBtn'),
            charCount: document.getElementById('charCount'),
            typingIndicator: document.getElementById('typingIndicator'),
            typingText: document.getElementById('typingText'),
            quickActions: document.getElementById('quickActions'),
            suggestions: document.getElementById('suggestions'),
            clearChat: document.getElementById('clearChat'),
            exportChat: document.getElementById('exportChat'),
            refreshData: document.getElementById('refreshData'),
            notificationDot: document.getElementById('notificationDot'),
            notificationCount: document.getElementById('notificationCount'),
            updateIndicator: document.getElementById('updateIndicator'),
            chatbotStatus: document.getElementById('chatbotStatus'),
            inputHint: document.getElementById('inputHint')
        };
    }

    setupEventListeners() {
        const { 
            chatbotButton, closeButton, minimizeButton, sendButton, chatInput, 
            quickActions, clearChat, exportChat, refreshData, suggestions,
            newLineBtn
        } = this.elements;

        chatbotButton.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleChatbot();
        });
        
        chatbotButton.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            this.forceOpenChatbot();
        });
        
        closeButton.addEventListener('click', (e) => {
            e.stopPropagation();
            this.closeChatbot();
        });
        
        minimizeButton.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleMinimize();
        });
        
        sendButton.addEventListener('click', (e) => {
            e.stopPropagation();
            this.sendMessage();
        });
        
        // MODIFICACIÓN: Manejo de teclas para textarea - MEJORADO
        chatInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                // Si estamos esperando respuesta de certificado O estamos en modo normal, Enter envía
                e.stopPropagation();
                e.preventDefault();
                this.sendMessage();
            } else if (e.key === 'Enter' && e.shiftKey) {
                // Shift+Enter: siempre inserta nueva línea
                // Solo prevenimos el comportamiento por defecto si estamos en un formulario
                if (chatInput.closest('form')) {
                    e.stopPropagation();
                }
            }
        });
        
        // Autoajustar altura del textarea
        chatInput.addEventListener('input', (e) => {
            this.autoResizeTextarea();
            this.updateCharCount();
            this.handleInputChange(e.target.value);
        });
        
        chatInput.addEventListener('focus', () => {
            this.showSuggestions();
        });
        
        chatInput.addEventListener('blur', () => {
            setTimeout(() => this.hideSuggestions(), 200);
        });
        
        // Botón para nueva línea
        newLineBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.insertNewLine();
        });
        
        quickActions.addEventListener('click', (e) => {
            e.stopPropagation();
            if (e.target.closest('.quick-action')) {
                const action = e.target.closest('.quick-action').getAttribute('data-action');
                this.handleQuickAction(action);
            }
        });

        suggestions.addEventListener('click', (e) => {
            if (e.target.classList.contains('suggestion-btn')) {
                e.stopPropagation();
                const query = e.target.getAttribute('data-query');
                this.handleSuggestionClick(query);
            }
        });

        clearChat.addEventListener('click', (e) => {
            e.stopPropagation();
            this.clearConversation();
        });

        exportChat.addEventListener('click', (e) => {
            e.stopPropagation();
            this.exportConversation();
        });

        refreshData.addEventListener('click', async (e) => {
            e.stopPropagation();
            await this.loadAllSystemData(true);
            this.showToast('Datos actualizados correctamente', 'success');
        });
        
        this.setupDragAndDrop();
        
        document.addEventListener('click', (e) => {
            if (this.isOpen && !this.elements.chatbotContainer.contains(e.target)) {
                this.closeChatbot();
            }
        });

        this.elements.chatbotModal.addEventListener('click', (e) => {
            e.stopPropagation();
        });

        window.addEventListener('resize', () => {
            this.handleResize();
        });

        // Prevent form submission if inside a form
        chatInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && chatInput.closest('form')) {
                e.stopPropagation();
            }
        });
    }

    // MODIFICACIÓN: Métodos para manejar textarea
    autoResizeTextarea() {
        const textarea = this.elements.chatInput;
        textarea.style.height = 'auto';
        const newHeight = Math.min(textarea.scrollHeight, 200);
        textarea.style.height = newHeight + 'px';
    }

    updateCharCount() {
        const textarea = this.elements.chatInput;
        const charCount = this.elements.charCount;
        const currentLength = textarea.value.length;
        const maxLength = textarea.getAttribute('maxlength') || 1000;
        
        charCount.textContent = `${currentLength}/${maxLength}`;
        
        // Cambiar color si se acerca al límite
        if (currentLength > maxLength * 0.9) {
            charCount.style.color = '#ff4757';
        } else if (currentLength > maxLength * 0.75) {
            charCount.style.color = '#ffa502';
        } else {
            charCount.style.color = '#999';
        }
    }

    insertNewLine() {
        const textarea = this.elements.chatInput;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        
        // Insertar nueva línea
        textarea.value = textarea.value.substring(0, start) + '\n' + textarea.value.substring(end);
        
        // Mover cursor después de la nueva línea
        textarea.selectionStart = textarea.selectionEnd = start + 1;
        
        // Actualizar UI
        this.autoResizeTextarea();
        this.updateCharCount();
        
        // Enfocar el textarea
        textarea.focus();
    }

    setupGlobalEventListeners() {
        const originalSetItem = localStorage.setItem.bind(localStorage);
        const originalRemoveItem = localStorage.removeItem.bind(localStorage);
        
        localStorage.setItem = (key, value) => {
            originalSetItem(key, value);
            
            if (key.includes('inventory_')) {
                setTimeout(() => {
                    this.handleSystemChange(key);
                }, 100);
            }
        };
        
        localStorage.removeItem = (key) => {
            originalRemoveItem(key);
            
            if (key.includes('inventory_')) {
                setTimeout(() => {
                    this.handleSystemChange(key);
                }, 100);
            }
        };
        
        // Listen for storage events from other tabs
        window.addEventListener('storage', (e) => {
            if (e.key && e.key.includes('inventory_')) {
                setTimeout(() => {
                    this.handleSystemChange(e.key);
                }, 100);
            }
        });
    }

    // ============================
    // MONITOREO EN TIEMPO REAL
    // ============================

    handleSystemChange(key) {
        const moduleMap = {
            'inventory_cursos': 'cursos',
            'inventory_estudiantes': 'estudiantes',
            'inventory_instructores': 'instructores',
            'inventory_pagos': 'pagos',
            'inventory_inasistencias': 'inasistencias',
            'inventory_calificaciones': 'calificaciones',
            'inventory_usuarios': 'usuarios',
            'inventory_recordatorios': 'recordatorios',
            'inventory_certificados': 'certificados',
            'inventory_plantillas_certificados': 'plantillasCertificados',
            'inventory_plantillas': 'plantillasCertificados', // Alias para compatibilidad
            'inventory_backups': 'backups',
            'inventory_configuraciones': 'configuraciones',
            'inventory_notificaciones': 'notificaciones',
            'inventory_logs': 'logsAuditoria',
            'inventory_inasistencias_estudiantes': 'inasistenciasEstudiantes',
            'inventory_materias': 'materias'
        };

        const module = moduleMap[key];
        if (module) {
            this.loadModuleData(module);
            
            if (!this.isOpen) {
                this.showNotification(`Nuevos datos en: ${this.getModuleDisplayName(module)}`);
            }
            
            this.elements.updateIndicator.style.display = 'block';
            
            setTimeout(() => {
                this.elements.updateIndicator.style.display = 'none';
            }, 5000);
        }
    }

    getModuleDisplayName(module) {
        const names = {
            'cursos': 'Cursos',
            'estudiantes': 'Estudiantes',
            'instructores': 'Instructores',
            'pagos': 'Pagos',
            'calificaciones': 'Calificaciones',
            'inasistenciasEstudiantes': 'Asistencias',
            'certificados': 'Certificados',
            'plantillasCertificados': 'Plantillas de Certificados'
        };
        return names[module] || module;
    }

    loadModuleData(moduleName) {
        try {
            // Mapear nombres para compatibilidad
            let storageKey = `inventory_${moduleName}`;
            if (moduleName === 'plantillasCertificados') {
                // Intentar primero con el nombre nuevo, luego con el viejo
                if (!localStorage.getItem(storageKey)) {
                    storageKey = 'inventory_plantillas'; // Nombre viejo para compatibilidad
                }
            }
            
            const encrypted = localStorage.getItem(storageKey);
            if (encrypted) {
                let decrypted;
                if (typeof CryptoJS !== 'undefined') {
                    decrypted = this.decryptData(encrypted);
                } else {
                    // Fallback si CryptoJS no está disponible
                    decrypted = encrypted;
                    console.warn('CryptoJS no disponible, usando datos sin descifrar');
                }
                
                try {
                    const parsed = JSON.parse(decrypted);
                    this.systemData[moduleName] = Array.isArray(parsed) ? parsed : [];
                } catch (parseError) {
                    console.error(`Error parseando datos de ${moduleName}:`, parseError);
                    this.systemData[moduleName] = [];
                }
            } else {
                this.systemData[moduleName] = [];
            }
            this.updateDataHash();
        } catch (error) {
            console.error(`Error cargando ${moduleName}:`, error);
            this.systemData[moduleName] = [];
        }
    }

    async loadAllSystemData(forceRefresh = false) {
        const loadingMessage = this.isOpen ? 
            this.addMessage('🔄 Actualizando datos del sistema...', 'bot') : null;
        
        const modules = Object.keys(this.systemData);
        let loadedCount = 0;
        
        for (const module of modules) {
            try {
                this.loadModuleData(module);
                loadedCount++;
                
                // Actualizar progreso si hay mensaje de carga
                if (loadingMessage && this.isOpen) {
                    const progress = Math.round((loadedCount / modules.length) * 100);
                    this.updateLoadingMessage(loadingMessage, 
                        `🔄 Actualizando datos (${progress}%)...`);
                }
                
                // Pequeña pausa para no sobrecargar
                await new Promise(resolve => setTimeout(resolve, 50));
            } catch (error) {
                console.error(`Error cargando ${module}:`, error);
            }
        }
        
        if (forceRefresh && this.isOpen) {
            this.showToast(`Datos actualizados: ${loadedCount}/${modules.length} módulos`, 'success');
        }
        
        return loadedCount;
    }

    updateDataHash() {
        try {
            const dataString = JSON.stringify(this.systemData);
            this.lastDataHash = this.hashString(dataString);
        } catch (error) {
            console.error('Error actualizando hash de datos:', error);
        }
    }

    hashString(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString(16);
    }

    checkForUpdates() {
        try {
            const currentHash = this.hashString(JSON.stringify(this.systemData));
            if (currentHash !== this.lastDataHash) {
                this.loadAllSystemData();
                this.lastDataHash = currentHash;
            }
        } catch (error) {
            console.error('Error verificando actualizaciones:', error);
        }
    }

    startRealTimeMonitoring() {
        // Monitorear cada 15 segundos
        setInterval(() => {
            this.checkForUpdates();
        }, 15000);
        
        // También monitorear cuando la ventana recupera el foco
        window.addEventListener('focus', () => {
            this.checkForUpdates();
        });
    }

    // ============================
    // NLP AVANZADO Y BÚSQUEDA INTELIGENTE
    // ============================

    analyzeIntentWithNLP(userMessage) {
        const message = userMessage.toLowerCase().trim();
        const intents = this.getIntentsConfig();
        
        let bestIntent = { 
            type: 'unknown', 
            confidence: 0, 
            entities: {},
            rawMessage: message
        };
        
        // Primero, verificar si es un comando directo
        const directCommand = this.checkDirectCommands(message);
        if (directCommand) {
            return directCommand;
        }
        
        // Buscar la intención con mayor confidencia
        intents.forEach(intent => {
            const confidence = this.calculateIntentConfidence(message, intent);
            
            if (confidence > bestIntent.confidence) {
                bestIntent = {
                    type: intent.type,
                    confidence: confidence,
                    entities: this.extractEntities(message, intent.entities),
                    rawMessage: message
                };
            }
        });
        
        // Si la confidencia es muy baja, tratar como consulta general
        if (bestIntent.confidence < 0.3) {
            bestIntent.type = 'general_query';
            bestIntent.confidence = 1.0;
        }
        
        return bestIntent;
    }

    checkDirectCommands(message) {
        const commands = {
            'help': { type: 'help', confidence: 1.0, entities: {} },
            'ayuda': { type: 'help', confidence: 1.0, entities: {} },
            'comandos': { type: 'help', confidence: 1.0, entities: {} },
            'estadísticas': { type: 'estadisticas_generales', confidence: 1.0, entities: {} },
            'estadisticas': { type: 'estadisticas_generales', confidence: 1.0, entities: {} },
            'resumen': { type: 'estadisticas_generales', confidence: 1.0, entities: {} },
            'limpiar': { type: 'clear_chat', confidence: 1.0, entities: {} },
            'borrar': { type: 'clear_chat', confidence: 1.0, entities: {} },
            'actualizar': { type: 'refresh_data', confidence: 1.0, entities: {} },
            'refrescar': { type: 'refresh_data', confidence: 1.0, entities: {} },
            'certificados': { type: 'certificados_automaticos', confidence: 1.0, entities: {} }
        };
        
        const normalizedMessage = message.toLowerCase().trim();
        for (const [command, intent] of Object.entries(commands)) {
            if (normalizedMessage === command || normalizedMessage.includes(`/${command}`)) {
                return { ...intent, rawMessage: normalizedMessage };
            }
        }
        
        return null;
    }

    getIntentsConfig() {
        const baseIntents = [
            {
                type: 'estudiante_perfil_completo',
                keywords: ['perfil completo', 'información completa', 'todos los datos', 'ficha completa', 'historial completo'],
                patterns: [
                    /perfil\s+(?:de|del|d[eo]l?)?\s*([a-záéíóúñ\s]{5,})/i,
                    /ficha\s+(?:de|del|d[eo]l?)?\s*([a-záéíóúñ\s]{5,})/i,
                    /información\s+completa\s+(?:de|del|d[eo]l?)?\s*([a-záéíóúñ\s]{5,})/i
                ],
                entities: ['nombre_completo'],
                priority: 1
            },
            {
                type: 'estudiante_busqueda',
                keywords: ['estudiante', 'alumno', 'buscar estudiante', 'encontrar estudiante', 'consultar estudiante'],
                patterns: [
                    /(?:estudiante|alumno)\s+(?:llamad[oa]?\s+)?([a-záéíóúñ\s]{3,})/i,
                    /buscar\s+(?:estudiante|alumno)\s+([a-záéíóúñ\s]{3,})/i,
                    /(?:dime|muestra|muéstrame)\s+(?:la\s+)?información\s+(?:de|del|d[eo]l?)?\s*([a-záéíóúñ\s]{3,})/i
                ],
                entities: ['nombre_completo'],
                priority: 2
            },
            {
                type: 'estudiante_busqueda_multiple',
                keywords: ['estudiantes', 'alumnos', 'todos los estudiantes', 'lista de estudiantes'],
                patterns: [
                    /estudiantes\s+(?:de|del|d[eo]l?)?\s*(?:curso\s+)?([a-záéíóúñ0-9\s]+)?/i,
                    /alumnos\s+(?:de|del|d[eo]l?)?\s*(?:curso\s+)?([a-záéíóúñ0-9\s]+)?/i,
                    /lista\s+(?:de|del)?\s+estudiantes/i
                ],
                entities: ['curso', 'estado'],
                priority: 2
            },
            {
                type: 'curso_estudiantes',
                keywords: ['estudiantes del curso', 'alumnos del curso', 'quienes están en el curso', 'curso'],
                patterns: [
                    /curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /estudiantes\s+(?:de|del)?\s+curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /(?:cuáles|quiénes)\s+son\s+los\s+estudiantes\s+(?:de|del)?\s+([a-záéíóúñ0-9\s]+)/i
                ],
                entities: ['curso'],
                priority: 2
            },
            {
                type: 'pagos_estudiante',
                keywords: ['pagos de', 'cuotas de', 'historial de pagos', 'pagos realizados'],
                patterns: [
                    /pagos\s+(?:de|del|d[eo]l?)?\s*([a-záéíóúñ\s]{5,})/i,
                    /historial\s+(?:de\s+)?pagos\s+(?:de|del|d[eo]l?)?\s*([a-záéíóúñ\s]{5,})/i,
                    /(?:cuotas|mensualidades)\s+(?:de|del|d[eo]l?)?\s*([a-záéíóúñ\s]{5,})/i
                ],
                entities: ['nombre_completo'],
                priority: 2
            },
            {
                type: 'pagos_pendientes',
                keywords: ['pagos pendientes', 'deudas', 'quien debe', 'quien no ha pagado', 'pendientes de pago', 'deudas por', 'deuda curso', 'deudas del curso'],
                patterns: [
                    /pagos?\s+pendientes/i,
                    /(?:quién|quiénes)\s+(?:debe|deben|no\s+ha\s+pagado)/i,
                    /deudas?\s+(?:pendientes|por\s+pagar)?/i,
                    /deudas?\s+(?:de|del|por)?\s*curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /pagos?\s+pendientes\s+(?:de|del|por)?\s*curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /(?:quién|quiénes)\s+debe\s+(?:del|de)?\s*curso\s+([a-záéíóúñ0-9\s]+)/i
                ],
                entities: ['curso'],
                priority: 2
            },
            {
                type: 'deudas_por_curso',
                keywords: ['deudas por curso', 'estudiantes con deuda curso', 'deuda del curso', 'quien debe del curso', 'pagos atrasados curso'],
                patterns: [
                    /deudas?\s+(?:de|del|por)?\s*curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /estudiantes\s+con\s+deuda\s+(?:de|del|en)?\s*curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /(?:quién|quiénes)\s+debe\s+(?:en|del)?\s*curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /pagos?\s+atrasados?\s+(?:de|del|en)?\s*curso\s+([a-záéíóúñ0-9\s]+)/i
                ],
                entities: ['curso'],
                priority: 2
            },
            {
                type: 'asistencias_estudiante',
                keywords: ['asistencias de', 'inasistencias de', 'faltas de', 'asistencia'],
                patterns: [
                    /asistencias?\s+(?:de|del|d[eo]l?)?\s*([a-záéíóúñ\s]{5,})/i,
                    /inasistencias?\s+(?:de|del|d[eo]l?)?\s*([a-záéíóúñ\s]{5,})/i,
                    /faltas?\s+(?:de|del|d[eo]l?)?\s*([a-záéíóúñ\s]{5,})/i
                ],
                entities: ['nombre_completo'],
                priority: 2
            },
            {
                type: 'calificaciones_estudiante',
                keywords: ['calificaciones de', 'notas de', 'promedio de', 'calificaciones'],
                patterns: [
                    /calificaciones?\s+(?:de|del|d[eo]l?)?\s*([a-záéíóúñ\s]{5,})/i,
                    /notas?\s+(?:de|del|d[eo]l?)?\s*([a-záéíóúñ\s]{5,})/i,
                    /promedio\s+(?:de|del|d[eo]l?)?\s*([a-záéíóúñ\s]{5,})/i
                ],
                entities: ['nombre_completo'],
                priority: 2
            },
            {
                type: 'estadisticas_generales',
                keywords: ['estadísticas', 'resumen', 'total de', 'cuántos hay', 'estadisticas generales'],
                patterns: [
                    /estadísticas?\s+(?:generales|del\s+sistema)?/i,
                    /resumen\s+(?:general|del\s+sistema)?/i,
                    /(?:cuántos|cuántas)\s+(?:hay|tengo|tenemos)/i
                ],
                entities: [],
                priority: 1
            },
            {
                type: 'curso_info',
                keywords: ['información del curso', 'detalles del curso', 'curso específico'],
                patterns: [
                    /información\s+(?:de|del)?\s+curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /detalles\s+(?:de|del)?\s+curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /curso\s+([a-záéíóúñ0-9\s]+)\s+información/i
                ],
                entities: ['curso'],
                priority: 2
            }
        ];

        // Agregar intención para certificados automáticos
        const certificadosIntent = {
            type: 'certificados_automaticos',
            keywords: [
                'certificado', 'certificados', 'generar certificado', 'rellenar certificado', 
                'certificados automáticos', 'certificados masivos', 'hazme certificados',
                'crear certificados', 'certificado masivo', 'lote de certificados',
                'plantilla', 'plantillas', 'certificados con plantilla'
            ],
            patterns: [
                /(\d+)\s*certificados?\s+(?:con|de|para)?\s*(?:la\s+)?plantilla\s+([a-záéíóúñ0-9\s]+)/i,
                /generar\s+(\d+)\s*certificados?/i,
                /hazme\s+(\d+)\s*certificados?/i,
                /certificados?\s+masivos?\s+(?:con|de)?\s*([a-záéíóúñ0-9\s]+)?/i,
                /crear\s+certificados?\s+(?:en\s+lote|masivos?)?/i,
                /rellenar\s+certificados?\s+(?:de|con)?\s*([a-záéíóúñ0-9\s]+)/i
            ],
            entities: ['cantidad', 'plantilla'],
            priority: 1
        };

        return [...baseIntents, certificadosIntent].sort((a, b) => b.priority - a.priority);
    }

    calculateIntentConfidence(message, intent) {
        let confidence = 0;
        
        // Verificar palabras clave
        intent.keywords.forEach(keyword => {
            if (message.includes(keyword)) {
                confidence += 0.4;
            }
        });
        
        // Verificar patrones regex
        intent.patterns.forEach(pattern => {
            if (pattern.test(message)) {
                confidence += 0.5;
            }
        });
        
        // Penalizar si es muy corto y no coincide exactamente
        if (message.split(' ').length < 2 && confidence < 0.5) {
            confidence *= 0.5;
        }
        
        return Math.min(confidence, 1);
    }

    extractEntities(message, entityTypes) {
        const entities = {};
        
        entityTypes.forEach(entityType => {
            switch(entityType) {
                case 'nombre':
                case 'nombre_completo':
                    // Buscar nombres después de palabras clave
                    const nombreMatches = [
                        ...message.matchAll(/(?:de|del|la|el|estudiante|alumno|llamado|llamada)\s+([a-záéíóúñ\s]{3,})/gi),
                        ...message.matchAll(/información\s+(?:de|del|d[eo]l?)?\s*([a-záéíóúñ\s]{3,})/gi)
                    ];
                    
                    if (nombreMatches.length > 0) {
                        // Tomar la coincidencia más larga (probablemente más específica)
                        let bestMatch = '';
                        nombreMatches.forEach(match => {
                            if (match[1].trim().length > bestMatch.length) {
                                bestMatch = match[1].trim();
                            }
                        });
                        entities.nombre = this.normalizeName(bestMatch);
                    }
                    break;
                    
                case 'curso':
                    // Buscar curso en diferentes patrones
                    let cursoMatch = message.match(/curso\s+([a-záéíóúñ0-9\s]{3,})/i);
                    if (!cursoMatch) {
                        // Intentar con "de curso"
                        cursoMatch = message.match(/de\s+curso\s+([a-záéíóúñ0-9\s]{3,})/i);
                    }
                    if (!cursoMatch) {
                        // Intentar con "del curso"
                        cursoMatch = message.match(/del\s+curso\s+([a-záéíóúñ0-9\s]{3,})/i);
                    }
                    if (cursoMatch) {
                        entities.curso = cursoMatch[1].trim();
                    } else {
                        // Intentar extraer el curso al final del mensaje
                        const palabras = message.split(' ');
                        if (palabras.length >= 2) {
                            const posiblesCursos = palabras.slice(-2).join(' ');
                            if (posiblesCursos.length > 3) {
                                entities.curso = posiblesCursos;
                            }
                        }
                    }
                    break;
                    
                case 'estado':
                    if (message.includes('activo') || message.includes('activos')) {
                        entities.estado = 'activo';
                    } else if (message.includes('inactivo') || message.includes('inactivos')) {
                        entities.estado = 'inactivo';
                    }
                    break;
                    
                case 'cantidad':
                    const cantidadMatch = message.match(/(\d+)\s*certificados?/i);
                    if (cantidadMatch) {
                        entities.cantidad = parseInt(cantidadMatch[1]);
                    }
                    break;
                    
                case 'plantilla':
                    const plantillaMatch = message.match(/plantilla\s+([a-záéíóúñ0-9\s]+)/i);
                    if (plantillaMatch) {
                        entities.plantilla = plantillaMatch[1].trim();
                    } else {
                        // Intentar extraer después de "con" o "de"
                        const conMatch = message.match(/(?:con|de)\s+([a-záéíóúñ0-9\s]{3,})(?:\s+certificados?)?/i);
                        if (conMatch) {
                            entities.plantilla = conMatch[1].trim();
                        }
                    }
                    break;
            }
        });
        
        return entities;
    }

    normalizeName(name) {
        return name
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .filter(word => word.length > 0)
            .join(' ')
            .trim()
            .replace(/\s+/g, ' '); // Eliminar espacios múltiples
    }

    // ============================
    // PROCESAMIENTO DE PREGUNTAS - MODIFICADO
    // ============================

    async analyzeAndRespond(userMessage) {
        // Cancelar procesamiento anterior si existe
        if (this.currentProcessing) {
            this.currentProcessing.cancel = true;
        }
        
        const processingId = Date.now();
        this.currentProcessing = { id: processingId, cancel: false };
        
        try {
            // Cargar datos actualizados
            await this.loadAllSystemData();
            
            // MODIFICACIÓN: Verificar primero si estamos en modo opción final
            if (this.isEsperandoOpcionFinal) {
                return await this.procesarOpcionFinal(userMessage);
            }
            
            // MODIFICACIÓN: Verificar si estamos esperando respuesta de certificado
            if (this.isEsperandoRespuestaCertificado && this.certificadosContexto) {
                return await this.procesarRespuestaCertificado(userMessage);
            }
            
            // Si no estamos en ningún modo especial, analizar la intención normalmente
            const intent = this.analyzeIntentWithNLP(userMessage);
            
            // Actualizar texto de typing
            this.elements.typingText.textContent = this.getTypingMessage(intent.type);
            
            // Verificar si fue cancelado
            if (this.currentProcessing.id !== processingId || this.currentProcessing.cancel) {
                return { text: "Consulta cancelada.", data: null };
            }
            
            // Procesar según la intención
            let response;
            
            // Procesamiento normal basado en intención
            switch(intent.type) {
                case 'estudiante_perfil_completo':
                    response = await this.handlePerfilCompleto(intent.entities, intent.rawMessage);
                    break;
                case 'estudiante_busqueda':
                    response = await this.handleBusquedaEstudiante(intent.entities, intent.rawMessage);
                    break;
                case 'estudiante_busqueda_multiple':
                    response = await this.handleBusquedaEstudiantesMultiple(intent.entities);
                    break;
                case 'curso_estudiantes':
                    response = await this.handleEstudiantesPorCurso(intent.entities);
                    break;
                case 'pagos_estudiante':
                    response = await this.handlePagosEstudiante(intent.entities);
                    break;
                case 'pagos_pendientes':
                    // MODIFICACIÓN: Verificar si hay un curso específico en las entidades
                    if (intent.entities && intent.entities.curso) {
                        response = await this.handleDeudasPorCurso(intent.entities.curso);
                    } else {
                        response = await this.handlePagosPendientes();
                    }
                    break;
                case 'deudas_por_curso':
                    response = await this.handleDeudasPorCurso(intent.entities.curso);
                    break;
                case 'asistencias_estudiante':
                    response = await this.handleAsistenciasEstudiante(intent.entities);
                    break;
                case 'calificaciones_estudiante':
                    response = await this.handleCalificacionesEstudiante(intent.entities);
                    break;
                case 'estadisticas_generales':
                    response = await this.handleEstadisticasGenerales();
                    break;
                case 'curso_info':
                    response = await this.handleCursoInfo(intent.entities);
                    break;
                case 'certificados_automaticos':
                    response = await this.handleCertificadosAutomaticos(intent.entities, intent.rawMessage);
                    break;
                case 'help':
                    response = this.handleHelpCommand();
                    break;
                case 'clear_chat':
                    response = this.handleClearChat();
                    break;
                case 'refresh_data':
                    response = await this.handleRefreshData();
                    break;
                case 'general_query':
                    response = await this.handleGeneralQuery(userMessage);
                    break;
                default:
                    response = await this.handleGeneralQuery(userMessage);
            }
            
            // Verificar cancelación nuevamente
            if (this.currentProcessing.id !== processingId || this.currentProcessing.cancel) {
                return { text: "Consulta cancelada.", data: null };
            }
            
            return response;
            
        } catch (error) {
            console.error('Error procesando consulta:', error);
            // Asegurar que las banderas se resetee en caso de error
            this.isEsperandoRespuestaCertificado = false;
            this.isEsperandoOpcionFinal = false;
            return {
                text: `⚠️ **Error procesando tu consulta**\n\nLo siento, ocurrió un error al procesar tu solicitud. Por favor, inténtalo de nuevo.\n\nDetalles técnicos: ${error.message}`,
                data: { type: 'error', error: error.message }
            };
        } finally {
            if (this.currentProcessing.id === processingId) {
                this.currentProcessing = null;
            }
        }
    }

    getTypingMessage(intentType) {
        const messages = {
            'estudiante_perfil_completo': '📋 Obteniendo perfil completo...',
            'estudiante_busqueda': '🔍 Buscando información del estudiante...',
            'estudiante_busqueda_multiple': '👥 Buscando estudiantes...',
            'curso_estudiantes': '📚 Consultando estudiantes del curso...',
            'pagos_estudiante': '💰 Revisando historial de pagos...',
            'pagos_pendientes': '📊 Analizando pagos pendientes...',
            'deudas_por_curso': '📚 Buscando deudas por curso...',
            'asistencias_estudiante': '📅 Consultando registro de asistencias...',
            'calificaciones_estudiante': '🎓 Revisando calificaciones...',
            'estadisticas_generales': '📈 Generando estadísticas del sistema...',
            'curso_info': '📖 Obteniendo información del curso...',
            'certificados_automaticos': '📄 Procesando certificados...',
            'help': 'ℹ️ Preparando información de ayuda...',
            'general_query': '🤔 Analizando tu pregunta...',
            'unknown': '⚡ Procesando tu consulta...'
        };
        
        return messages[intentType] || messages['unknown'];
    }

    // ============================
    // MÓDULO DE CERTIFICADOS AUTOMÁTICOS - MODIFICADO
    // ============================

    async handleCertificadosAutomaticos(entities, rawMessage) {
        // Analizar el mensaje para determinar la acción
        const lowerMessage = rawMessage.toLowerCase();
        
        // Detectar solicitud de cantidad
        const cantidadMatch = lowerMessage.match(/(\d+)\s*certificados?/i);
        const cantidad = cantidadMatch ? parseInt(cantidadMatch[1]) : entities.cantidad || null;
        
        // Detectar nombre de plantilla
        let nombrePlantilla = entities.plantilla || null;
        if (!nombrePlantilla) {
            nombrePlantilla = this.detectarNombrePlantilla(rawMessage);
        }
        
        if (nombrePlantilla && cantidad) {
            return await this.iniciarRellenadoMasivo(nombrePlantilla, cantidad);
        } else if (nombrePlantilla) {
            return await this.mostrarInfoPlantilla(nombrePlantilla);
        } else {
            return await this.mostrarMenuCertificados();
        }
    }

    detectarNombrePlantilla(mensaje) {
        // Buscar nombres de plantillas en el mensaje
        const plantillas = this.getPlantillasDesdeStorage();
        for (const plantilla of plantillas) {
            if (mensaje.toLowerCase().includes(plantilla.nombre.toLowerCase())) {
                return plantilla.nombre;
            }
        }
        return null;
    }

    getPlantillasDesdeStorage() {
        try {
            // Intentar con el nombre nuevo primero
            let encrypted = localStorage.getItem('inventory_plantillas_certificados');
            if (!encrypted) {
                // Intentar con el nombre viejo para compatibilidad
                encrypted = localStorage.getItem('inventory_plantillas');
            }
            
            if (encrypted) {
                const decrypted = this.decryptData(encrypted);
                return JSON.parse(decrypted) || [];
            }
        } catch (error) {
            console.error('Error obteniendo plantillas:', error);
        }
        return [];
    }

    async mostrarMenuCertificados() {
        const plantillas = this.getPlantillasDesdeStorage();
        
        if (plantillas.length === 0) {
            return {
                text: `📄 **GESTIÓN DE CERTIFICADOS**\n\nNo hay plantillas de certificados disponibles.\n\n💡 **Primero necesitas:**\n1. Crear una plantilla en el editor\n2. Definir los campos que quieres rellenar\n3. Guardarla con un nombre específico\n\nLuego podrás decirme: "generar 3 certificados con la plantilla [nombre]"`,
                data: null
            };
        }

        let respuesta = `📄 **GESTIÓN DE CERTIFICADOS - PLANTILLAS DISPONIBLES**\n\n`;
        
        plantillas.slice(0, 5).forEach((plantilla, i) => {
            respuesta += `**${i+1}. ${plantilla.nombre}**\n`;
            respuesta += `   📝 **Campos:** ${plantilla.campos ? plantilla.campos.map(c => c.tipo).join(', ') : 'Sin campos'}\n`;
            respuesta += `   📅 Creada: ${new Date(plantilla.fechaCreacion || Date.now()).toLocaleDateString()}\n\n`;
        });

        if (plantillas.length > 5) {
            respuesta += `... y ${plantillas.length - 5} plantillas más\n\n`;
        }

        respuesta += `🔧 **COMANDOS DISPONIBLES:**\n`;
        respuesta += `• "generar 3 certificados con la plantilla [nombre]"\n`;
        respuesta += `• "certificados masivos con [nombre de plantilla]"\n`;
        respuesta += `• "mostrar campos de [nombre de plantilla]"\n`;
        respuesta += `• "crear certificados en lote"\n\n`;

        respuesta += `💡 **EJEMPLOS:**\n`;
        respuesta += `• "hazme 5 certificados con la plantilla ${plantillas[0]?.nombre || 'Certificado Básico'}"\n`;
        respuesta += `• "generar certificados masivos con ${plantillas[1]?.nombre || 'Certificado Avanzado'}"\n`;

        return {
            text: respuesta,
            data: {
                type: 'menu_certificados',
                plantillas: plantillas
            }
        };
    }

    async mostrarInfoPlantilla(nombrePlantilla) {
        const plantillas = this.getPlantillasDesdeStorage();
        const plantilla = plantillas.find(p => 
            p.nombre.toLowerCase().includes(nombrePlantilla.toLowerCase())
        );

        if (!plantilla) {
            // Buscar sugerencias
            const sugerencias = plantillas.filter(p => 
                p.nombre.toLowerCase().includes(nombrePlantilla.toLowerCase().substring(0, 3))
            );
            
            let respuesta = `❌ **Plantilla no encontrada**\n\nNo encontré la plantilla "${nombrePlantilla}".\n\n`;
            
            if (sugerencias.length > 0) {
                respuesta += `**¿Quizás quisiste decir?**\n`;
                sugerencias.slice(0, 3).forEach(p => {
                    respuesta += `• **${p.nombre}** (${p.campos ? p.campos.length : 0} campos)\n`;
                });
            }
            
            return {
                text: respuesta,
                data: null
            };
        }

        let respuesta = `📄 **INFORMACIÓN DE PLANTILLA**\n\n`;
        respuesta += `**${plantilla.nombre.toUpperCase()}**\n\n`;
        respuesta += `📊 **DETALLES:**\n`;
        respuesta += `• **Campos definidos:** ${plantilla.campos ? plantilla.campos.length : 0}\n`;
        respuesta += `• **Fecha de creación:** ${new Date(plantilla.fechaCreacion || Date.now()).toLocaleDateString()}\n`;
        respuesta += `• **Tiene fondo:** ${plantilla.fondo ? '✅ Sí' : '❌ No'}\n\n`;

        if (plantilla.campos && plantilla.campos.length > 0) {
            respuesta += `🔤 **CAMPOS DISPONIBLES:**\n`;
            plantilla.campos.forEach((campo, i) => {
                respuesta += `**${i+1}. ${this.formatearNombreCampo(campo.tipo)}**\n`;
                if (campo.x && campo.y) {
                    respuesta += `   📍 Posición: (${campo.x}, ${campo.y})\n`;
                }
                if (campo.width && campo.height) {
                    respuesta += `   📏 Tamaño: ${campo.width}×${campo.height}px\n`;
                }
                if (campo.fontFamily || campo.fontSize) {
                    respuesta += `   🎨 Fuente: ${campo.fontFamily || 'Arial'} ${campo.fontSize || 12}px\n`;
                }
                respuesta += `\n`;
            });
        }

        respuesta += `🔧 **PARA USAR ESTA PLANTILLA:**\n`;
        respuesta += `• "generar 5 certificados con ${plantilla.nombre}"\n`;
        respuesta += `• "rellenar certificados usando ${plantilla.nombre}"\n`;
        respuesta += `• "hazme certificados con esta plantilla"\n\n`;

        respuesta += `📋 **NOTA:** Al generar certificados, te pediré que completes todos los campos definidos arriba para cada certificado.`;

        return {
            text: respuesta,
            data: {
                type: 'info_plantilla',
                plantilla: plantilla,
                campos: plantilla.campos ? plantilla.campos.map(c => ({
                    tipo: c.tipo,
                    nombre: this.formatearNombreCampo(c.tipo),
                    ejemplo: this.getEjemploCampo(c.tipo)
                })) : []
            }
        };
    }

    formatearNombreCampo(tipo) {
        const nombres = {
            'nombre': 'Nombre del Estudiante',
            'curso': 'Nombre del Curso',
            'fecha': 'Fecha',
            'instructor': 'Instructor',
            'horas': 'Horas del Curso',
            'cedula': 'Cédula',
            'email': 'Email',
            'telefono': 'Teléfono',
            'direccion': 'Dirección',
            'ciudad': 'Ciudad',
            'pais': 'País'
        };
        return nombres[tipo] || tipo;
    }

    getEjemploCampo(tipo) {
        const ejemplos = {
            'nombre': 'Juan Pérez Rodríguez',
            'curso': 'Programación en Python Avanzado',
            'fecha': '2024-01-15',
            'instructor': 'María González López',
            'horas': '120',
            'cedula': '1234567890',
            'email': 'juan@example.com',
            'telefono': '+593 123456789',
            'direccion': 'Av. Principal 123',
            'ciudad': 'Quito',
            'pais': 'Ecuador'
        };
        return ejemplos[tipo] || 'Valor del campo';
    }

    async iniciarRellenadoMasivo(nombrePlantilla, cantidad) {
        const plantillas = this.getPlantillasDesdeStorage();
        const plantilla = plantillas.find(p => 
            p.nombre.toLowerCase().includes(nombrePlantilla.toLowerCase())
        );

        if (!plantilla) {
            return {
                text: `❌ **Plantilla no encontrada**\n\nNo puedo encontrar la plantilla "${nombrePlantilla}".\n\n💡 **Usa uno de estos nombres:**\n${plantillas.slice(0, 3).map(p => `• ${p.nombre}`).join('\n')}`,
                data: null
            };
        }

        if (cantidad > 20) {
            return {
                text: `⚠️ **Límite excedido**\n\nPara garantizar un buen rendimiento, solo puedo generar hasta 20 certificados a la vez.\n\n💡 **Sugerencias:**\n• Genera lotes más pequeños\n• Usa la función de descarga masiva del sistema\n• Divide en grupos de 10 certificados`,
                data: null
            };
        }

        // Guardar el contexto para el flujo de rellenado
        this.certificadosContexto = {
            plantilla: plantilla,
            cantidad: cantidad,
            certificados: [],
            pasoActual: 0,
            camposPorCertificado: {}
        };

        // Iniciar el proceso de rellenado
        return this.solicitarDatosCertificado(1);
    }

    async solicitarDatosCertificado(numeroCertificado) {
        if (numeroCertificado > this.certificadosContexto.cantidad) {
            return this.finalizarRellenadoMasivo();
        }

        const plantilla = this.certificadosContexto.plantilla;
        const campos = plantilla.campos || [];
        
        let respuesta = `📄 **CERTIFICADO ${numeroCertificado} DE ${this.certificadosContexto.cantidad}**\n\n`;
        respuesta += `**Plantilla:** ${plantilla.nombre}\n\n`;
        
        if (campos.length === 0) {
            respuesta += `⚠️ **Esta plantilla no tiene campos definidos.**\n\n`;
            respuesta += `Necesito que la plantilla tenga campos definidos para poder generar certificados.\n\n`;
            respuesta += `💡 **Acciones:**\n`;
            respuesta += `• Edita la plantilla para agregar campos\n`;
            respuesta += `• Usa otra plantilla con campos definidos\n`;
            respuesta += `• Cancela este proceso escribiendo "cancelar"`;
            
            return {
                text: respuesta,
                data: null
            };
        }
        
        respuesta += `🔤 **POR FAVOR, COMPLETA LOS SIGUIENTES CAMPOS:**\n\n`;

        // Crear formulario en formato texto
        campos.forEach((campo, i) => {
            respuesta += `${i+1}. **${this.formatearNombreCampo(campo.tipo)}:**\n`;
            respuesta += `   Ejemplo: "${this.getEjemploCampo(campo.tipo)}"\n\n`;
        });

        respuesta += `📋 **INSTRUCCIONES:**\n`;
        respuesta += `• Escribe los valores **en el mismo orden** de arriba\n`;
        respuesta += `• **Un valor por línea**\n`;
        respuesta += `• **NO escribas los números ni los nombres de los campos**, solo los valores\n`;
        respuesta += `• Ejemplo para ${campos.length} campos:\n`;
        respuesta += `  \`\`\`\n`;
        
        // Mostrar ejemplo basado en los campos
        campos.forEach((campo, i) => {
            respuesta += `  ${this.getEjemploCampo(campo.tipo)}\n`;
        });
        
        respuesta += `  \`\`\`\n\n`;
        respuesta += `**Escribe los ${campos.length} valores ahora (o "cancelar" para detener):**`;

        // Guardar el número actual para referencia
        this.certificadosContexto.pasoActual = numeroCertificado;
        // Activar bandera de espera de respuesta
        this.isEsperandoRespuestaCertificado = true;
        this.isEsperandoOpcionFinal = false;

        return {
            text: respuesta,
            data: {
                type: 'solicitar_datos_certificado',
                numero: numeroCertificado,
                total: this.certificadosContexto.cantidad,
                campos: campos.map(c => ({
                    tipo: c.tipo,
                    nombre: this.formatearNombreCampo(c.tipo),
                    ejemplo: this.getEjemploCampo(c.tipo)
                }))
            }
        };
    }

    async procesarRespuestaCertificado(respuestaUsuario) {
        // Verificar cancelación
        if (respuestaUsuario.toLowerCase().trim() === 'cancelar') {
            this.certificadosContexto = null;
            this.isEsperandoRespuestaCertificado = false;
            this.isEsperandoOpcionFinal = false;
            return {
                text: `❌ **PROCESO CANCELADO**\n\nSe ha cancelado la generación de certificados.\n\nNo se ha guardado ningún certificado.`,
                data: null
            };
        }

        const plantilla = this.certificadosContexto.plantilla;
        const campos = plantilla.campos || [];
        const numeroCertificado = this.certificadosContexto.pasoActual;
        
        // Parsear la respuesta (una línea por campo)
        // MODIFICACIÓN: Manejo mejorado de líneas
        const lineas = respuestaUsuario.split('\n')
            .map(l => l.trim())
            .filter(l => l.length > 0); // Solo líneas no vacías
        
        // MODIFICACIÓN: Validación mejorada
        if (lineas.length < campos.length) {
            const faltan = campos.length - lineas.length;
            return {
                text: `⚠️ **FALTAN VALORES**\n\nRecibí ${lineas.length} valores, pero necesito ${campos.length}.\n\n❌ **Faltan ${faltan} valor(es)**\n\n💡 **Por favor, envía exactamente ${campos.length} líneas con los valores en este orden:**\n${campos.map((c, i) => `${i+1}. ${this.formatearNombreCampo(c.tipo)}`).join('\n')}\n\n**Reenvía todos los ${campos.length} valores juntos:**`,
                data: null
            };
        }
        
        if (lineas.length > campos.length) {
            const sobran = lineas.length - campos.length;
            return {
                text: `⚠️ **VALORES DE MÁS**\n\nRecibí ${lineas.length} valores, pero solo necesito ${campos.length}.\n\n❌ **Sobran ${sobran} valor(es)**\n\n💡 **Por favor, envía exactamente ${campos.length} líneas con los valores en este orden:**\n${campos.map((c, i) => `${i+1}. ${this.formatearNombreCampo(c.tipo)}`).join('\n')}\n\n**Reenvía solo los ${campos.length} valores necesarios:**`,
                data: null
            };
        }

        // Validar datos básicos
        const errores = [];
        const datosCertificado = {};
        
        campos.forEach((campo, i) => {
            const valor = lineas[i];
            datosCertificado[campo.tipo] = valor;
            
            // Validaciones básicas
            if (!valor || valor.trim() === '') {
                errores.push(`• El campo "${this.formatearNombreCampo(campo.tipo)}" está vacío`);
            }
            
            if (campo.tipo === 'fecha') {
                const fechaValida = this.validarFecha(valor);
                if (!fechaValida) {
                    errores.push(`• La fecha "${valor}" no es válida. Usa formato YYYY-MM-DD`);
                }
            }
            
            if (campo.tipo === 'horas') {
                const horasValidas = /^\d+$/.test(valor);
                if (!horasValidas) {
                    errores.push(`• Las horas "${valor}" deben ser un número`);
                }
            }
            
            if (campo.tipo === 'email') {
                const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor);
                if (!emailValido) {
                    errores.push(`• El email "${valor}" no es válido`);
                }
            }
        });

        if (errores.length > 0) {
            return {
                text: `❌ **ERRORES DE VALIDACIÓN**\n\n${errores.join('\n')}\n\n💡 **Por favor, corrige los errores y envía los datos nuevamente.**`,
                data: null
            };
        }

        // Guardar datos del certificado
        this.certificadosContexto.certificados.push({
            numero: numeroCertificado,
            datos: datosCertificado,
            estudiante: datosCertificado.nombre || `Certificado ${numeroCertificado}`,
            plantillaId: plantilla.id || plantilla.nombre,
            plantillaNombre: plantilla.nombre
        });

        // Guardar en memoria temporal
        this.certificadosContexto.camposPorCertificado[numeroCertificado] = datosCertificado;

        // Confirmar y avanzar al siguiente
        let respuesta = `✅ **CERTIFICADO ${numeroCertificado} GUARDADO**\n\n`;
        respuesta += `Se han guardado los datos para:\n`;
        respuesta += `**Estudiante:** ${datosCertificado.nombre || 'No especificado'}\n`;
        if (datosCertificado.curso) respuesta += `**Curso:** ${datosCertificado.curso}\n`;
        if (datosCertificado.fecha) respuesta += `**Fecha:** ${datosCertificado.fecha}\n\n`;

        // Verificar si hay más certificados
        if (numeroCertificado < this.certificadosContexto.cantidad) {
            respuesta += `⏭️ **CONTINUANDO CON EL SIGUIENTE CERTIFICADO**\n\n`;
            
            // Solicitar datos del siguiente certificado
            const siguienteRespuesta = await this.solicitarDatosCertificado(numeroCertificado + 1);
            return siguienteRespuesta;
        } else {
            // Todos los certificados completados
            this.isEsperandoRespuestaCertificado = false;
            this.isEsperandoOpcionFinal = true;
            return await this.finalizarRellenadoMasivo();
        }
    }

    async finalizarRellenadoMasivo() {
        const { plantilla, cantidad, certificados } = this.certificadosContexto;
        
        let respuesta = `🎉 **GENERACIÓN MASIVA COMPLETADA**\n\n`;
        respuesta += `✅ **Se han procesado ${certificados.length} certificados**\n\n`;
        respuesta += `📊 **RESUMEN:**\n`;
        
        certificados.forEach(cert => {
            respuesta += `**Certificado ${cert.numero}:** ${cert.estudiante}\n`;
        });
        
        respuesta += `\n🔧 **OPCIONES DISPONIBLES:**\n`;
        respuesta += `1. **Guardar todos los certificados en el sistema**\n`;
        respuesta += `2. **Cancelar y descartar los certificados**\n\n`;
        
        respuesta += `**Escribe el número de tu elección (1 o 2) o "cancelar" para confirmar cancelación.**`;

        return {
            text: respuesta,
            data: {
                type: 'finalizar_certificados',
                total: certificados.length,
                certificados: certificados,
                plantilla: plantilla
            }
        };
    }

    async procesarOpcionFinal(opcion) {
        const { plantilla, certificados } = this.certificadosContexto;
        
        // Limpiar espacios y convertir a minúsculas
        const opcionLimpia = opcion.trim().toLowerCase();
        
        // Desactivar banderas temporalmente
        this.isEsperandoRespuestaCertificado = false;
        this.isEsperandoOpcionFinal = false;
        
        switch(opcionLimpia) {
            case '1':
            case 'guardar':
            case 'guardar todos':
            case 'guardar todos los certificados':
                return await this.guardarCertificadosMasivos();
            case '2':
            case 'cancelar':
            case 'salir':
            case 'terminar':
            case 'descartar':
                this.certificadosContexto = null;
                return {
                    text: `❌ **OPERACIÓN CANCELADA**\n\nSe han descartado todos los certificados generados.\n\nLos datos no han sido guardados en el sistema.`,
                    data: null
                };
            default:
                // Reactivar bandera si la opción no es válida
                this.isEsperandoOpcionFinal = true;
                return {
                    text: `⚠️ **OPCIÓN NO VÁLIDA**\n\nPor favor, selecciona una de las siguientes opciones:\n\n1. **Guardar todos los certificados en el sistema**\n2. **Cancelar y descartar los certificados**\n\n**Escribe solo el número (1 o 2) o "cancelar" para confirmar.**`,
                    data: null
                };
        }
    }

    async guardarCertificadosMasivos() {
        const { plantilla, certificados } = this.certificadosContexto;
        const certificadosExistentes = this.getCertificadosDesdeStorage();
        
        let guardados = 0;
        const nuevosCertificados = [];
        
        certificados.forEach(cert => {
            const nuevoCertificado = {
                id: Date.now() + Math.floor(Math.random() * 1000),
                plantillaId: plantilla.id || plantilla.nombre,
                plantillaNombre: plantilla.nombre,
                datos: cert.datos,
                fechaCreacion: new Date().toISOString(),
                estudiante: cert.datos.nombre || `Certificado ${cert.numero}`,
                numero: cert.numero,
                estado: 'generado',
                fechaGeneracion: new Date().toISOString()
            };
            
            certificadosExistentes.push(nuevoCertificado);
            nuevosCertificados.push(nuevoCertificado);
            guardados++;
        });
        
        // Guardar en localStorage
        this.saveCertificadosToStorage(certificadosExistentes);
        
        // Limpiar contexto
        this.certificadosContexto = null;
        
        // Actualizar datos del sistema
        await this.loadAllSystemData();
        
        return {
            text: `✅ **${guardados} CERTIFICADOS GUARDADOS**\n\nLos certificados han sido guardados exitosamente en el sistema.\n\n📁 **Puedes encontrarlos en:**\n• Gestión de Certificados → Ver Certificados\n• Sección de Generados\n• Historial de Certificados\n\n💡 **Ahora puedes:**\n• Verlos individualmente\n• Descargarlos como PDF\n• Editar si es necesario\n\nLos certificados están listos para ser usados en el sistema.`,
            data: {
                type: 'certificados_guardados',
                total: guardados,
                certificados: nuevosCertificados
            }
        };
    }

    async previsualizarCertificados() {
        const { plantilla, certificados } = this.certificadosContexto;
        
        let respuesta = `👁️ **VISTA PREVIA DE CERTIFICADOS**\n\n`;
        
        // Mostrar vista previa de todos los certificados
        certificados.forEach(cert => {
            respuesta += this.generarVistaPreviaHTML(cert, plantilla);
        });
        
        respuesta += `\n🔧 **¿QUIERES HACER AHORA?**\n`;
        respuesta += `1. **Guardar todos en el sistema**\n`;
        respuesta += `2. **Cancelar**\n\n`;
        respuesta += `**Escribe el número de tu elección.**`;
        
        // Reactivar bandera para la siguiente opción
        this.isEsperandoOpcionFinal = true;
        
        return {
            text: respuesta,
            data: {
                type: 'previsualizacion_certificados',
                certificados: certificados,
                mostrados: certificados.length
            }
        };
    }

    generarVistaPreviaHTML(cert, plantilla) {
        let html = `<div class="certificado-preview-container">
            <div class="certificado-header">
                <div class="certificado-title">CERTIFICADO</div>
                <div class="certificado-subtitle">${plantilla.nombre}</div>
            </div>
            <div class="certificado-body">
                <div class="certificado-contenido">
                    <p>Se certifica que:</p>
                    <div class="certificado-datos">`;
        
        // Mostrar todos los campos
        Object.entries(cert.datos).forEach(([campo, valor]) => {
            html += `
                    <div class="certificado-dato">
                        <div class="dato-label">${this.formatearNombreCampo(campo)}:</div>
                        <div class="dato-valor">${valor}</div>
                    </div>`;
        });
        
        html += `
                    </div>
                    <p>Ha completado satisfactoriamente el curso y se le otorga el presente certificado.</p>
                </div>
            </div>
            <div class="certificado-footer">
                <p>Certificado #${cert.numero} - Generado el ${new Date().toLocaleDateString()}</p>
            </div>
        </div>`;
        
        return html;
    }

    async descargarCertificadosPDF() {
        const { plantilla, certificados } = this.certificadosContexto;
        
        // Ofrecer guardar primero y luego descargar desde el sistema
        let respuesta = `📥 **DESCARGA DE PDFs**\n\n`;
        respuesta += `Para descargar certificados como PDFs, primero deben guardarse en el sistema.\n\n`;
        respuesta += `💡 **Recomendación:**\n`;
        respuesta += `1. Guarda los certificados en el sistema\n`;
        respuesta += `2. Luego descárgalos desde la sección de Certificados del sistema principal\n\n`;
        respuesta += `**¿Quieres guardar los certificados primero? (sí/no)**`;
        
        // Reactivar bandera
        this.isEsperandoOpcionFinal = true;
        
        return {
            text: respuesta,
            data: {
                type: 'descarga_pdfs_sugerencia',
                total: certificados.length,
                recomendacion: 'guardar_primero'
            }
        };
    }

    validarFecha(fecha) {
        // Validar formato YYYY-MM-DD
        const regex = /^\d{4}-\d{2}-\d{2}$/;
        if (!regex.test(fecha)) return false;
        
        const [year, month, day] = fecha.split('-').map(Number);
        
        // Validar rangos básicos
        if (year < 1900 || year > 2100) return false;
        if (month < 1 || month > 12) return false;
        if (day < 1 || day > 31) return false;
        
        // Validar días por mes
        const daysInMonth = new Date(year, month, 0).getDate();
        return day <= daysInMonth;
    }

    getCertificadosDesdeStorage() {
        try {
            const encrypted = localStorage.getItem('inventory_certificados');
            if (encrypted) {
                const decrypted = this.decryptData(encrypted);
                return JSON.parse(decrypted) || [];
            }
        } catch (error) {
            console.error('Error obteniendo certificados:', error);
        }
        return [];
    }

    saveCertificadosToStorage(certificados) {
        try {
            localStorage.setItem('inventory_certificados', 
                this.encryptData(JSON.stringify(certificados)));
        } catch (error) {
            console.error('Error guardando certificados:', error);
        }
    }

    // ============================
    // NUEVA FUNCIÓN: Manejar deudas por curso específico
    // ============================

    async handleDeudasPorCurso(nombreCurso) {
        if (!nombreCurso) {
            // Mostrar lista de cursos disponibles
            const cursosDisponibles = this.systemData.cursos.slice(0, 5).map(c => c.nombre).join(', ');
            return {
                text: `📚 **¿De qué curso quieres ver las deudas?**\n\nCursos disponibles:\n• ${cursosDisponibles.replace(/, /g, '\n• ')}\n\n💡 **Ejemplos:**\n• "deudas del curso de **programación**"\n• "quien debe del curso **matemáticas**"\n• "pagos pendientes del curso **inglés avanzado**"`,
                data: null
            };
        }
        
        // Buscar el curso
        const curso = this.systemData.cursos.find(c => 
            c.nombre.toLowerCase().includes(nombreCurso.toLowerCase())
        );
        
        if (!curso) {
            // Intentar encontrar cursos similares
            const cursosSimilares = this.systemData.cursos.filter(c => 
                c.nombre.toLowerCase().includes(nombreCurso.toLowerCase().substring(0, 3))
            );
            
            if (cursosSimilares.length > 0) {
                let respuesta = `❌ **No encontré el curso "${nombreCurso}"**\n\n`;
                respuesta += `**¿Quizás quisiste decir uno de estos?**\n\n`;
                
                cursosSimilares.slice(0, 3).forEach((c, i) => {
                    respuesta += `${i+1}. **${c.nombre}**\n`;
                });
                
                respuesta += `\n💡 **Prueba con:** "deudas del curso ${cursosSimilares[0].nombre}"`;
                
                return {
                    text: respuesta,
                    data: { 
                        type: 'cursos_similares', 
                        cursos: cursosSimilares 
                    }
                };
            }
            
            return {
                text: `❌ **Curso no encontrado**\n\nNo encontré el curso "${nombreCurso}".\n\n💡 **Sugerencias:**\n• Verifica la ortografía\n• Usa el nombre completo del curso\n• Pregunta: "¿qué cursos hay disponibles?"`,
                data: null
            };
        }
        
        // Obtener estudiantes del curso
        const estudiantesCurso = this.systemData.estudiantes.filter(est => est.cursoId === curso.id);
        
        if (estudiantesCurso.length === 0) {
            return {
                text: `📚 **Curso: ${curso.nombre}**\n\n👥 **No hay estudiantes inscritos**\n\nEste curso no tiene estudiantes inscritos actualmente.\n\n💡 **Puedes:**\n• Inscribir nuevos estudiantes\n• Consultar otros cursos\n• Ver estudiantes activos`,
                data: null
            };
        }
        
        // Obtener pagos pendientes de estudiantes del curso
        const estudiantesConDeuda = [];
        let deudaTotalCurso = 0;
        let totalDeudas = 0;
        
        estudiantesCurso.forEach(estudiante => {
            const pagosEstudiante = this.systemData.pagos.filter(p => 
                p.estudianteId === estudiante.id && p.estado !== 'pagado'
            );
            
            if (pagosEstudiante.length > 0) {
                const montoDeuda = pagosEstudiante.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
                deudaTotalCurso += montoDeuda;
                totalDeudas += pagosEstudiante.length;
                
                estudiantesConDeuda.push({
                    estudiante: estudiante,
                    pagosPendientes: pagosEstudiante,
                    montoDeuda: montoDeuda,
                    cantidadPagosPendientes: pagosEstudiante.length
                });
            }
        });
        
        if (estudiantesConDeuda.length === 0) {
            return {
                text: `✅ **CURSO: ${curso.nombre.toUpperCase()}**\n\n💰 **SIN DEUDAS PENDIENTES**\n\n¡Excelente! Todos los estudiantes de este curso tienen sus pagos al día.\n\n📊 **Estadísticas del curso:**\n• **Total estudiantes:** ${estudiantesCurso.length}\n• **Estudiantes con pagos al día:** ${estudiantesCurso.length}\n• **Deuda total:** $0.00\n\n🎉 **¡Todo está en orden!**`,
                data: {
                    type: 'deudas_curso',
                    curso: curso,
                    estudiantes: estudiantesCurso,
                    deudaTotal: 0,
                    estudiantesConDeuda: [],
                    totalEstudiantes: estudiantesCurso.length
                }
            };
        }
        
        // Ordenar por monto de deuda (mayor a menor)
        estudiantesConDeuda.sort((a, b) => b.montoDeuda - a.montoDeuda);
        
        let respuesta = `⚠️ **DEUDAS PENDIENTES - CURSO: ${curso.nombre.toUpperCase()}**\n\n`;
        
        respuesta += `📊 **RESUMEN DEL CURSO**\n`;
        respuesta += `• **Total estudiantes:** ${estudiantesCurso.length}\n`;
        respuesta += `• **Estudiantes con deuda:** ${estudiantesConDeuda.length}\n`;
        respuesta += `• **Estudiantes al día:** ${estudiantesCurso.length - estudiantesConDeuda.length}\n`;
        respuesta += `• **Total deudas pendientes:** ${totalDeudas}\n`;
        respuesta += `• **Monto total adeudado:** $${deudaTotalCurso.toFixed(2)}\n`;
        respuesta += `• **Deuda promedio por estudiante:** $${(deudaTotalCurso / estudiantesConDeuda.length).toFixed(2)}\n\n`;
        
        respuesta += `👥 **ESTUDIANTES CON DEUDA**\n`;
        
        estudiantesConDeuda.slice(0, 10).forEach((item, i) => {
            const nombreCompleto = this.formatearNombreCompleto(item.estudiante);
            respuesta += `${i+1}. **${nombreCompleto}**\n`;
            respuesta += `   💰 **Deuda:** $${item.montoDeuda.toFixed(2)}\n`;
            respuesta += `   📝 **Pagos pendientes:** ${item.cantidadPagosPendientes}\n`;
            
            // Mostrar detalles de los pagos pendientes
            if (item.pagosPendientes.length > 0) {
                const ultimoPago = item.pagosPendientes[0];
                if (ultimoPago.concepto) {
                    respuesta += `   📅 **Último:** ${ultimoPago.concepto} - $${ultimoPago.monto || '0.00'}\n`;
                }
            }
            respuesta += `\n`;
        });
        
        if (estudiantesConDeuda.length > 10) {
            respuesta += `... y ${estudiantesConDeuda.length - 10} estudiantes más con deuda\n\n`;
        }
        
        // Identificar estudiantes con mayor deuda
        if (estudiantesConDeuda.length > 0) {
            const mayorDeuda = estudiantesConDeuda[0];
            const nombreMayorDeuda = this.formatearNombreCompleto(mayorDeuda.estudiante);
            
            respuesta += `📌 **ESTUDIANTE CON MAYOR DEUDA:**\n`;
            respuesta += `**${nombreMayorDeuda}** - $${mayorDeuda.montoDeuda.toFixed(2)}\n\n`;
        }
        
        respuesta += `💡 **ACCIONES RECOMENDADAS:**\n`;
        respuesta += `• Contactar a estudiantes con deuda mayor a $${(deudaTotalCurso / estudiantesConDeuda.length).toFixed(2)}\n`;
        respuesta += `• Enviar recordatorios de pago\n`;
        respuesta += `• Revisar historial completo de cada estudiante\n`;
        respuesta += `• Programar reuniones de cobranza\n\n`;
        
        respuesta += `🔍 **PARA MÁS DETALLES:**\n`;
        respuesta += `• "pagos de [nombre del estudiante]" - Ver historial completo\n`;
        respuesta += `• "perfil completo de [nombre]" - Información detallada\n`;
        respuesta += `• "estadísticas del curso ${curso.nombre}" - Más datos del curso`;

        return {
            text: respuesta,
            data: {
                type: 'deudas_curso',
                curso: curso,
                estudiantesConDeuda: estudiantesConDeuda,
                deudaTotal: deudaTotalCurso,
                totalEstudiantes: estudiantesCurso.length,
                estudiantesConDeudaCount: estudiantesConDeuda.length,
                promedioDeuda: deudaTotalCurso / estudiantesConDeuda.length,
                resumen: {
                    totalDeudas: totalDeudas,
                    estudiantesAlDia: estudiantesCurso.length - estudiantesConDeuda.length,
                    porcentajeConDeuda: (estudiantesConDeuda.length / estudiantesCurso.length) * 100
                }
            }
        };
    }

    // ============================
    // FUNCIÓN MODIFICADA: Pagos pendientes generales
    // ============================

    async handlePagosPendientes() {
        const pagosPendientes = this.systemData.pagos.filter(p => p.estado !== 'pagado');
        
        if (pagosPendientes.length === 0) {
            return {
                text: "✅ **NO HAY PAGOS PENDIENTES**\n\n¡Excelente! Todos los pagos están al día en el sistema.\n\n💰 **Puedes consultar:**\n• Historial de pagos de un estudiante\n• Estadísticas financieras\n• Pagos del mes actual",
                data: null
            };
        }
        
        const estudiantesConDeuda = {};
        let deudaTotal = 0;
        let totalPagosPendientes = 0;
        
        // Agrupar por estudiante
        pagosPendientes.forEach(pago => {
            const estudiante = this.systemData.estudiantes.find(e => e.id === pago.estudianteId);
            if (estudiante) {
                if (!estudiantesConDeuda[estudiante.id]) {
                    estudiantesConDeuda[estudiante.id] = {
                        estudiante: estudiante,
                        totalDeuda: 0,
                        pagos: [],
                        curso: null
                    };
                    
                    // Obtener curso del estudiante
                    const cursoEstudiante = this.systemData.cursos.find(c => c.id === estudiante.cursoId);
                    if (cursoEstudiante) {
                        estudiantesConDeuda[estudiante.id].curso = cursoEstudiante.nombre;
                    }
                }
                const monto = parseFloat(pago.monto) || 0;
                estudiantesConDeuda[estudiante.id].totalDeuda += monto;
                estudiantesConDeuda[estudiante.id].pagos.push(pago);
                deudaTotal += monto;
                totalPagosPendientes++;
            }
        });
        
        const estudiantesLista = Object.values(estudiantesConDeuda);
        
        // Ordenar por monto de deuda (mayor a menor)
        estudiantesLista.sort((a, b) => b.totalDeuda - a.totalDeuda);
        
        // Agrupar por curso para estadísticas
        const deudaPorCurso = {};
        estudiantesLista.forEach(e => {
            const cursoNombre = e.curso || 'Sin curso';
            if (!deudaPorCurso[cursoNombre]) {
                deudaPorCurso[cursoNombre] = {
                    totalDeuda: 0,
                    estudiantes: 0
                };
            }
            deudaPorCurso[cursoNombre].totalDeuda += e.totalDeuda;
            deudaPorCurso[cursoNombre].estudiantes++;
        });
        
        let respuesta = `⚠️ **PAGOS PENDIENTES - REPORTE GENERAL**\n\n`;
        respuesta += `📊 **RESUMEN GENERAL**\n`;
        respuesta += `• **Pagos pendientes:** ${totalPagosPendientes}\n`;
        respuesta += `• **Estudiantes con deuda:** ${estudiantesLista.length}\n`;
        respuesta += `• **Deuda total:** $${deudaTotal.toFixed(2)}\n`;
        respuesta += `• **Deuda promedio por estudiante:** $${estudiantesLista.length > 0 ? (deudaTotal / estudiantesLista.length).toFixed(2) : '0.00'}\n\n`;
        
        // Mostrar deuda por curso
        respuesta += `📚 **DEUDA POR CURSO**\n`;
        Object.entries(deudaPorCurso).slice(0, 5).forEach(([curso, datos], i) => {
            respuesta += `${i+1}. **${curso}**\n`;
            respuesta += `   💰 $${datos.totalDeuda.toFixed(2)} - ${datos.estudiantes} estudiante${datos.estudiantes !== 1 ? 's' : ''}\n`;
        });
        
        if (Object.keys(deudaPorCurso).length > 5) {
            respuesta += `... y ${Object.keys(deudaPorCurso).length - 5} cursos más\n`;
        }
        respuesta += `\n`;
        
        respuesta += `👥 **TOP 5 ESTUDIANTES CON MAYOR DEUDA**\n`;
        
        estudiantesLista.slice(0, 5).forEach((e, i) => {
            const nombreCompleto = this.formatearNombreCompleto(e.estudiante);
            respuesta += `${i+1}. **${nombreCompleto}**\n`;
            respuesta += `   💰 Deuda: $${e.totalDeuda.toFixed(2)}\n`;
            if (e.curso) {
                respuesta += `   📚 Curso: ${e.curso}\n`;
            }
            respuesta += `   📝 Pagos pendientes: ${e.pagos.length}\n`;
        });
        
        if (estudiantesLista.length > 5) {
            respuesta += `\n... y ${estudiantesLista.length - 5} estudiantes más\n`;
        }
        
        // Identificar curso con mayor deuda
        let cursoMayorDeuda = '';
        let mayorDeudaCurso = 0;
        Object.entries(deudaPorCurso).forEach(([curso, datos]) => {
            if (datos.totalDeuda > mayorDeudaCurso) {
                mayorDeudaCurso = datos.totalDeuda;
                cursoMayorDeuda = curso;
            }
        });
        
        if (cursoMayorDeuda) {
            respuesta += `\n📌 **CURSO CON MAYOR DEUDA:**\n`;
            respuesta += `**${cursoMayorDeuda}** - $${mayorDeudaCurso.toFixed(2)}\n\n`;
        }
        
        respuesta += `💡 **ACCIONES RECOMENDADAS:**\n`;
        respuesta += `• Contactar a estudiantes con deuda mayor a $${(deudaTotal / estudiantesLista.length).toFixed(2)}\n`;
        respuesta += `• Enviar recordatorios de pago\n`;
        respuesta += `• Revisar curso "${cursoMayorDeuda}" (mayor deuda)\n`;
        respuesta += `• Generar reporte de cobranza\n\n`;
        
        respuesta += `🔍 **PARA DEUDAS POR CURSO ESPECÍFICO:**\n`;
        respuesta += `• "deudas del curso [nombre del curso]"\n`;
        respuesta += `• "quien debe del curso [nombre]"\n`;
        respuesta += `• "pagos pendientes del curso [nombre]"`;

        return {
            text: respuesta,
            data: {
                type: 'pagos_pendientes',
                totalPendientes: totalPagosPendientes,
                estudiantesConDeuda: estudiantesLista,
                deudaTotal: deudaTotal,
                deudaPorCurso: deudaPorCurso,
                resumen: {
                    totalEstudiantes: estudiantesLista.length,
                    promedioDeuda: estudiantesLista.length > 0 ? 
                        (deudaTotal / estudiantesLista.length).toFixed(2) : 0,
                    cursoMayorDeuda: cursoMayorDeuda,
                    montoMayorDeudaCurso: mayorDeudaCurso
                }
            }
        };
    }

    // ============================
    // MANEJADORES DE INTENCIONES MEJORADOS
    // ============================

    async handlePerfilCompleto(entities, rawMessage) {
        if (!entities.nombre) {
            return {
                text: "👤 **¿De qué estudiante quieres ver el perfil completo?**\n\nPor favor, dime su **nombre completo** (nombre y apellido).\n\nEjemplo: \"perfil completo de **María González Pérez**\"",
                data: null
            };
        }
        
        const perfil = await this.getPerfilCompletoEstudiante(entities.nombre);
        
        if (!perfil) {
            // Intentar búsqueda inteligente
            const sugerencias = this.buscarEstudiantesSimilaridad(entities.nombre, this.systemData.estudiantes);
            
            if (sugerencias.length > 0) {
                let respuesta = `❌ **No encontré un estudiante exacto con el nombre \"${entities.nombre}\"**\n\n`;
                respuesta += `**¿Quizás quisiste decir uno de estos?**\n\n`;
                
                sugerencias.slice(0, 3).forEach((est, i) => {
                    const nombreCompleto = this.formatearNombreCompleto(est);
                    respuesta += `${i+1}. **${nombreCompleto}**\n`;
                });
                
                respuesta += `\n💡 **Consejo:** Para resultados más precisos, incluye **ambos nombres y apellidos**.\n\n`;
                respuesta += `Ejemplo: "perfil completo de **${sugerencias[0].nombre} ${sugerencias[0].apellido || ''}**"`;
                
                return {
                    text: respuesta,
                    data: { 
                        type: 'sugerencias_busqueda', 
                        sugerencias: sugerencias 
                    }
                };
            }
            
            return {
                text: `❌ **Estudiante no encontrado**\n\nNo encontré ningún estudiante con el nombre \"${entities.nombre}\".\n\n💡 **Sugerencias:**\n• Verifica la ortografía\n• Incluye nombre y apellido\n• Usa el formato: "perfil completo de **Nombre Apellido**"`,
                data: null
            };
        }
        
        return {
            text: this.formatearPerfilCompleto(perfil),
            data: {
                type: 'perfil_completo',
                perfil: perfil
            }
        };
    }

    async getPerfilCompletoEstudiante(nombreEstudiante) {
        const { estudiantes, cursos, pagos, inasistenciasEstudiantes, calificaciones } = this.systemData;
        
        // Buscar estudiantes que coincidan
        const estudiantesEncontrados = this.buscarEstudiantesPorNombreYApellido(nombreEstudiante, estudiantes);
        
        if (estudiantesEncontrados.length === 0) {
            return null;
        }
        
        // Si hay múltiples resultados, usar el que mejor coincida
        let estudiante;
        if (estudiantesEncontrados.length > 1) {
            // Ordenar por score de coincidencia
            estudiantesEncontrados.sort((a, b) => b.score - a.score);
            estudiante = estudiantesEncontrados[0].estudiante;
        } else {
            estudiante = estudiantesEncontrados[0].estudiante;
        }
        
        // Obtener información relacionada
        const curso = cursos.find(c => c.id === estudiante.cursoId);
        const pagosEstudiante = pagos.filter(p => p.estudianteId === estudiante.id);
        const inasistencias = inasistenciasEstudiantes.filter(i => i.estudianteId === estudiante.id);
        const notas = calificaciones.filter(c => c.estudianteId === estudiante.id);
        
        // Calcular estadísticas
        const pagosCompletados = pagosEstudiante.filter(p => p.estado === 'pagado');
        const pagosPendientes = pagosEstudiante.filter(p => p.estado !== 'pagado');
        const montoPagado = pagosCompletados.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
        const montoPendiente = pagosPendientes.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
        
        const promedioNotas = notas.length > 0 ? 
            (notas.reduce((sum, n) => sum + parseFloat(n.nota || 0), 0) / notas.length).toFixed(2) : '0.00';
        
        return {
            infoBasica: estudiante,
            curso: curso,
            pagos: pagosEstudiante,
            inasistencias: inasistencias,
            calificaciones: notas,
            otrosCoincidentes: estudiantesEncontrados.length > 1 ? 
                estudiantesEncontrados.slice(1).map(e => e.estudiante) : null,
            resumen: {
                totalPagos: pagosEstudiante.length,
                pagosCompletados: pagosCompletados.length,
                pagosPendientes: pagosPendientes.length,
                montoPagado: montoPagado,
                montoPendiente: montoPendiente,
                totalInasistencias: inasistencias.length,
                promedioNotas: promedioNotas,
                totalCalificaciones: notas.length
            }
        };
    }

    buscarEstudiantesPorNombreYApellido(nombreCompleto, listaEstudiantes) {
        const busqueda = nombreCompleto.toLowerCase().trim();
        const palabrasBuscadas = busqueda.split(' ').filter(p => p.length > 2);
        
        if (palabrasBuscadas.length === 0) {
            return [];
        }
        
        const resultados = [];
        
        listaEstudiantes.forEach(estudiante => {
            let score = 0;
            
            // Obtener datos del estudiante
            const nombre = (estudiante.nombre || '').toLowerCase();
            const apellido = (estudiante.apellido || '').toLowerCase();
            const nombreCompletoEst = `${nombre} ${apellido}`.trim();
            const cedula = (estudiante.cedula || '').toLowerCase();
            
            // Coincidencia exacta
            if (nombreCompletoEst === busqueda) {
                score = 100;
            }
            // Coincidencia en nombre completo
            else if (nombreCompletoEst.includes(busqueda) || busqueda.includes(nombreCompletoEst)) {
                score = 80;
            }
            // Coincidencia en nombre o apellido individualmente
            else if (nombre.includes(busqueda) || apellido.includes(busqueda)) {
                score = 70;
            }
            // Coincidencia en cédula
            else if (cedula && cedula.includes(busqueda)) {
                score = 90;
            }
            // Coincidencia por palabras
            else if (palabrasBuscadas.length > 0) {
                let coincidencias = 0;
                
                palabrasBuscadas.forEach(palabra => {
                    if (nombreCompletoEst.includes(palabra)) {
                        coincidencias++;
                        score += 20;
                    } else if (nombre.includes(palabra) || apellido.includes(palabra)) {
                        coincidencias++;
                        score += 15;
                    }
                });
                
                // Bonus por coincidir en todas las palabras
                if (coincidencias === palabrasBuscadas.length) {
                    score += 30;
                }
                
                // Bonus por coincidir en nombre y apellido
                const tieneNombre = palabrasBuscadas.some(p => nombre.includes(p));
                const tieneApellido = palabrasBuscadas.some(p => apellido.includes(p));
                if (tieneNombre && tieneApellido) {
                    score += 25;
                }
            }
            
            // Penalizar por nombres incompletos
            if (palabrasBuscadas.length > 1 && score < 50) {
                score *= 0.7;
            }
            
            if (score > 30) { // Umbral mínimo de coincidencia
                resultados.push({
                    estudiante: estudiante,
                    score: score,
                    nombreCompleto: this.formatearNombreCompleto(estudiante)
                });
            }
        });
        
        // Ordenar por score descendente
        return resultados.sort((a, b) => b.score - a.score);
    }

    buscarEstudiantesSimilaridad(nombre, listaEstudiantes) {
        const busqueda = nombre.toLowerCase();
        const resultados = [];
        
        listaEstudiantes.forEach(estudiante => {
            const nombreEst = (estudiante.nombre || '').toLowerCase();
            const apellidoEst = (estudiante.apellido || '').toLowerCase();
            const nombreCompletoEst = `${nombreEst} ${apellidoEst}`.trim();
            
            // Calcular similitud simple
            let similitud = 0;
            
            // Verificar si contiene partes del nombre buscado
            const palabrasBuscadas = busqueda.split(' ');
            const palabrasEstudiante = nombreCompletoEst.split(' ');
            
            palabrasBuscadas.forEach(palabraBus => {
                if (palabraBus.length < 3) return;
                
                palabrasEstudiante.forEach(palabraEst => {
                    if (palabraEst.includes(palabraBus) || palabraBus.includes(palabraEst)) {
                        similitud += 20;
                    }
                });
            });
            
            if (similitud > 10) {
                resultados.push(estudiante);
            }
        });
        
        return resultados.slice(0, 5); // Limitar a 5 resultados
    }

    formatearNombreCompleto(estudiante) {
        const nombre = estudiante.nombre || '';
        const apellido = estudiante.apellido || '';
        return `${nombre} ${apellido}`.trim();
    }

    formatearPerfilCompleto(perfil) {
        const estudiante = perfil.infoBasica;
        const curso = perfil.curso;
        const nombreCompleto = this.formatearNombreCompleto(estudiante);
        
        let respuesta = `📋 **PERFIL COMPLETO - ${nombreCompleto.toUpperCase()}**\n\n`;
        
        // Información Personal
        respuesta += `👤 **INFORMACIÓN PERSONAL**\n`;
        respuesta += `• **Nombre completo:** ${nombreCompleto}\n`;
        if (estudiante.cedula) respuesta += `• **Cédula:** ${estudiante.cedula}\n`;
        if (estudiante.email) respuesta += `• **Email:** ${estudiante.email}\n`;
        if (estudiante.telefono) respuesta += `• **Teléfono:** ${estudiante.telefono}\n`;
        if (curso) respuesta += `• **Curso:** ${curso.nombre}\n`;
        respuesta += `• **Estado:** ${estudiante.activo ? '✅ Activo' : '❌ Inactivo'}\n\n`;
        
        // Resumen Financiero
        respuesta += `💰 **RESUMEN FINANCIERO**\n`;
        respuesta += `• **Total pagos:** ${perfil.resumen.totalPagos}\n`;
        respuesta += `• **Pagos completados:** ${perfil.resumen.pagosCompletados}\n`;
        respuesta += `• **Pagos pendientes:** ${perfil.resumen.pagosPendientes}\n`;
        respuesta += `• **Monto pagado:** $${perfil.resumen.montoPagado.toFixed(2)}\n`;
        respuesta += `• **Monto pendiente:** $${perfil.resumen.montoPendiente.toFixed(2)}\n\n`;
        
        // Rendimiento Académico
        respuesta += `📊 **RENDIMIENTO ACADÉMICO**\n`;
        respuesta += `• **Inasistencias totales:** ${perfil.resumen.totalInasistencias}\n`;
        respuesta += `• **Calificaciones registradas:** ${perfil.resumen.totalCalificaciones}\n`;
        respuesta += `• **Promedio de notas:** ${perfil.resumen.promedioNotas}/20\n\n`;
        
        // Últimos registros
        if (perfil.pagos.length > 0) {
            respuesta += `📅 **ÚLTIMOS PAGOS**\n`;
            const ultimosPagos = perfil.pagos
                .sort((a,b) => new Date(b.fechaPago || 0) - new Date(a.fechaPago || 0))
                .slice(0, 3);
            
            ultimosPagos.forEach(pago => {
                const estado = pago.estado === 'pagado' ? '✅' : '⚠️';
                respuesta += `• ${estado} $${pago.monto} - ${pago.fechaPago || 'Sin fecha'}\n`;
            });
            respuesta += `\n`;
        }
        
        if (perfil.calificaciones.length > 0) {
            respuesta += `📝 **ÚLTIMAS CALIFICACIONES**\n`;
            const ultimasCalificaciones = perfil.calificaciones
                .sort((a,b) => new Date(b.fecha || 0) - new Date(a.fecha || 0))
                .slice(0, 3);
            
            ultimasCalificaciones.forEach(cal => {
                respuesta += `• ${cal.nota}/20 - ${cal.observaciones || 'Sin observaciones'}\n`;
            });
            respuesta += `\n`;
        }
        
        // Advertencia si hay múltiples resultados
        if (perfil.otrosCoincidentes) {
            respuesta += `⚠️ **NOTA:** Se encontraron ${perfil.otrosCoincidentes.length} estudiantes más con nombres similares.\n`;
            respuesta += `Para resultados más precisos, incluye ambos nombres y apellidos.\n\n`;
        }
        
        respuesta += `🔍 **ID del estudiante:** ${estudiante.id || 'N/A'}`;
        
        return respuesta;
    }

    async handleBusquedaEstudiante(entities, rawMessage) {
        if (!entities.nombre) {
            const sugerencias = [
                "buscar estudiante **María González**",
                "información de **Carlos Rodríguez**",
                "estudiante **Ana Martínez Pérez**"
            ];
            
            return {
                text: `👤 **¿Qué estudiante estás buscando?**\n\nPor favor, dime su **nombre completo** (nombre y apellido).\n\n💡 **Ejemplos:**\n• "${sugerencias[0]}"\n• "${sugerencias[1]}"\n• "${sugerencias[2]}"`,
                data: null
            };
        }
        
        const estudiantesEncontrados = this.buscarEstudiantesPorNombreYApellido(
            entities.nombre, 
            this.systemData.estudiantes
        );
        
        if (estudiantesEncontrados.length === 0) {
            // Intentar búsqueda más flexible
            const sugerencias = this.buscarEstudiantesSimilaridad(entities.nombre, this.systemData.estudiantes);
            
            if (sugerencias.length > 0) {
                let respuesta = `❌ **No encontré un estudiante exacto con el nombre \"${entities.nombre}\"**\n\n`;
                respuesta += `**¿Quizás quisiste decir uno de estos?**\n\n`;
                
                sugerencias.slice(0, 3).forEach((est, i) => {
                    const nombreCompleto = this.formatearNombreCompleto(est);
                    const curso = this.systemData.cursos.find(c => c.id === est.cursoId);
                    respuesta += `${i+1}. **${nombreCompleto}**\n   📚 ${curso ? curso.nombre : 'Sin curso'} | ${est.activo ? '✅ Activo' : '❌ Inactivo'}\n`;
                });
                
                respuesta += `\n💡 **Para mejores resultados:**\n• Incluye ambos nombres y apellidos\n• Usa el formato: "estudiante **Nombre Apellido**"\n• Verifica la ortografía`;
                
                return {
                    text: respuesta,
                    data: { 
                        type: 'sugerencias_busqueda', 
                        sugerencias: sugerencias 
                    }
                };
            }
            
            return {
                text: `❌ **Estudiante no encontrado**\n\nNo encontré ningún estudiante con el nombre "${entities.nombre}".\n\n🔍 **Sugerencias de búsqueda:**\n1. Verifica la ortografía\n2. Incluye nombre y apellido\n3. Usa el formato: "estudiante **Nombre Apellido**"`,
                data: null
            };
        }
        
        if (estudiantesEncontrados.length === 1) {
            const { estudiante } = estudiantesEncontrados[0];
            const curso = this.systemData.cursos.find(c => c.id === estudiante.cursoId);
            const nombreCompleto = this.formatearNombreCompleto(estudiante);
            
            return {
                text: `✅ **Estudiante encontrado**\n\n👤 **${nombreCompleto}**\n📧 ${estudiante.email || 'Sin email'}\n📞 ${estudiante.telefono || 'Sin teléfono'}\n📚 Curso: ${curso ? curso.nombre : 'No asignado'}\n📊 Estado: ${estudiante.activo ? 'Activo ✅' : 'Inactivo ❌'}\n\n💡 **Para más información:**\n• "perfil completo de ${nombreCompleto}"\n• "pagos de ${nombreCompleto}"\n• "calificaciones de ${nombreCompleto}"`,
                data: {
                    type: 'estudiante_info',
                    estudiante: estudiante,
                    curso: curso
                }
            };
        } else {
            // Múltiples resultados encontrados
            let respuesta = `🔍 **Encontré ${estudiantesEncontrados.length} estudiantes con nombres similares:**\n\n`;
            
            estudiantesEncontrados.forEach((result, i) => {
                const { estudiante, score } = result;
                const nombreCompleto = this.formatearNombreCompleto(estudiante);
                const curso = this.systemData.cursos.find(c => c.id === estudiante.cursoId);
                const matchPercentage = Math.min(Math.round(score), 99);
                
                respuesta += `${i+1}. **${nombreCompleto}** (${matchPercentage}% coincidencia)\n`;
                respuesta += `   📚 ${curso ? curso.nombre : 'Sin curso'} | ${estudiante.activo ? '✅ Activo' : '❌ Inactivo'}\n`;
            });
            
            respuesta += `\n💡 **Para seleccionar uno específico:**\n• Incluye el **nombre completo**\n• Usa: "perfil completo de **Nombre Apellido**"\n• Agrega el **número de cédula** si está disponible`;
            
            return {
                text: respuesta,
                data: {
                    type: 'multiple_estudiantes',
                    estudiantes: estudiantesEncontrados.map(r => r.estudiante)
                }
            };
        }
    }

    async handleBusquedaEstudiantesMultiple(entities) {
        let estudiantes = this.systemData.estudiantes;
        
        // Filtrar por estado si se especifica
        if (entities.estado) {
            estudiantes = estudiantes.filter(e => 
                entities.estado === 'activo' ? e.activo : !e.activo
            );
        }
        
        // Filtrar por curso si se especifica
        if (entities.curso) {
            const cursoMatch = this.systemData.cursos.find(c => 
                c.nombre.toLowerCase().includes(entities.curso.toLowerCase())
            );
            
            if (cursoMatch) {
                estudiantes = estudiantes.filter(e => e.cursoId === cursoMatch.id);
            }
        }
        
        if (estudiantes.length === 0) {
            let mensaje = "👥 **No se encontraron estudiantes**\n\n";
            
            if (entities.estado) {
                mensaje += `Con el estado: ${entities.estado}\n`;
            }
            if (entities.curso) {
                mensaje += `En el curso: ${entities.curso}\n`;
            }
            
            mensaje += "\n💡 **Intenta con:**\n• \"estudiantes activos\"\n• \"estudiantes del curso de programación\"\n• \"todos los estudiantes\"";
            
            return {
                text: mensaje,
                data: null
            };
        }
        
        const estudiantesActivos = estudiantes.filter(e => e.activo).length;
        
        let respuesta = `👥 **LISTA DE ESTUDIANTES**\n\n`;
        respuesta += `📊 **Estadísticas:**\n`;
        respuesta += `• **Total:** ${estudiantes.length} estudiantes\n`;
        respuesta += `• **Activos:** ${estudiantesActivos}\n`;
        respuesta += `• **Inactivos:** ${estudiantes.length - estudiantesActivos}\n\n`;
        
        if (entities.curso) {
            respuesta += `📚 **Curso:** ${entities.curso}\n\n`;
        }
        if (entities.estado) {
            respuesta += `📊 **Estado:** ${entities.estado}\n\n`;
        }
        
        // Mostrar primeros 10 estudiantes
        respuesta += `**Primeros ${Math.min(10, estudiantes.length)} estudiantes:**\n`;
        
        estudiantes.slice(0, 10).forEach((est, i) => {
            const nombreCompleto = this.formatearNombreCompleto(est);
            respuesta += `${i+1}. ${nombreCompleto} - ${est.activo ? '✅' : '❌'}\n`;
        });
        
        if (estudiantes.length > 10) {
            respuesta += `\n... y ${estudiantes.length - 10} estudiantes más\n`;
        }
        
        respuesta += `\n💡 **Para ver detalles específicos:**\n• "perfil completo de [nombre]"\n• "estudiante [nombre completo]"`;
        
        return {
            text: respuesta,
            data: {
                type: 'lista_estudiantes',
                estudiantes: estudiantes,
                total: estudiantes.length,
                activos: estudiantesActivos,
                filtros: entities
            }
        };
    }

    async handleEstudiantesPorCurso(entities) {
        if (!entities.curso) {
            // Mostrar lista de cursos disponibles
            const cursosDisponibles = this.systemData.cursos.slice(0, 5).map(c => c.nombre).join(', ');
            return {
                text: `📚 **¿De qué curso quieres ver los estudiantes?**\n\nAlgunos cursos disponibles:\n• ${cursosDisponibles.replace(/, /g, '\n• ')}\n\n💡 **Ejemplos:**\n• "estudiantes del curso de **programación**"\n• "alumnos de **matemáticas**"\n• "curso **inglés avanzado**"`,
                data: null
            };
        }
        
        const curso = this.systemData.cursos.find(c => 
            c.nombre.toLowerCase().includes(entities.curso.toLowerCase())
        );
        
        if (!curso) {
            // Intentar encontrar cursos similares
            const cursosSimilares = this.systemData.cursos.filter(c => 
                c.nombre.toLowerCase().includes(entities.curso.toLowerCase().substring(0, 3))
            );
            
            if (cursosSimilares.length > 0) {
                let respuesta = `❌ **No encontré el curso "${entities.curso}"**\n\n`;
                respuesta += `**¿Quizás quisiste decir uno de estos?**\n\n`;
                
                cursosSimilares.slice(0, 3).forEach((c, i) => {
                    respuesta += `${i+1}. **${c.nombre}**\n`;
                });
                
                return {
                    text: respuesta,
                    data: { 
                        type: 'cursos_similares', 
                        cursos: cursosSimilares 
                    }
                };
            }
            
            return {
                text: `❌ **Curso no encontrado**\n\nNo encontré el curso "${entities.curso}".\n\n💡 **Sugerencias:**\n• Verifica la ortografía\n• Usa el nombre completo del curso\n• Pregunta: "¿qué cursos hay disponibles?"`,
                data: null
            };
        }
        
        const estudiantesCurso = this.systemData.estudiantes.filter(est => est.cursoId === curso.id);
        
        if (estudiantesCurso.length === 0) {
            return {
                text: `📚 **Curso: ${curso.nombre}**\n\n👥 **No hay estudiantes inscritos**\n\nEste curso no tiene estudiantes inscritos actualmente.\n\n💡 **Puedes:**\n• Inscribir nuevos estudiantes\n• Consultar otros cursos\n• Ver estudiantes activos`,
                data: null
            };
        }
        
        const estudiantesActivos = estudiantesCurso.filter(est => est.activo).length;
        
        let respuesta = `📚 **CURSO: ${curso.nombre.toUpperCase()}**\n\n`;
        respuesta += `👥 **ESTADÍSTICAS DEL CURSO**\n`;
        respuesta += `• **Total estudiantes:** ${estudiantesCurso.length}\n`;
        respuesta += `• **Estudiantes activos:** ${estudiantesActivos}\n`;
        respuesta += `• **Estudiantes inactivos:** ${estudiantesCurso.length - estudiantesActivos}\n\n`;
        
        respuesta += `**LISTA DE ESTUDIANTES:**\n`;
        
        estudiantesCurso.forEach((est, i) => {
            const nombreCompleto = this.formatearNombreCompleto(est);
            respuesta += `${i+1}. ${nombreCompleto} - ${est.activo ? '✅ Activo' : '❌ Inactivo'}\n`;
        });
        
        respuesta += `\n💡 **Acciones rápidas:**\n• "perfil completo de [nombre]"\n• "pagos pendientes del curso"\n• "calificaciones del curso ${curso.nombre}"`;
        
        return {
            text: respuesta,
            data: {
                type: 'lista_estudiantes_curso',
                curso: curso,
                estudiantes: estudiantesCurso,
                total: estudiantesCurso.length,
                activos: estudiantesActivos
            }
        };
    }

    async handlePagosEstudiante(entities) {
        if (!entities.nombre) {
            return {
                text: "💰 **¿De qué estudiante quieres ver los pagos?**\n\nPor favor, dime su **nombre completo**.\n\nEjemplo: \"pagos de **Juan Pérez Rodríguez**\"",
                data: null
            };
        }
        
        const estudiantesEncontrados = this.buscarEstudiantesPorNombreYApellido(
            entities.nombre, 
            this.systemData.estudiantes
        );
        
        if (estudiantesEncontrados.length === 0) {
            return {
                text: `❌ **No encontré al estudiante "${entities.nombre}"**\n\nVerifica el nombre e inténtalo de nuevo.\n\n💡 **Sugerencia:** Incluye ambos nombres y apellidos.`,
                data: null
            };
        }
        
        // Tomar el mejor resultado
        const { estudiante } = estudiantesEncontrados[0];
        const pagosEstudiante = this.systemData.pagos.filter(p => p.estudianteId === estudiante.id);
        const nombreCompleto = this.formatearNombreCompleto(estudiante);
        
        if (pagosEstudiante.length === 0) {
            return {
                text: `💰 **PAGOS DE ${nombreCompleto.toUpperCase()}**\n\n📊 **No hay pagos registrados**\n\nEl estudiante no tiene pagos registrados en el sistema.\n\n💡 **Puedes:**\n• Registrar nuevos pagos\n• Consultar otros estudiantes\n• Ver pagos pendientes generales`,
                data: {
                    type: 'pagos_estudiante',
                    estudiante: estudiante,
                    pagos: [],
                    resumen: { total: 0, completados: 0, pendientes: 0, montoTotal: 0 }
                }
            };
        }
        
        const pagosCompletados = pagosEstudiante.filter(p => p.estado === 'pagado');
        const pagosPendientes = pagosEstudiante.filter(p => p.estado !== 'pagado');
        
        const montoTotal = pagosEstudiante.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
        const montoPagado = pagosCompletados.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
        const montoPendiente = pagosPendientes.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
        
        let respuesta = `💰 **PAGOS DE ${nombreCompleto.toUpperCase()}**\n\n`;
        respuesta += `📊 **RESUMEN FINANCIERO**\n`;
        respuesta += `• **Total pagos:** ${pagosEstudiante.length}\n`;
        respuesta += `• **Pagos completados:** ${pagosCompletados.length}\n`;
        respuesta += `• **Pagos pendientes:** ${pagosPendientes.length}\n`;
        respuesta += `• **Monto total:** $${montoTotal.toFixed(2)}\n`;
        respuesta += `• **Monto pagado:** $${montoPagado.toFixed(2)}\n`;
        respuesta += `• **Monto pendiente:** $${montoPendiente.toFixed(2)}\n\n`;
        
        if (pagosPendientes.length > 0) {
            respuesta += `⚠️ **PAGOS PENDIENTES**\n`;
            pagosPendientes.slice(0, 3).forEach(p => {
                respuesta += `• $${p.monto || '0.00'} - ${p.concepto || 'Sin concepto'} (${p.estado || 'pendiente'})\n`;
            });
            if (pagosPendientes.length > 3) {
                respuesta += `... y ${pagosPendientes.length - 3} más\n`;
            }
            respuesta += `\n`;
        }
        
        if (pagosCompletados.length > 0) {
            respuesta += `✅ **ÚLTIMOS PAGOS COMPLETADOS**\n`;
            const ultimosPagos = pagosCompletados
                .sort((a,b) => new Date(b.fechaPago || 0) - new Date(a.fechaPago || 0))
                .slice(0, 3);
            
            ultimosPagos.forEach(p => {
                respuesta += `• $${p.monto || '0.00'} - ${p.fechaPago || 'Sin fecha'} (${p.metodoPago || 'Sin método'})\n`;
            });
        }
        
        return {
            text: respuesta,
            data: {
                type: 'pagos_estudiante',
                estudiante: estudiante,
                pagos: pagosEstudiante,
                resumen: {
                    total: pagosEstudiante.length,
                    completados: pagosCompletados.length,
                    pendientes: pagosPendientes.length,
                    montoTotal: montoTotal,
                    montoPagado: montoPagado,
                    montoPendiente: montoPendiente
                }
            }
        };
    }

    async handleAsistenciasEstudiante(entities) {
        if (!entities.nombre) {
            return {
                text: "📅 **¿De qué estudiante quieres ver las asistencias?**\n\nPor favor, dime su **nombre completo**.\n\nEjemplo: \"asistencias de **Ana María López**\"",
                data: null
            };
        }
        
        const estudiantesEncontrados = this.buscarEstudiantesPorNombreYApellido(
            entities.nombre, 
            this.systemData.estudiantes
        );
        
        if (estudiantesEncontrados.length === 0) {
            return {
                text: `❌ **No encontré al estudiante "${entities.nombre}"**\n\nVerifica el nombre e inténtalo de nuevo.`,
                data: null
            };
        }
        
        const { estudiante } = estudiantesEncontrados[0];
        const inasistencias = this.systemData.inasistenciasEstudiantes.filter(i => i.estudianteId === estudiante.id);
        const nombreCompleto = this.formatearNombreCompleto(estudiante);
        
        // Configurar parámetros (puedes hacer esto dinámico)
        const totalClases = 30;
        const clasesAsistidas = totalClases - inasistencias.length;
        const porcentajeAsistencia = ((clasesAsistidas / totalClases) * 100).toFixed(1);
        
        let respuesta = `📅 **ASISTENCIAS DE ${nombreCompleto.toUpperCase()}**\n\n`;
        respuesta += `📊 **ESTADÍSTICAS DE ASISTENCIA**\n`;
        respuesta += `• **Total de clases:** ${totalClases}\n`;
        respuesta += `• **Clases asistidas:** ${clasesAsistidas}\n`;
        respuesta += `• **Inasistencias:** ${inasistencias.length}\n`;
        respuesta += `• **Porcentaje de asistencia:** ${porcentajeAsistencia}%\n\n`;
        
        if (inasistencias.length > 0) {
            respuesta += `📝 **REGISTRO DE INASISTENCIAS**\n`;
            
            const inasistenciasRecientes = inasistencias
                .sort((a,b) => new Date(b.fecha || 0) - new Date(a.fecha || 0))
                .slice(0, 5);
            
            inasistenciasRecientes.forEach((i, index) => {
                respuesta += `${index+1}. **${i.fecha || 'Sin fecha'}**\n`;
                if (i.justificacion) {
                    respuesta += `   📝 ${i.justificacion}\n`;
                }
            });
            
            respuesta += `\n`;
        } else {
            respuesta += `✅ **REGISTRO PERFECTO**\n`;
            respuesta += `El estudiante tiene asistencia del 100%.\n\n`;
        }
        
        // Evaluación de asistencia
        if (parseFloat(porcentajeAsistencia) < 70) {
            respuesta += `⚠️ **ALERTA DE ASISTENCIA**\n`;
            respuesta += `El estudiante tiene menos del 70% de asistencia.\n`;
            respuesta += `Se recomienda seguimiento inmediato.\n\n`;
        } else if (parseFloat(porcentajeAsistencia) < 85) {
            respuesta += `📋 **OBSERVACIÓN**\n`;
            respuesta += `La asistencia está por debajo del 85%.\n`;
            respuesta += `Se sugiere monitorear la situación.\n\n`;
        }
        
        respuesta += `💡 **Para más detalles:**\n• Consultar justificaciones específicas\n• Ver historial completo\n• Generar reporte de asistencia`;
        
        return {
            text: respuesta,
            data: {
                type: 'asistencias_estudiante',
                estudiante: estudiante,
                inasistencias: inasistencias,
                estadisticas: {
                    totalClases: totalClases,
                    clasesAsistidas: clasesAsistidas,
                    porcentajeAsistencia: porcentajeAsistencia,
                    estado: parseFloat(porcentajeAsistencia) >= 85 ? 'bueno' : 
                           parseFloat(porcentajeAsistencia) >= 70 ? 'regular' : 'crítico'
                }
            }
        };
    }

    async handleCalificacionesEstudiante(entities) {
        if (!entities.nombre) {
            return {
                text: "🎓 **¿De qué estudiante quieres ver las calificaciones?**\n\nPor favor, dime su **nombre completo**.\n\nEjemplo: \"calificaciones de **Luis Fernando Gómez**\"",
                data: null
            };
        }
        
        const estudiantesEncontrados = this.buscarEstudiantesPorNombreYApellido(
            entities.nombre, 
            this.systemData.estudiantes
        );
        
        if (estudiantesEncontrados.length === 0) {
            return {
                text: `❌ **No encontré al estudiante "${entities.nombre}"**\n\nVerifica el nombre e inténtalo de nuevo.`,
                data: null
            };
        }
        
        const { estudiante } = estudiantesEncontrados[0];
        const calificaciones = this.systemData.calificaciones.filter(c => c.estudianteId === estudiante.id);
        const nombreCompleto = this.formatearNombreCompleto(estudiante);
        
        if (calificaciones.length === 0) {
            return {
                text: `🎓 **CALIFICACIONES DE ${nombreCompleto.toUpperCase()}**\n\n📊 **No hay calificaciones registradas**\n\nEl estudiante no tiene calificaciones en el sistema.\n\n💡 **Puedes:**\n• Registrar nuevas calificaciones\n• Consultar otros estudiantes\n• Ver promedios del curso`,
                data: {
                    type: 'calificaciones_estudiante',
                    estudiante: estudiante,
                    calificaciones: [],
                    promedio: 0,
                    estado: 'sin calificaciones'
                }
            };
        }
        
        // Calcular estadísticas
        const promedio = calificaciones.reduce((sum, c) => sum + (parseFloat(c.nota) || 0), 0) / calificaciones.length;
        const calificacionesAprobatorias = calificaciones.filter(c => (parseFloat(c.nota) || 0) >= 10).length;
        const calificacionesReprobatorias = calificaciones.length - calificacionesAprobatorias;
        
        let respuesta = `🎓 **CALIFICACIONES DE ${nombreCompleto.toUpperCase()}**\n\n`;
        respuesta += `📊 **RESUMEN ACADÉMICO**\n`;
        respuesta += `• **Total calificaciones:** ${calificaciones.length}\n`;
        respuesta += `• **Promedio general:** ${promedio.toFixed(2)}/20\n`;
        respuesta += `• **Calificaciones aprobatorias:** ${calificacionesAprobatorias}\n`;
        respuesta += `• **Calificaciones reprobatorias:** ${calificacionesReprobatorias}\n`;
        respuesta += `• **Porcentaje de aprobación:** ${((calificacionesAprobatorias / calificaciones.length) * 100).toFixed(1)}%\n\n`;
        
        // Evaluación del rendimiento
        if (promedio >= 16) {
            respuesta += `🏆 **EXCELENTE RENDIMIENTO**\n`;
            respuesta += `El estudiante tiene un desempeño destacado.\n\n`;
        } else if (promedio >= 13) {
            respuesta += `✅ **BUEN RENDIMIENTO**\n`;
            respuesta += `El estudiante mantiene un buen nivel académico.\n\n`;
        } else if (promedio >= 10) {
            respuesta += `📋 **RENDIMIENTO REGULAR**\n`;
            respuesta += `El estudiante aprueba pero puede mejorar.\n\n`;
        } else {
            respuesta += `⚠️ **RENDIMIENTO BAJO**\n`;
            respuesta += `Se requiere atención y apoyo académico.\n\n`;
        }
        
        respuesta += `📝 **ÚLTIMAS CALIFICACIONES**\n`;
        
        const calificacionesRecientes = calificaciones
            .sort((a,b) => new Date(b.fecha || 0) - new Date(a.fecha || 0))
            .slice(0, 5);
        
        calificacionesRecientes.forEach((c, i) => {
            const nota = parseFloat(c.nota) || 0;
            const estado = nota >= 10 ? '✅' : '❌';
            respuesta += `${i+1}. ${estado} **${nota}/20** - ${c.materia || 'Sin materia'}\n`;
            if (c.observaciones) {
                respuesta += `   📝 ${c.observaciones.substring(0, 50)}${c.observaciones.length > 50 ? '...' : ''}\n`;
            }
        });
        
        if (calificaciones.length > 5) {
            respuesta += `\n... y ${calificaciones.length - 5} calificaciones más\n`;
        }
        
        respuesta += `\n💡 **Recomendaciones:**\n• Reforzar áreas con calificaciones bajas\n• Mantener el buen rendimiento\n• Consultar materias específicas`;
        
        return {
            text: respuesta,
            data: {
                type: 'calificaciones_estudiante',
                estudiante: estudiante,
                calificaciones: calificaciones,
                estadisticas: {
                    promedio: promedio,
                    total: calificaciones.length,
                    aprobatorias: calificacionesAprobatorias,
                    reprobatorias: calificacionesReprobatorias,
                    porcentajeAprobacion: (calificacionesAprobatorias / calificaciones.length) * 100,
                    estado: promedio >= 16 ? 'excelente' : 
                           promedio >= 13 ? 'bueno' : 
                           promedio >= 10 ? 'regular' : 'bajo'
                }
            }
        };
    }

    async handleEstadisticasGenerales() {
        const { estudiantes, cursos, pagos, calificaciones, inasistenciasEstudiantes } = this.systemData;
        
        // Calcular estadísticas
        const estudiantesActivos = estudiantes.filter(e => e.activo).length;
        const pagosCompletados = pagos.filter(p => p.estado === 'pagado');
        const pagosPendientes = pagos.filter(p => p.estado !== 'pagado');
        
        const totalRecaudado = pagosCompletados.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
        const totalPendiente = pagosPendientes.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
        
        const promedioGeneral = calificaciones.length > 0 ? 
            (calificaciones.reduce((sum, c) => sum + (parseFloat(c.nota) || 0), 0) / calificaciones.length).toFixed(2) : '0.00';
        
        const cursosActivos = cursos.filter(c => c.activo !== false).length;
        const estudiantesPorCurso = cursos.map(curso => {
            const estudiantesCurso = estudiantes.filter(e => e.cursoId === curso.id).length;
            return { curso: curso.nombre, cantidad: estudiantesCurso };
        }).filter(item => item.cantidad > 0);
        
        let respuesta = `📊 **ESTADÍSTICAS GENERALES DEL SISTEMA**\n\n`;
        
        respuesta += `👥 **ESTUDIANTES**\n`;
        respuesta += `• **Total:** ${estudiantes.length}\n`;
        respuesta += `• **Activos:** ${estudiantesActivos}\n`;
        respuesta += `• **Inactivos:** ${estudiantes.length - estudiantesActivos}\n`;
        respuesta += `• **Tasa de actividad:** ${((estudiantesActivos / estudiantes.length) * 100).toFixed(1)}%\n\n`;
        
        respuesta += `📚 **CURSOS**\n`;
        respuesta += `• **Total:** ${cursos.length}\n`;
        respuesta += `• **Activos:** ${cursosActivos}\n`;
        respuesta += `• **Estudiantes por curso (promedio):** ${cursos.length > 0 ? (estudiantes.length / cursos.length).toFixed(1) : 0}\n\n`;
        
        if (estudiantesPorCurso.length > 0) {
            respuesta += `**Distribución por curso:**\n`;
            estudiantesPorCurso.slice(0, 3).forEach(item => {
                respuesta += `• ${item.curso}: ${item.cantidad} estudiantes\n`;
            });
            if (estudiantesPorCurso.length > 3) {
                respuesta += `... y ${estudiantesPorCurso.length - 3} cursos más\n`;
            }
            respuesta += `\n`;
        }
        
        respuesta += `💰 **FINANZAS**\n`;
        respuesta += `• **Pagos registrados:** ${pagos.length}\n`;
        respuesta += `• **Pagos completados:** ${pagosCompletados.length}\n`;
        respuesta += `• **Pagos pendientes:** ${pagosPendientes.length}\n`;
        respuesta += `• **Total recaudado:** $${totalRecaudado.toFixed(2)}\n`;
        respuesta += `• **Total pendiente:** $${totalPendiente.toFixed(2)}\n`;
        respuesta += `• **Tasa de cobranza:** ${pagos.length > 0 ? ((pagosCompletados.length / pagos.length) * 100).toFixed(1) : 0}%\n\n`;
        
        respuesta += `🎓 **RENDIMIENTO ACADÉMICO**\n`;
        respuesta += `• **Calificaciones registradas:** ${calificaciones.length}\n`;
        respuesta += `• **Promedio general:** ${promedioGeneral}/20\n`;
        respuesta += `• **Inasistencias totales:** ${inasistenciasEstudiantes.length}\n`;
        respuesta += `• **Promedio de inasistencias por estudiante:** ${estudiantes.length > 0 ? (inasistenciasEstudiantes.length / estudiantes.length).toFixed(1) : 0}\n\n`;
        
        respuesta += `📈 **RESUMEN DEL SISTEMA**\n`;
        respuesta += `✅ **Fortalezas:**\n`;
        respuesta += `• ${estudiantesActivos} estudiantes activos\n`;
        respuesta += `• $${totalRecaudado.toFixed(2)} recaudados\n`;
        respuesta += `• ${pagosCompletados.length} pagos completados\n\n`;
        
        respuesta += `⚠️ **Áreas de oportunidad:**\n`;
        if (pagosPendientes.length > 0) {
            respuesta += `• ${pagosPendientes.length} pagos pendientes\n`;
        }
        if (parseFloat(promedioGeneral) < 12) {
            respuesta += `• Promedio académico bajo\n`;
        }
        if (inasistenciasEstudiantes.length > estudiantes.length * 0.5) {
            respuesta += `• Alta tasa de inasistencias\n`;
        }
        
        respuesta += `\n💡 **Recomendaciones:**\n• Seguimiento a pagos pendientes\n• Apoyo a estudiantes con bajo rendimiento\n• Monitoreo de asistencia`;
        
        return {
            text: respuesta,
            data: {
                type: 'estadisticas_generales',
                estudiantes: {
                    total: estudiantes.length,
                    activos: estudiantesActivos,
                    tasaActividad: (estudiantesActivos / estudiantes.length) * 100
                },
                cursos: {
                    total: cursos.length,
                    activos: cursosActivos,
                    distribucion: estudiantesPorCurso
                },
                finanzas: {
                    totalPagos: pagos.length,
                    completados: pagosCompletados.length,
                    pendientes: pagosPendientes.length,
                    recaudado: totalRecaudado,
                    pendiente: totalPendiente,
                    tasaCobranza: (pagosCompletados.length / pagos.length) * 100
                },
                rendimiento: {
                    calificaciones: calificaciones.length,
                    promedio: promedioGeneral,
                    inasistencias: inasistenciasEstudiantes.length,
                    promedioInasistencias: estudiantes.length > 0 ? (inasistenciasEstudiantes.length / estudiantes.length) : 0
                }
            }
        };
    }

    async handleCursoInfo(entities) {
        if (!entities.curso) {
            const cursosDisponibles = this.systemData.cursos.slice(0, 5).map(c => c.nombre).join(', ');
            return {
                text: `📚 **¿Sobre qué curso quieres información?**\n\nCursos disponibles:\n• ${cursosDisponibles.replace(/, /g, '\n• ')}\n\nEjemplo: "información del curso de **programación**"`,
                data: null
            };
        }
        
        const curso = this.systemData.cursos.find(c => 
            c.nombre.toLowerCase().includes(entities.curso.toLowerCase())
        );
        
        if (!curso) {
            return {
                text: `❌ **Curso no encontrado**\n\nNo encontré el curso "${entities.curso}".\n\n💡 **Sugerencias:**\n• Verifica la ortografía\n• Consulta la lista de cursos disponibles\n• Pregunta: "¿qué cursos hay?"`,
                data: null
            };
        }
        
        const estudiantesCurso = this.systemData.estudiantes.filter(e => e.cursoId === curso.id);
        const estudiantesActivos = estudiantesCurso.filter(e => e.activo).length;
        
        let respuesta = `📚 **INFORMACIÓN DEL CURSO**\n\n`;
        respuesta += `**${curso.nombre.toUpperCase()}**\n\n`;
        
        if (curso.descripcion) {
            respuesta += `**Descripción:**\n${curso.descripcion}\n\n`;
        }
        
        respuesta += `📊 **ESTADÍSTICAS DEL CURSO**\n`;
        respuesta += `• **Total estudiantes:** ${estudiantesCurso.length}\n`;
        respuesta += `• **Estudiantes activos:** ${estudiantesActivos}\n`;
        respuesta += `• **Estudiantes inactivos:** ${estudiantesCurso.length - estudiantesActivos}\n`;
        
        if (curso.fechaInicio) {
            respuesta += `• **Fecha de inicio:** ${curso.fechaInicio}\n`;
        }
        if (curso.fechaFin) {
            respuesta += `• **Fecha de finalización:** ${curso.fechaFin}\n`;
        }
        if (curso.horario) {
            respuesta += `• **Horario:** ${curso.horario}\n`;
        }
        
        respuesta += `\n💡 **Acciones relacionadas:**\n• "estudiantes del curso ${curso.nombre}"\n• "calificaciones del curso ${curso.nombre}"\n• "pagos del curso ${curso.nombre}"`;
        
        return {
            text: respuesta,
            data: {
                type: 'curso_info',
                curso: curso,
                estudiantes: estudiantesCurso,
                estadisticas: {
                    total: estudiantesCurso.length,
                    activos: estudiantesActivos
                }
            }
        };
    }

    handleHelpCommand() {
        const comandos = [
            "**👥 ESTUDIANTES**",
            "• `perfil completo de [nombre]` - Información detallada",
            "• `estudiante [nombre]` - Buscar estudiante",
            "• `estudiantes activos` - Lista de estudiantes activos",
            "• `estudiantes del curso [nombre]` - Estudiantes por curso",
            "",
            "**💰 PAGOS**",
            "• `pagos de [nombre]` - Historial de pagos",
            "• `pagos pendientes` - Deudas del sistema",
            "• `estado de pagos` - Resumen financiero",
            "• `deudas del curso [nombre]` - Deudas por curso específico",
            "",
            "**📚 CURSOS**",
            "• `curso [nombre]` - Información del curso",
            "• `cursos disponibles` - Lista de cursos",
            "• `estudiantes por curso` - Distribución",
            "",
            "**🎓 ACADÉMICO**",
            "• `calificaciones de [nombre]` - Notas del estudiante",
            "• `asistencias de [nombre]` - Registro de asistencia",
            "• `promedio de [nombre]` - Rendimiento académico",
            "",
            "**📄 CERTIFICADOS AUTOMÁTICOS**",
            "• `certificados` - Menú de certificados",
            "• `generar 5 certificados con plantilla [nombre]` - Generar en lote",
            "• `mostrar plantillas` - Ver plantillas disponibles",
            "• `campos de [plantilla]` - Ver campos de plantilla",
            "",
            "**📊 REPORTES**",
            "• `estadísticas` - Resumen del sistema",
            "• `resumen general` - Informe completo",
            "• `reporte de pagos` - Estado financiero",
            "",
            "**⚙️ SISTEMA**",
            "• `actualizar datos` - Refrescar información",
            "• `limpiar chat` - Borrar conversación",
            "• `ayuda` - Mostrar esta ayuda"
        ];
        
        return {
            text: `🤖 **AYUDA - COMANDOS DISPONIBLES**\n\n${comandos.join('\n')}\n\n💡 **Consejo:** Puedes usar lenguaje natural. Por ejemplo:\n• "Muéstrame el perfil de María González"\n• "¿Quién debe pagos este mes?"\n• "Necesito las calificaciones de Carlos"\n• "Hazme 3 certificados con la plantilla Básica"\n• "¿Quién debe del curso de programación?"`,
            data: { type: 'help', comandos: comandos }
        };
    }

    handleClearChat() {
        setTimeout(() => {
            this.clearConversation();
        }, 100);
        
        return {
            text: "🧹 **Limpiando la conversación...**\n\nLa conversación será borrada en un momento.",
            data: null
        };
    }

    async handleRefreshData() {
        const loaded = await this.loadAllSystemData(true);
        
        return {
            text: `🔄 **DATOS ACTUALIZADOS**\n\nSe han cargado ${loaded} módulos del sistema.\n\nLa información está ahora actualizada y lista para consultas.`,
            data: { 
                type: 'refresh_data',
                modulosCargados: loaded,
                timestamp: new Date().toISOString()
            }
        };
    }

    async handleGeneralQuery(userMessage) {
        const lowerMessage = userMessage.toLowerCase().trim();
        
        // Respuestas predefinidas para preguntas comunes
        const responses = {
            'hola': '¡Hola! 👋 Soy **Zeq**, tu asistente inteligente. ¿En qué puedo ayudarte hoy? Pregúntame sobre estudiantes, cursos, pagos, certificados o cualquier tema del sistema.',
            'buenos días': '¡Buenos días! ☀️ Estoy aquí para ayudarte con la gestión educativa. ¿Qué necesitas consultar?',
            'buenas tardes': '¡Buenas tardes! 🌇 Listo para asistirte en lo que necesites.',
            'buenas noches': '¡Buenas noches! 🌙 En qué puedo ayudarte en este momento.',
            'gracias': '¡De nada! 😊 Estoy aquí para ayudarte cuando lo necesites.',
            'adiós': '¡Hasta luego! 👋 Recuerda que estoy disponible 24/7 para ayudarte.',
            'chao': '¡Nos vemos! 😊 Vuelve cuando necesites ayuda.',
            'qué puedes hacer': 'Puedo ayudarte con:\n\n👥 **Gestión de estudiantes**\n💰 **Control de pagos**\n📚 **Administración de cursos**\n🎓 **Seguimiento académico**\n📄 **Certificados automáticos**\n📊 **Reportes y estadísticas**\n\nSolo pregúntame en lenguaje natural.',
            'cómo estás': '¡Estoy muy bien! 😊 Listo para ayudarte con cualquier consulta del sistema.',
            'quién eres': 'Soy **Zeq**, tu asistente virtual inteligente especializado en gestión educativa. Versión 4.0 con capacidades mejoradas de búsqueda y análisis.',
            'versión': '🤖 **Zeq Assistant - Versión 4.0**\n\n**Nuevas características:**\n• Búsqueda inteligente por nombre y apellido\n• NLP mejorado\n• Módulo de certificados automáticos\n• Monitoreo en tiempo real\n• Reportes detallados\n• Interfaz optimizada\n• **Nuevo:** Filtro de deudas por curso específico'
        };
        
        // Verificar respuestas predefinidas
        for (const [key, response] of Object.entries(responses)) {
            if (lowerMessage === key || lowerMessage.includes(key)) {
                return { text: response, data: null };
            }
        }
        
        // Si es una pregunta específica pero no la reconoció
        const palabrasClave = ['estudiante', 'pago', 'curso', 'calificación', 'asistencia', 'nota', 'deuda', 'certificado', 'plantilla'];
        const tienePalabraClave = palabrasClave.some(palabra => lowerMessage.includes(palabra));
        
        if (tienePalabraClave) {
            return {
                text: `🤔 **Estoy analizando tu consulta:** "${userMessage}"\n\nParece que necesitas información específica. Para darte la mejor respuesta:\n\n💡 **Por favor, sé más específico:**\n• "perfil completo de **Nombre Apellido**"\n• "pagos pendientes de **María González**"\n• "estudiantes del curso de **programación**"\n• "generar 3 certificados con **plantilla Básica**"\n• "**deudas del curso de matemáticas**" (¡Nuevo!)\n\n🔍 **O intenta con:**\n• "ayuda" - para ver todos los comandos\n• "estadísticas" - para un resumen del sistema`,
                data: null
            };
        }
        
        // Respuesta general
        return {
            text: `🤔 **He recibido tu mensaje:** "${userMessage}"\n\nComo asistente inteligente, puedo ayudarte con:\n\n👥 **Estudiantes:** Información, búsqueda, perfiles\n💰 **Pagos:** Historial, deudas, estados\n📚 **Cursos:** Información, estudiantes, horarios\n🎓 **Académico:** Calificaciones, asistencias\n📄 **Certificados:** Generación automática, plantillas\n📊 **Reportes:** Estadísticas, resúmenes\n\n💡 **Ejemplos de preguntas:**\n• "perfil completo de Juan Pérez"\n• "pagos pendientes este mes"\n• "estadísticas del sistema"\n• "generar 5 certificados con plantilla Básica"\n• "**deudas del curso de inglés**" (¡Nueva función!)\n• "ayuda" para ver todos los comandos`,
            data: null
        };
    }

    // ============================
    // MÉTODOS AUXILIARES
    // ============================

    showNotification(message) {
        try {
            // Actualizar contador de notificaciones
            let count = parseInt(this.elements.notificationCount.textContent || '0');
            count++;
            
            this.elements.notificationCount.textContent = count > 99 ? '99+' : count.toString();
            this.elements.notificationCount.style.display = 'flex';
            this.elements.notificationDot.style.display = 'block';
            
            // Efecto visual
            this.elements.chatbotButton.classList.add('pulse');
            setTimeout(() => {
                this.elements.chatbotButton.classList.remove('pulse');
            }, 1500);
            
            // Mostrar toast si no está abierto
            if (!this.isOpen) {
                this.showToast(message, 'info');
            }
        } catch (error) {
            console.error('Error mostrando notificación:', error);
        }
    }

    hideNotification() {
        try {
            this.elements.notificationCount.style.display = 'none';
            this.elements.notificationDot.style.display = 'none';
            this.elements.notificationCount.textContent = '0';
        } catch (error) {
            console.error('Error ocultando notificación:', error);
        }
    }

    showToast(message, type = 'info', duration = 3000) {
        try {
            let toastContainer = document.getElementById('zeqToastContainer');
            if (!toastContainer) {
                toastContainer = document.createElement('div');
                toastContainer.id = 'zeqToastContainer';
                toastContainer.style.cssText = `
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    z-index: 1000000;
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                `;
                document.body.appendChild(toastContainer);
            }
            
            const toastId = 'toast-' + Date.now();
            const colors = {
                success: '#4CAF50',
                error: '#f44336',
                warning: '#ff9800',
                info: '#2196F3'
            };
            
            const toast = document.createElement('div');
            toast.id = toastId;
            toast.style.cssText = `
                background: ${colors[type] || colors.info};
                color: white;
                padding: 12px 20px;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                animation: slideInRight 0.3s ease;
                max-width: 350px;
                font-size: 14px;
                line-height: 1.4;
                display: flex;
                align-items: center;
                gap: 10px;
            `;
            
            const icons = {
                success: '✅',
                error: '❌',
                warning: '⚠️',
                info: 'ℹ️'
            };
            
            toast.innerHTML = `
                <span style="font-size: 16px;">${icons[type] || '💬'}</span>
                <span>${message}</span>
            `;
            
            toastContainer.appendChild(toast);
            
            // Auto-eliminar después de la duración
            setTimeout(() => {
                const toastEl = document.getElementById(toastId);
                if (toastEl) {
                    toastEl.style.animation = 'slideOutRight 0.3s ease';
                    setTimeout(() => {
                        if (toastEl.parentNode) {
                            toastEl.parentNode.removeChild(toastEl);
                        }
                    }, 300);
                }
            }, duration);
            
            // Agregar animaciones CSS si no existen
            if (!document.getElementById('zeqToastAnimations')) {
                const style = document.createElement('style');
                style.id = 'zeqToastAnimations';
                style.textContent = `
                    @keyframes slideInRight {
                        from {
                            transform: translateX(100%);
                            opacity: 0;
                        }
                        to {
                            transform: translateX(0);
                            opacity: 1;
                        }
                    }
                    
                    @keyframes slideOutRight {
                        from {
                            transform: translateX(0);
                            opacity: 1;
                        }
                        to {
                            transform: translateX(100%);
                            opacity: 0;
                        }
                    }
                `;
                document.head.appendChild(style);
            }
            
        } catch (error) {
            console.error('Error mostrando toast:', error);
        }
    }

    showWelcomeMessage() {
        const welcomeMessage = `🤖 **¡HOLA! SOY ZEQ - VERSIÓN 4.0** 

✨ **NUEVAS CAPACIDADES:**
✅ **Búsqueda Inteligente** - Encuentro estudiantes por nombre y apellido
✅ **NLP Avanzado** - Entiendo lenguaje natural complejo
✅ **Certificados Automáticos** - Generación masiva con plantillas
✅ **Monitoreo en Tiempo Real** - Detecto cambios automáticamente
✅ **Perfiles Completos** - Información integrada de todos los módulos
✅ **Reportes Detallados** - Estadísticas y análisis completos
✅ **✅ NUEVO: Filtro de deudas por curso** - Ve solo estudiantes con deudas específicas

🔍 **BÚSQUEDA MEJORADA:**
• "perfil completo de **María González Pérez**"
• "estudiante **Carlos Rodríguez Mendoza**"
• "pagos de **Ana Martínez López**"

📄 **CERTIFICADOS AUTOMÁTICOS:**
• "generar 5 certificados con plantilla **Básica**"
• "certificados masivos con **plantilla Avanzada**"
• "mostrar plantillas disponibles"
• "campos de plantilla **Diploma**"

💰 **NUEVO: DEUDAS POR CURSO ESPECÍFICO:**
• "deudas del curso de **programación**" ✅
• "quien debe del curso **matemáticas**" ✅
• "pagos pendientes del curso **inglés**" ✅
• "estudiantes con deuda del curso **historia**" ✅

📊 **CONSULTAS POPULARES:**
• "estadísticas del sistema"
• "pagos pendientes"
• "estudiantes activos"
• "curso programación"

💡 **TIP:** Usa nombres completos para resultados más precisos.

¿En qué puedo ayudarte hoy?`;
        
        this.addMessage(welcomeMessage, 'bot', { type: 'welcome' });
    }

    addMessage(text, sender, data = null) {
        try {
            const { chatMessages } = this.elements;
            const messageDiv = document.createElement('div');
            messageDiv.className = `message ${sender}`;
            
            const time = new Date().toLocaleTimeString('es-ES', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: true 
            });
            
            let messageContent = this.formatMessage(text);
            
            if (data) {
                messageContent += this.formatData(data);
            }
            
            messageDiv.innerHTML = `
                <div class="message-content">
                    <div class="message-text">${messageContent}</div>
                    <div class="message-time">${time}</div>
                </div>
            `;
            
            chatMessages.appendChild(messageDiv);
            this.scrollToBottom();
            
            this.conversationHistory.push({
                text,
                sender,
                timestamp: new Date().toISOString(),
                data: data
            });
            
            this.saveConversationHistory();
            
            return messageDiv;
        } catch (error) {
            console.error('Error agregando mensaje:', error);
            return null;
        }
    }

    updateLoadingMessage(messageElement, newText) {
        try {
            const messageText = messageElement.querySelector('.message-text');
            if (messageText) {
                messageText.innerHTML = this.formatMessage(newText);
            }
        } catch (error) {
            console.error('Error actualizando mensaje:', error);
        }
    }

    formatMessage(text) {
        try {
            // Escapar HTML
            let formatted = text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
            
            // Formatear negritas
            formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            
            // Formatear listas
            formatted = formatted.replace(/•\s*(.*?)(?=\n|$)/g, '<li>$1</li>');
            formatted = formatted.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
            
            // Formatear emojis (mantener como están)
            
            // Convertir saltos de línea
            formatted = formatted.replace(/\n/g, '<br>');
            
            // Formatear código
            formatted = formatted.replace(/`([^`]+)`/g, '<code>$1</code>');
            
            return formatted;
        } catch (error) {
            console.error('Error formateando mensaje:', error);
            return text.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
        }
    }

    formatData(data) {
        if (!data) return '';
        
        try {
            let html = '<div class="message-data">';
            
            switch(data.type) {
                case 'perfil_completo':
                    const perfil = data.perfil;
                    html += `
                        <div class="data-card">
                            <h4>📊 Resumen del Perfil</h4>
                            <div class="stats-grid">
                                <div class="stat-item">
                                    <div class="stat-value">${perfil.resumen.pagosCompletados}</div>
                                    <div class="stat-label">Pagos</div>
                                </div>
                                <div class="stat-item">
                                    <div class="stat-value">${perfil.resumen.totalInasistencias}</div>
                                    <div class="stat-label">Faltas</div>
                                </div>
                                <div class="stat-item">
                                    <div class="stat-value">${perfil.resumen.promedioNotas}</div>
                                    <div class="stat-label">Promedio</div>
                                </div>
                            </div>
                        </div>
                    `;
                    break;
                    
                case 'multiple_estudiantes':
                    html += `
                        <div class="data-card">
                            <h4>👥 Estudiantes Encontrados</h4>
                            <div class="student-list">
                                ${data.estudiantes.slice(0, 5).map((est, i) => `
                                    <div class="student-item">
                                        <div class="student-info">
                                            <div class="student-name">${this.formatearNombreCompleto(est)}</div>
                                            <div class="student-details">ID: ${est.id || 'N/A'}</div>
                                        </div>
                                        <span class="student-status ${est.activo ? 'active' : 'inactive'}">
                                            ${est.activo ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </div>
                                `).join('')}
                                ${data.estudiantes.length > 5 ? 
                                    `<div class="no-results">... y ${data.estudiantes.length - 5} más</div>` : ''}
                            </div>
                        </div>
                    `;
                    break;
                    
                case 'estadisticas_generales':
                    html += `
                        <div class="data-card">
                            <h4>📈 Métricas Clave</h4>
                            <div class="stats-grid">
                                <div class="stat-item">
                                    <div class="stat-value">${data.estudiantes.total}</div>
                                    <div class="stat-label">Estudiantes</div>
                                </div>
                                <div class="stat-item">
                                    <div class="stat-value">${data.cursos.total}</div>
                                    <div class="stat-label">Cursos</div>
                                </div>
                                <div class="stat-item">
                                    <div class="stat-value">$${data.finanzas.recaudado.toFixed(0)}</div>
                                    <div class="stat-label">Recaudado</div>
                                </div>
                            </div>
                        </div>
                    `;
                    break;
                    
                case 'menu_certificados':
                    if (data.plantillas && data.plantillas.length > 0) {
                        html += `
                            <div class="data-card">
                                <h4>📄 Plantillas Disponibles</h4>
                                <div class="student-list">
                                    ${data.plantillas.slice(0, 5).map((plantilla, i) => `
                                        <div class="student-item">
                                            <div class="student-info">
                                                <div class="student-name">${plantilla.nombre}</div>
                                                <div class="student-details">${plantilla.campos ? plantilla.campos.length : 0} campos</div>
                                            </div>
                                            <button class="suggestion-btn" style="font-size:10px; padding:3px 8px;" 
                                                    onclick="window.zeqAssistant.handleSuggestionClick('generar 3 certificados con plantilla ${plantilla.nombre}')">
                                                Usar
                                            </button>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        `;
                    }
                    break;
                    
                case 'deudas_curso':
                    if (data.estudiantesConDeuda && data.estudiantesConDeuda.length > 0) {
                        html += `
                            <div class="data-card">
                                <h4>💰 Deudas del Curso: ${data.curso.nombre}</h4>
                                <div class="stats-grid">
                                    <div class="stat-item">
                                        <div class="stat-value">${data.estudiantesConDeudaCount}</div>
                                        <div class="stat-label">Con deuda</div>
                                    </div>
                                    <div class="stat-item">
                                        <div class="stat-value">$${data.deudaTotal.toFixed(0)}</div>
                                        <div class="stat-label">Deuda total</div>
                                    </div>
                                    <div class="stat-item">
                                        <div class="stat-value">${data.totalEstudiantes}</div>
                                        <div class="stat-label">Total estudiantes</div>
                                    </div>
                                </div>
                            </div>
                        `;
                    }
                    break;
            }
            
            html += '</div>';
            return html;
        } catch (error) {
            console.error('Error formateando datos:', error);
            return '';
        }
    }

    handleInputChange(value) {
        // Mostrar/ocultar sugerencias basadas en el input
        if (value.trim().length > 0) {
            this.showSuggestions();
        } else {
            this.hideSuggestions();
        }
    }

    showSuggestions() {
        this.elements.suggestions.classList.add('active');
    }

    hideSuggestions() {
        this.elements.suggestions.classList.remove('active');
    }

    handleSuggestionClick(query) {
        this.elements.chatInput.value = query;
        this.sendMessage();
    }

    handleQuickAction(action) {
        let response;
        
        switch(action) {
            case 'estudiantes':
                response = this.getEstudiantesInfo();
                break;
            case 'cursos':
                response = this.getCursosInfo();
                break;
            case 'pagos':
                response = this.getPagosInfo();
                break;
            case 'asistencias':
                response = this.getAsistenciasInfo();
                break;
            case 'calificaciones':
                response = this.getCalificacionesInfo();
                break;
            case 'certificados':
                response = this.mostrarMenuCertificados();
                break;
        }
        
        if (response) {
            this.addMessage(response.text, 'bot', response.data);
        }
    }

    getEstudiantesInfo() {
        const { estudiantes } = this.systemData;
        const activos = estudiantes.filter(e => e.activo).length;
        
        return {
            text: `👥 **GESTIÓN DE ESTUDIANTES**\n\n📊 **Estadísticas:**\n• Total: ${estudiantes.length} estudiantes\n• Activos: ${activos}\n• Inactivos: ${estudiantes.length - activos}\n\n💡 **Comandos útiles:**\n• "perfil completo de [nombre]"\n• "estudiantes del curso [curso]"\n• "buscar estudiante [nombre]"\n• "estudiantes activos"`,
            data: {
                type: 'estadisticas',
                titulo: 'Estudiantes',
                datos: {
                    'Total': estudiantes.length,
                    'Activos': activos,
                    'Inactivos': estudiantes.length - activos
                }
            }
        };
    }

    getCursosInfo() {
        const { cursos } = this.systemData;
        const activos = cursos.filter(c => c.activo !== false).length;
        
        return {
            text: `📚 **GESTIÓN DE CURSOS**\n\n📊 **Estadísticas:**\n• Total: ${cursos.length} cursos\n• Activos: ${activos}\n• Inactivos: ${cursos.length - activos}\n\n💡 **Comandos útiles:**\n• "curso [nombre]" - Información del curso\n• "estudiantes del curso [nombre]"\n• "cursos disponibles"\n• "información del curso [nombre]"`,
            data: null
        };
    }

    getPagosInfo() {
        const { pagos } = this.systemData;
        const pendientes = pagos.filter(p => p.estado !== 'pagado').length;
        const completados = pagos.filter(p => p.estado === 'pagado').length;
        
        return {
            text: `💰 **GESTIÓN DE PAGOS**\n\n📊 **Estadísticas:**\n• Total registrados: ${pagos.length}\n• Pendientes: ${pendientes}\n• Completados: ${completados}\n• Tasa de cobranza: ${pagos.length > 0 ? ((completados / pagos.length) * 100).toFixed(1) : 0}%\n\n💡 **Comandos útiles:**\n• "pagos de [estudiante]"\n• "pagos pendientes"\n• "deudas del curso [curso]"\n• "historial de pagos"`,
            data: null
        };
    }

    getAsistenciasInfo() {
        const { inasistenciasEstudiantes, estudiantes } = this.systemData;
        const promedioInasistencias = estudiantes.length > 0 ? 
            (inasistenciasEstudiantes.length / estudiantes.length).toFixed(1) : 0;
        
        return {
            text: `📅 **GESTIÓN DE ASISTENCIAS**\n\n📊 **Estadísticas:**\n• Inasistencias registradas: ${inasistenciasEstudiantes.length}\n• Estudiantes: ${estudiantes.length}\n• Promedio de faltas por estudiante: ${promedioInasistencias}\n\n💡 **Comandos útiles:**\n• "asistencias de [estudiante]"\n• "estudiantes con más faltas"\n• "registro de asistencia del [curso]"\n• "reporte de asistencias"`,
            data: null
        };
    }

    getCalificacionesInfo() {
        const { calificaciones, estudiantes } = this.systemData;
        const promedioGeneral = calificaciones.length > 0 ? 
            (calificaciones.reduce((sum, c) => sum + (parseFloat(c.nota) || 0), 0) / calificaciones.length).toFixed(2) : '0.00';
        
        return {
            text: `🎓 **GESTIÓN DE CALIFICACIONES**\n\n📊 **Estadísticas:**\n• Calificaciones registradas: ${calificaciones.length}\n• Estudiantes: ${estudiantes.length}\n• Promedio general: ${promedioGeneral}/20\n• Promedio por estudiante: ${estudiantes.length > 0 ? (calificaciones.length / estudiantes.length).toFixed(1) : 0}\n\n💡 **Comandos útiles:**\n• "calificaciones de [estudiante]"\n• "promedio de [estudiante]"\n• "mejores calificaciones"\n• "reporte académico"`,
            data: null
        };
    }

    // ============================
    // MANEJO DE INTERFAZ Y EVENTOS
    // ============================

    setupDragAndDrop() {
        const { chatbotButton, chatbotHeader } = this.elements;
        
        let startX, startY, initialX, initialY;
        
        chatbotButton.addEventListener('mousedown', (e) => {
            if (e.button !== 0) return; // Solo botón izquierdo
            
            this.isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            
            const rect = chatbotButton.getBoundingClientRect();
            initialX = rect.left;
            initialY = rect.top;
            
            chatbotButton.classList.add('dragging');
            
            e.preventDefault();
        });
        
        chatbotHeader.addEventListener('mousedown', (e) => {
            if (e.target.closest('.header-btn') || e.target.closest('.chatbot-close')) {
                return;
            }
            
            this.isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            
            const rect = this.elements.chatbotModal.getBoundingClientRect();
            initialX = rect.left;
            initialY = rect.top;
            
            e.preventDefault();
        });
        
        document.addEventListener('mousemove', (e) => {
            if (!this.isDragging) return;
            
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            
            if (this.isOpen) {
                const newX = initialX + dx;
                const newY = initialY + dy;
                
                // Limitar al área visible
                const maxX = window.innerWidth - this.elements.chatbotModal.offsetWidth;
                const maxY = window.innerHeight - 60; // 60px arriba del bottom
                
                const clampedX = Math.max(0, Math.min(newX, maxX));
                const clampedY = Math.max(0, Math.min(newY, maxY));
                
                this.elements.chatbotModal.style.right = 'auto';
                this.elements.chatbotModal.style.bottom = 'auto';
                this.elements.chatbotModal.style.left = clampedX + 'px';
                this.elements.chatbotModal.style.top = clampedY + 'px';
            } else {
                const newX = initialX + dx;
                const newY = initialY + dy;
                
                // Limitar al área visible
                const maxX = window.innerWidth - chatbotButton.offsetWidth;
                const maxY = window.innerHeight - chatbotButton.offsetHeight;
                
                const clampedX = Math.max(0, Math.min(newX, maxX));
                const clampedY = Math.max(0, Math.min(newY, maxY));
                
                this.updatePosition(clampedX, clampedY);
            }
        });
        
        document.addEventListener('mouseup', () => {
            if (this.isDragging) {
                this.isDragging = false;
                chatbotButton.classList.remove('dragging');
                this.savePosition();
            }
        });
        
        // Soporte para touch
        chatbotButton.addEventListener('touchstart', (e) => {
            if (this.isOpen) return;
            
            this.isDragging = true;
            const touch = e.touches[0];
            startX = touch.clientX;
            startY = touch.clientY;
            
            const rect = chatbotButton.getBoundingClientRect();
            initialX = rect.left;
            initialY = rect.top;
            
            chatbotButton.classList.add('dragging');
        }, { passive: true });
        
        document.addEventListener('touchmove', (e) => {
            if (!this.isDragging || this.isOpen) return;
            
            const touch = e.touches[0];
            const dx = touch.clientX - startX;
            const dy = touch.clientY - startY;
            
            const newX = initialX + dx;
            const newY = initialY + dy;
            
            // Limitar al área visible
            const maxX = window.innerWidth - chatbotButton.offsetWidth;
            const maxY = window.innerHeight - chatbotButton.offsetHeight;
            
            const clampedX = Math.max(0, Math.min(newX, maxX));
            const clampedY = Math.max(0, Math.min(newY, maxY));
            
            this.updatePosition(clampedX, clampedY);
        }, { passive: true });
        
        document.addEventListener('touchend', () => {
            if (this.isDragging) {
                this.isDragging = false;
                chatbotButton.classList.remove('dragging');
                this.savePosition();
            }
        });
    }

    updatePosition(x, y) {
        this.elements.chatbotContainer.style.left = x + 'px';
        this.elements.chatbotContainer.style.bottom = 'auto';
        this.elements.chatbotContainer.style.top = y + 'px';
        this.elements.chatbotContainer.style.right = 'auto';
    }

    savePosition() {
        try {
            const rect = this.elements.chatbotContainer.getBoundingClientRect();
            const position = {
                x: rect.left,
                y: rect.top,
                timestamp: Date.now()
            };
            localStorage.setItem('zeq_assistant_position', JSON.stringify(position));
        } catch (error) {
            console.error('Error guardando posición:', error);
        }
    }

    loadPosition() {
        try {
            const saved = localStorage.getItem('zeq_assistant_position');
            if (saved) {
                const position = JSON.parse(saved);
                
                // Verificar si la posición es válida (dentro de la pantalla)
                const windowWidth = window.innerWidth;
                const windowHeight = window.innerHeight;
                
                if (position.x >= 0 && position.x <= windowWidth - 100 && 
                    position.y >= 0 && position.y <= windowHeight - 100) {
                    this.updatePosition(position.x, position.y);
                    return;
                }
            }
        } catch (error) {
            console.error('Error cargando posición:', error);
        }
        
        // Posición por defecto
        this.setDefaultPosition();
    }

    setDefaultPosition() {
        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;
        
        const x = windowWidth - 100; // 100px desde la derecha
        const y = windowHeight - 100; // 100px desde abajo
        
        this.updatePosition(x, y);
    }

    toggleMinimize() {
        this.elements.chatbotModal.classList.toggle('minimized');
        
        if (this.elements.chatbotModal.classList.contains('minimized')) {
            this.elements.minimizeButton.innerHTML = '<i class="fas fa-window-maximize"></i>';
            this.elements.minimizeButton.title = 'Maximizar';
        } else {
            this.elements.minimizeButton.innerHTML = '<i class="fas fa-window-minimize"></i>';
            this.elements.minimizeButton.title = 'Minimizar';
            this.scrollToBottom();
        }
    }

    forceOpenChatbot() {
        if (!this.isOpen) {
            this.openChatbot();
        }
    }

    toggleChatbot() {
        if (this.isOpen) {
            this.closeChatbot();
        } else {
            this.openChatbot();
        }
    }

    openChatbot() {
        try {
            this.isOpen = true;
            this.elements.chatbotModal.classList.add('active');
            this.elements.chatbotModal.classList.remove('minimized');
            this.elements.chatbotButton.innerHTML = '<i class="fas fa-times"></i>';
            this.elements.chatbotButton.title = 'Cerrar Zeq';
            this.elements.minimizeButton.innerHTML = '<i class="fas fa-window-minimize"></i>';
            this.elements.minimizeButton.title = 'Minimizar';
            this.elements.chatInput.focus();
            this.hideNotification();
            this.scrollToBottom();
        } catch (error) {
            console.error('Error abriendo chatbot:', error);
        }
    }

    closeChatbot() {
        try {
            this.isOpen = false;
            this.elements.chatbotModal.classList.remove('active');
            this.elements.chatbotButton.innerHTML = '<i class="fas fa-robot"></i>';
            this.elements.chatbotButton.title = 'Abrir Zeq Assistant';
            this.hideTypingIndicator();
        } catch (error) {
            console.error('Error cerrando chatbot:', error);
        }
    }

    showTypingIndicator() {
        try {
            this.elements.typingIndicator.classList.add('active');
            this.scrollToBottom();
        } catch (error) {
            console.error('Error mostrando indicador de escritura:', error);
        }
    }

    hideTypingIndicator() {
        try {
            this.elements.typingIndicator.classList.remove('active');
        } catch (error) {
            console.error('Error ocultando indicador de escritura:', error);
        }
    }

    scrollToBottom() {
        try {
            const { chatMessages } = this.elements;
            setTimeout(() => {
                chatMessages.scrollTop = chatMessages.scrollHeight;
            }, 100);
        } catch (error) {
            console.error('Error desplazando al fondo:', error);
        }
    }

    async sendMessage() {
        try {
            const { chatInput, sendButton } = this.elements;
            const message = chatInput.value.trim();
            
            if (!message) return;
            
            // Si hay un procesamiento en curso, cancelarlo primero
            if (this.currentProcessing) {
                this.currentProcessing.cancel = true;
                this.currentProcessing = null;
            }
            
            // Deshabilitar entrada temporalmente
            const originalValue = chatInput.value;
            chatInput.value = '';
            chatInput.disabled = true;
            sendButton.disabled = true;
            
            // Resetear altura del textarea
            chatInput.style.height = 'auto';
            
            // Agregar mensaje del usuario
            this.addMessage(originalValue, 'user');
            this.showTypingIndicator();
            this.hideSuggestions();
            
            // Determinar si estamos en modo certificado
            const esRespuestaCertificado = this.isEsperandoRespuestaCertificado || this.isEsperandoOpcionFinal;
            
            if (esRespuestaCertificado) {
                // Procesar como respuesta a certificado
                const response = await this.analyzeAndRespond(originalValue);
                
                this.hideTypingIndicator();
                this.addMessage(response.text, 'bot', response.data);
            } else {
                // Procesar como consulta normal
                // Procesar mensaje con timeout de seguridad
                const timeoutPromise = new Promise((_, reject) => 
                    setTimeout(() => reject(new Error('Timeout excedido')), 30000)
                );
                
                try {
                    const response = await Promise.race([
                        this.analyzeAndRespond(originalValue),
                        timeoutPromise
                    ]);
                    
                    this.hideTypingIndicator();
                    this.addMessage(response.text, 'bot', response.data);
                    
                } catch (error) {
                    console.error('Error procesando mensaje:', error);
                    this.hideTypingIndicator();
                    
                    const errorMessage = error.message === 'Timeout excedido' ?
                        `⏱️ **Tiempo de espera agotado**\n\nLa consulta tomó demasiado tiempo en procesarse. Por favor, inténtalo de nuevo con una consulta más específica.` :
                        `❌ **Error procesando tu consulta**\n\nOcurrió un error al procesar tu solicitud. Por favor, inténtalo de nuevo.\n\nDetalle: ${error.message}`;
                    
                    this.addMessage(errorMessage, 'bot', { type: 'error' });
                }
            }
            
            // Rehabilitar entrada
            chatInput.disabled = false;
            sendButton.disabled = false;
            chatInput.focus();
            
        } catch (error) {
            console.error('Error en sendMessage:', error);
            // Asegurar que la entrada se rehabilite
            this.elements.chatInput.disabled = false;
            this.elements.sendButton.disabled = false;
            this.hideTypingIndicator();
        }
    }

    clearConversation() {
        if (confirm('¿Estás seguro de que quieres limpiar toda la conversación? Esta acción no se puede deshacer.')) {
            try {
                this.elements.chatMessages.innerHTML = '';
                this.conversationHistory = [];
                this.saveConversationHistory();
                this.showWelcomeMessage();
                this.showToast('Conversación limpiada correctamente', 'success');
            } catch (error) {
                console.error('Error limpiando conversación:', error);
                this.showToast('Error limpiando conversación', 'error');
            }
        }
    }

    exportConversation() {
        try {
            const conversation = this.conversationHistory.map(msg => {
                const time = new Date(msg.timestamp).toLocaleString('es-ES');
                return `[${time}] ${msg.sender === 'user' ? 'Tú' : 'Zeq'}: ${msg.text}`;
            }).join('\n\n');
            
            const blob = new Blob([conversation], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `zeq_conversacion_${new Date().toISOString().split('T')[0]}.txt`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            this.showToast('Conversación exportada correctamente', 'success');
        } catch (error) {
            console.error('Error exportando conversación:', error);
            this.showToast('Error exportando conversación', 'error');
        }
    }

    saveConversationHistory() {
        try {
            // Limitar historial a 100 mensajes
            if (this.conversationHistory.length > 100) {
                this.conversationHistory = this.conversationHistory.slice(-100);
            }
            
            localStorage.setItem('zeq_conversation_history', JSON.stringify(this.conversationHistory));
        } catch (error) {
            console.error('Error guardando historial:', error);
        }
    }

    loadConversationHistory() {
        try {
            const saved = localStorage.getItem('zeq_conversation_history');
            if (saved) {
                this.conversationHistory = JSON.parse(saved) || [];
                
                // Mostrar solo últimos 20 mensajes
                const recentMessages = this.conversationHistory.slice(-20);
                recentMessages.forEach(msg => {
                    if (msg.sender === 'user' || msg.sender === 'bot') {
                        this.addMessage(msg.text, msg.sender, msg.data);
                    }
                });
            }
        } catch (error) {
            console.error('Error cargando historial:', error);
            this.conversationHistory = [];
        }
    }

    decryptData(encryptedData) {
        try {
            if (typeof CryptoJS === 'undefined') {
                console.warn('CryptoJS no disponible, intentando decodificar base64');
                // Intentar decodificar como base64
                try {
                    return atob(encryptedData);
                } catch {
                    return encryptedData;
                }
            }
            
            const bytes = CryptoJS.AES.decrypt(encryptedData, "inventory-system-secure-key-2024");
            const decrypted = bytes.toString(CryptoJS.enc.Utf8);
            
            if (!decrypted) {
                console.warn('Decrypt retornó vacío, retornando original');
                return encryptedData;
            }
            
            return decrypted;
        } catch (error) {
            console.error('Error descifrando datos:', error);
            return encryptedData || '[]';
        }
    }

    encryptData(data) {
        // Usar tu método de encriptación existente
        if (typeof CryptoJS !== 'undefined') {
            return CryptoJS.AES.encrypt(data, "inventory-system-secure-key-2024").toString();
        }
        return data; // Fallback sin encriptación
    }

    handleResize() {
        // Asegurar que el chatbot esté dentro de los límites
        if (!this.isOpen) {
            const rect = this.elements.chatbotContainer.getBoundingClientRect();
            const windowWidth = window.innerWidth;
            const windowHeight = window.innerHeight;
            
            if (rect.left < 0 || rect.top < 0 || 
                rect.left > windowWidth - 50 || rect.top > windowHeight - 50) {
                this.setDefaultPosition();
            }
        }
    }

    // ============================
    // MÉTODOS ADICIONALES PARA CERTIFICADOS
    // ============================

    obtenerResumenCertificados() {
        const certificados = this.getCertificadosDesdeStorage();
        const plantillas = this.getPlantillasDesdeStorage();
        
        const resumen = {
            total: certificados.length,
            porPlantilla: {},
            ultimos: certificados.slice(-5).reverse()
        };
        
        // Agrupar por plantilla
        certificados.forEach(cert => {
            const plantillaNombre = cert.plantillaNombre || 'Sin nombre';
            if (!resumen.porPlantilla[plantillaNombre]) {
                resumen.porPlantilla[plantillaNombre] = 0;
            }
            resumen.porPlantilla[plantillaNombre]++;
        });
        
        return resumen;
    }

    buscarCertificadosPorEstudiante(nombreEstudiante) {
        const certificados = this.getCertificadosDesdeStorage();
        return certificados.filter(cert => 
            cert.estudiante.toLowerCase().includes(nombreEstudiante.toLowerCase()) ||
            (cert.datos.nombre && cert.datos.nombre.toLowerCase().includes(nombreEstudiante.toLowerCase()))
        );
    }

    obtenerEstadisticasCertificados() {
        const certificados = this.getCertificadosDesdeStorage();
        const plantillas = this.getPlantillasDesdeStorage();
        
        return {
            totalCertificados: certificados.length,
            totalPlantillas: plantillas.length,
            promedioPorPlantilla: plantillas.length > 0 ? 
                (certificados.length / plantillas.length).toFixed(1) : 0,
            ultimaGeneracion: certificados.length > 0 ? 
                new Date(certificados[certificados.length - 1].fechaCreacion).toLocaleDateString() : 
                'Nunca',
            plantillaMasUsada: this.obtenerPlantillaMasUsada()
        };
    }

    obtenerPlantillaMasUsada() {
        const certificados = this.getCertificadosDesdeStorage();
        const conteo = {};
        
        certificados.forEach(cert => {
            const nombre = cert.plantillaNombre || 'Desconocida';
            conteo[nombre] = (conteo[nombre] || 0) + 1;
        });
        
        let maxNombre = 'Ninguna';
        let maxConteo = 0;
        
        Object.entries(conteo).forEach(([nombre, count]) => {
            if (count > maxConteo) {
                maxConteo = count;
                maxNombre = nombre;
            }
        });
        
        return { nombre: maxNombre, cantidad: maxConteo };
    }
}

// ============================
// INICIALIZACIÓN SEGURA
// ============================

function initializeZeq() {
    try {
        // Verificar si ya está inicializado
        if (window.zeqAssistant) {
            console.warn('Zeq Assistant ya está inicializado');
            return window.zeqAssistant;
        }
        
        // Esperar a que el DOM esté listo
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                window.zeqAssistant = new ZeqAssistant();
            });
        } else {
            window.zeqAssistant = new ZeqAssistant();
        }
        
        // Exponer API global
        window.ZeqAPI = {
            toggle: () => window.zeqAssistant?.toggleChatbot(),
            open: () => window.zeqAssistant?.openChatbot(),
            close: () => window.zeqAssistant?.closeChatbot(),
            sendMessage: (msg) => {
                if (window.zeqAssistant && msg) {
                    window.zeqAssistant.elements.chatInput.value = msg;
                    window.zeqAssistant.sendMessage();
                }
            },
            refreshData: () => window.zeqAssistant?.loadAllSystemData(true),
            generarCertificados: (cantidad, plantilla) => {
                if (window.zeqAssistant) {
                    window.zeqAssistant.handleCertificadosAutomaticos(
                        { cantidad, plantilla }, 
                        `generar ${cantidad} certificados con plantilla ${plantilla}`
                    );
                }
            },
            // Nueva función para cancelar proceso de certificados
            cancelarCertificados: () => {
                if (window.zeqAssistant) {
                    window.zeqAssistant.certificadosContexto = null;
                    window.zeqAssistant.isEsperandoRespuestaCertificado = false;
                    window.zeqAssistant.isEsperandoOpcionFinal = false;
                    window.zeqAssistant.addMessage(
                        '✅ **Proceso de certificados cancelado**', 
                        'bot'
                    );
                }
            }
        };
        
        return window.zeqAssistant;
    } catch (error) {
        console.error('Error inicializando Zeq Assistant:', error);
        return null;
    }
}

// Inicializar automáticamente
if (!window.ZEQ_DISABLE_AUTO_INIT) {
    initializeZeq();
}

// Exportar para uso modular
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ZeqAssistant, initializeZeq };
}