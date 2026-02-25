const express = require('express');
const router = express.Router();
const captchaStore = require('../services/captchaStore');

router.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>CAPTCHA Service API - ATER</title>
            <style>
                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                }
                
                body {
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    background: linear-gradient(135deg, #EFEFE5 0%, #FFFFFF 100%);
                    min-height: 100vh;
                    color: #333333;
                    line-height: 1.6;
                }
                
                .container {
                    max-width: 1200px;
                    margin: 0 auto;
                    padding: 20px;
                }
                
                .header {
                    text-align: center;
                    background: linear-gradient(135deg, #422268 0%, #9C027C 100%);
                    color: white;
                    padding: 40px 20px;
                    border-radius: 15px;
                    margin-bottom: 40px;
                    box-shadow: 0 10px 30px rgba(66, 34, 104, 0.3);
                }
                
                .header h1 {
                    font-size: 2.5rem;
                    margin-bottom: 10px;
                    font-weight: 700;
                }
                
                .header p {
                    font-size: 1.2rem;
                    opacity: 0.9;
                }
                
                .section {
                    background: white;
                    border-radius: 15px;
                    padding: 30px;
                    margin-bottom: 30px;
                    box-shadow: 0 5px 20px rgba(0,0,0,0.1);
                    border: 1px solid #EFEFE5;
                }
                
                .section h2 {
                    color: #422268;
                    margin-bottom: 20px;
                    font-size: 1.8rem;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                
                .badge {
                    background: #9C027C;
                    color: white;
                    padding: 5px 12px;
                    border-radius: 20px;
                    font-size: 0.8rem;
                    font-weight: bold;
                }
                
                .badge.legacy {
                    background: #475B65;
                }
                
                .endpoint {
                    background: #f8f9fa;
                    border: 2px solid #EFEFE5;
                    border-radius: 10px;
                    padding: 20px;
                    margin: 15px 0;
                    transition: all 0.3s ease;
                }
                
                .endpoint:hover {
                    border-color: #9C027C;
                    box-shadow: 0 5px 15px rgba(156, 2, 124, 0.1);
                }
                
                .method {
                    display: inline-block;
                    padding: 4px 10px;
                    border-radius: 5px;
                    font-weight: bold;
                    font-size: 0.9rem;
                    margin-right: 10px;
                }
                
                .method.get { background: #28a745; color: white; }
                .method.post { background: #007bff; color: white; }
                
                .code-block {
                    background: #2d3748;
                    color: #e2e8f0;
                    padding: 20px;
                    border-radius: 10px;
                    font-family: 'Courier New', monospace;
                    font-size: 0.9rem;
                    overflow-x: auto;
                    margin: 15px 0;
                    border-left: 4px solid #9C027C;
                }
                
                .test-area {
                    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
                    border: 2px solid #EFEFE5;
                    border-radius: 15px;
                    padding: 30px;
                    margin: 20px 0;
                }
                
                .test-area.api {
                    background: linear-gradient(135deg, #e8f5e8 0%, #d4edda 100%);
                    border-color: #28a745;
                }
                
                .btn {
                    background: linear-gradient(135deg, #9C027C 0%, #422268 100%);
                    color: white;
                    border: none;
                    padding: 12px 25px;
                    border-radius: 25px;
                    cursor: pointer;
                    font-size: 1rem;
                    font-weight: 600;
                    transition: all 0.3s ease;
                    box-shadow: 0 4px 15px rgba(156, 2, 124, 0.3);
                }
            </style>
        </head>
        <body>
            <div class="container">
                <header class="header">
                    <h1>CAPTCHA Service API</h1>
                    <p>Servicio de generación y verificación de CAPTCHAs para ATER</p>
                </header>

                <div class="section">
                    <h2>Documentación de API <span class="badge">v1.0.0</span></h2>
                    
                    <div class="endpoint">
                        <span class="method get">GET</span> <code>/api/captcha</code>
                        <p>Genera un nuevo CAPTCHA. Devuelve un token y la imagen en formato base64.</p>
                    </div>

                    <div class="endpoint">
                        <span class="method post">POST</span> <code>/api/verify</code>
                        <p>Verifica un CAPTCHA usando el token recibido.</p>
                        <div class="code-block">
{ "token": "uuid-v4", "solution": "ABC123" }
                        </div>
                    </div>
                </div>

                <div class="section">
                    <h2>Endpoints Legacy <span class="badge legacy">Para Compatibilidad</span></h2>
                    
                    <div class="endpoint">
                        <span class="method get">GET</span> <code>/captcha</code>
                        <p>Devuelve directamente una imagen PNG. El ID del captcha se envía en el header <code>X-Captcha-ID</code>.</p>
                    </div>

                    <div class="endpoint">
                        <span class="method post">POST</span> <code>/verify</code>
                        <p>Verificación tradicional mediante form-data o JSON.</p>
                    </div>
                </div>
            </div>
        </body>
        </html>
    `);
});

router.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        captchas: captchaStore.size
    });
});

module.exports = router;