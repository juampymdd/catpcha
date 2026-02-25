# CAPTCHA Service API

Servicio de CAPTCHA interno desarrollado con Node.js, Express y Canvas. Genera imágenes CAPTCHA con ruido visual y proporciona una API REST para integración con otros servicios.

## 🚀 Características

- **API REST** con endpoints JSON
- **Imágenes Base64** incluidas en la respuesta
- **Tokens únicos** (UUID v4) para cada CAPTCHA
- **Expiración automática** (configurable)
- **Colores ATER** (paleta institucional)
- **Ruido visual** configurable
- **Dockerizado** para fácil despliegue

## 🛠️ Tecnologías

- **Node.js 18** (Alpine Linux)
- **Express.js** - Framework web
- **Canvas** - Generación de imágenes
- **UUID** - Tokens únicos
- **Docker** - Contenedorización

## 📦 Instalación y Ejecución

### Con Docker (Recomendado)

1. **Clonar el repositorio:**
```bash
git clone git@repositorio.ater.gob.ar:jmaddoni/captcha.git
cd captcha
```

2. **Levantar el servicio:**
```bash
docker compose up -d --build
```

3. **Verificar que está funcionando:**
```bash
docker logs capjs
```

4. **Acceder al servicio:**
   - **Interfaz web:** http://localhost:3005
   - **API:** http://localhost:3005/api/captcha

### Sin Docker

1. **Instalar dependencias del sistema (Ubuntu/Debian):**
```bash
sudo apt-get install build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev
```

2. **Instalar dependencias de Node.js:**
```bash
npm install
```

3. **Ejecutar:**
```bash
npm start
```

## 🔧 Configuración

Configurar variables de entorno en `docker-compose.yaml`:

```yaml
environment:
  SECRET_KEY: "super-secret"        # Clave secreta (opcional)
  EXPIRE_SECONDS: 120              # Tiempo de expiración en segundos
  LOG_LEVEL: "info"                # Nivel de log
  NODE_ENV: "production"           # Entorno
```

## 📡 Endpoints API

### 🔥 API Principal (JSON)

#### `GET /api/captcha`
Genera un nuevo CAPTCHA y devuelve JSON con imagen base64 y token.

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "token": "uuid-v4-token",
    "image": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
    "expires": 1732630123456
  },
  "message": "CAPTCHA generated successfully"
}
```

#### `POST /api/verify`
Verifica la solución del CAPTCHA usando el token.

**Request:**
```json
{
  "token": "uuid-v4-token",
  "solution": "ABCDEF"
}
```

**Respuesta exitosa:**
```json
{
  "success": true,
  "message": "CAPTCHA verified successfully",
  "code": "VERIFIED"
}
```

**Respuesta de error:**
```json
{
  "success": false,
  "error": "Incorrect solution",
  "code": "INCORRECT"
}
```

### ⚠️ Endpoints Legacy (Compatibilidad)

- `GET /captcha` - Devuelve imagen PNG directamente
- `POST /verify` - Verifica sin token (menos seguro)

## 💡 Ejemplo de Uso

### JavaScript/Fetch

```javascript
// 1. Generar CAPTCHA
const response = await fetch('/api/captcha');
const captchaData = await response.json();

// Mostrar imagen
document.getElementById('captcha-img').src = captchaData.data.image;

// 2. Verificar solución
const verifyResponse = await fetch('/api/verify', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    token: captchaData.data.token,
    solution: userInput
  })
});

const result = await verifyResponse.json();
console.log(result.success ? 'Correcto!' : 'Incorrecto');
```

### cURL

```bash
# Generar CAPTCHA
curl http://localhost:3005/api/captcha

# Verificar solución
curl -X POST http://localhost:3005/api/verify \
  -H "Content-Type: application/json" \
  -d '{"token":"your-token","solution":"ABCDEF"}'
```

## 🎨 Paleta de Colores ATER

- **Cremita:** `#EFEFE5` RGB(239,239,229)
- **Blanco:** `#FFFFFF` RGB(255,255,255) 
- **Casi-Negro:** `#333333` RGB(51,51,51)
- **Gris:** `#475B65`
- **Morado:** `#9C027C`
- **Violeta:** `#422268`

## 🔒 Características de Seguridad

- **Tokens únicos** para cada CAPTCHA
- **Expiración automática** (120 segundos por defecto)
- **Un solo uso** (token se elimina tras verificación)
- **Limpieza automática** de tokens expirados
- **Códigos de error** específicos para debugging

## 📊 Endpoints de Monitoreo

- `GET /health` - Estado del servicio y estadísticas

```json
{
  "status": "ok",
  "timestamp": "2025-11-26T14:08:53.234Z",
  "captchas": 5
}
```

## 🐳 Comandos Docker Útiles

```bash
# Levantar servicio
docker compose up -d

# Ver logs
docker logs capjs

# Rebuild después de cambios
docker compose down && docker compose up -d --build

# Parar servicio
docker compose down
```

## 🚨 Troubleshooting

### Las letras no se ven (cuadraditos)
El problema suele ser falta de fuentes. El Dockerfile instala `ttf-dejavu` automáticamente.

### El ruido no aparece
Asegurarse de hacer `--build` después de cambios en el código:
```bash
docker compose down && docker compose up -d --build
```

### Error de Canvas
Verificar que las dependencias de sistema están instaladas:
```bash
# En el contenedor
docker exec capjs apk list | grep cairo
```

## 📝 Desarrollo

### Estructura del Proyecto
```
captcha/
├── docker-compose.yaml    # Configuración Docker
├── Dockerfile            # Imagen Docker
├── package.json          # Dependencias Node.js
├── index.js              # Aplicación principal
├── .dockerignore         # Archivos a ignorar en build
└── README.md            # Esta documentación
```

### Modificar el CAPTCHA
Editar la función `createCaptchaImage()` en `index.js` para cambiar:
- Tamaño del canvas
- Cantidad de ruido
- Colores
- Tipo de fuente

## 🤝 Contribuir

1. Fork el proyecto
2. Crear branch de feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push al branch (`git push origin feature/nueva-funcionalidad`)
5. Crear Pull Request

## 📄 Licencia

Este proyecto es de uso interno de ATER.