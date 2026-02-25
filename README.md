# CAPTCHA.Next

**High-performance security infrastructure.** Dynamic "flattened" visual challenge generation (SVG to PNG) optimized for **Bun**.

[![Bun](https://img.shields.io/badge/Bun-%23000000.svg?style=for-the-badge&logo=bun&logoColor=white)](https://bun.sh)
[![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

---

## Overview

`CAPTCHA.Next` uses a hybrid engine: it generates geometry and noise via **SVG** and then leverages **Sharp** to "flatten" the result into a high-security **PNG** buffer. 

By rasterizing the output, we eliminate the risk of bots parsing the SVG source code (tags, paths, etc.), forcing them to rely on vision models which are countered by our latent distortion layers.

### Core Features

-   **Flattened Output:** 8-bit PNG output to remove all structural metadata.
-   **Multi-Layer Security:** Foreground noise and displacement mapping to defeat OCR.
-   **Atomic Tokens:** Each challenge is valid for a single verification attempt (OTP).
-   **Theming Engine:** Full control over background and character color schemes.

---

## 🛠️ Tech Stack

-   **Runtime:** [Bun v1.x+](https://bun.sh)
-   **Engine:** SVG Meta-Logic + Sharp (Image Rasterization).
-   **Infra:** Docker Multi-stage (Alpine Based).

---

## 🏃 Getting Started

### Local (Requires Bun)

```bash
# Install dependencies
bun install

# Start production server
bun run app.js
```

### Docker

```bash
docker build -t captcha-next .
docker run -p 3000:3000 captcha-next
```

---

## 🔌 API Reference

### 1. Challenge Generation
`GET /api/captcha`

**Query Parameters (Optional):**
- `width`: Image width (default: 200).
- `height`: Image height (default: 80).
- `background`: Hex color (e.g., `1E293B`).
- `colors`: Character colors, comma-separated (e.g., `38BDF8,E2E8F0`).

**Theme Presets:**
- **Night:** `/api/captcha?background=1E293B&colors=38BDF8,E2E8F0`
- **Matrix:** `/api/captcha?background=001a00&colors=00ff00`

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "uuid-v4-token-here",
    "image": "data:image/png;base64,..."
  }
}
```

### 2. Solution Verification
`POST /api/verify`

**Body:**
```json
{
  "token": "uuid-v4-token-here",
  "solution": "R8T2P4"
}
```

---

## ⚙️ Environment Variables

| Variable | Description | Default |
| :--- | :--- | :--- |
| `PORT` | Listening Port | `3000` |
| `NODE_ENV` | Environment level | `production` |

---
Managed by the CAPTCHA.Next Team

## 📄 Licencia

Desarrollado para el ecosistema de seguridad interna. Reservados todos los derechos.
