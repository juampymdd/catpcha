# 🛡️ CAPTCHA.Next

**Microservicio de seguridad perimetral de alto rendimiento.** Generación dinámica de desafíos visuales (SVG) optimizada para el runtime de **Bun** y despliegue en entornos contenerizados ultraligeros.

[![Bun](https://img.shields.io/badge/Bun-%23000000.svg?style=for-the-badge&logo=bun&logoColor=white)](https://bun.sh)
[![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

---

## 🚀 Visión General

`CAPTCHA.Next` fue rediseñado desde cero para eliminar las dependencias pesadas de C++ (como Cairo/Canvas) y reemplazarlas con un motor de renderizado **SVG nativo**. Esto permite una latencia sub-miliseconde y una huella de memoria ridículamente baja (aprox. 80% menor que Node.js tradicional).

### Características Principales

-   **SVG Engine:** Generación algorítmica de vectores con filtros de distorsión (`feTurbulence`, `feDisplacementMap`).
-   **Seguridad Multi-Capa:** Ruido frontal (foreground) garantizado por encima de las letras para derrotar sistemas OCR.
-   **Zero Native Deps:** No requiere compilación de binarios; 100% compatible con Alpine Linux y Bun.
-   **Tokens Atómicos:** Cada desafío tiene un solo uso, evitando ataques de repetición.
-   **Identidad ATER:** Implementación exacta de la paleta institucional (`#9C027C`, `#422268`).

---

## 🛠️ Stack Tecnológico

-   **Runtime:** [Bun v1.x+](https://bun.sh) (Oven)
-   **Motor:** SVG 1.1 con filtros de distorsión dinámica.
-   **Infraestructura:** Docker Multi-stage (Alpine Based).
-   **Portal:** Landing page de documentación integrada con laboratorio en vivo.

---

## 🏃 Instalación y Uso

### Local (Requiere Bun)

```bash
# Instalar dependencias
bun install

# Iniciar en modo desarrollo
bun run dev
```

### Docker (Recomendado)

El proyecto utiliza un **Multi-stage Build** optimizado:

```bash
# Construir la imagen
docker build -t captcha-next .

# Correr el contenedor
docker run -p 3000:3000 captcha-next
```

---

## 🔌 API Reference

### 1. Generar Desafío
`GET /api/captcha`

**Query Params (Opcionales):**
- `width`: Ancho de imagen (default: 200)
- `height`: Alto de imagen (default: 80)

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "uuid-v4-token-here",
    "image": "data:image/svg+xml;base64,..."
  }
}
```

### 2. Verificar Solución
`POST /api/verify`

**Body:**
```json
{
  "token": "uuid-v4-token-here",
  "solution": "ABC12"
}
```

---

## ⚙️ Variables de Entorno

| Variable | Descripción | Default |
| :--- | :--- | :--- |
| `PORT` | Puerto de escucha | `3000` |
| `API_BASE_URL` | URL base para la documentación interactiva | `http://localhost:3000` |
| `NODE_ENV` | Entorno de ejecución | `production` |

---

## 🔒 Diseño de Seguridad

1.  **Anti-Caching:** La API inyecta encabezados `Cache-Control: no-store` para prevenir el reuso de imágenes por parte del navegador.
2.  **Foreground Noise:** Se aplican 220 puntos y 12 líneas de cruce sobre el eje Z superior del texto.
3.  **Filtrado SVG:** Se utiliza `feColorMatrix` y transformaciones de deformación para que los caracteres no tengan bordes rectos predecibles.

---

## 📄 Licencia

Desarrollado para el ecosistema de seguridad interna. Reservados todos los derechos.
