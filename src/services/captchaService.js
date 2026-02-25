const svgCaptcha = require('svg-captcha');
const sharp = require('sharp');

/**
 * Generate a random string for the CAPTCHA
 * @param {number} length - Length of the string
 * @returns {string}
 */
function generateRandomString(length = 6) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

/**
 * Create a CAPTCHA image buffer (SVG as Buffer for compatibility)
 * @param {string} text - The preset text to use in the captcha
 * @returns {Buffer}
 */
function createCaptchaImage(text) {
    // svg-captcha generates text by default, but we can override it if we want
    // using the 'text' parameter from the orchestrator
    const captcha = svgCaptcha.create({
        size: 6,
        noise: 3,
        color: true,
        background: '#EFEFE5',
        width: 200,
        height: 80,
    });
    
    // If the orchestrator already generated a text, we use it (customization)
    // svg-captcha's create() ignores passed text, but we can use load() or simpler:
    // we let svgCaptcha.create() do its job and return the text it picked
    // OR we use the specialized version to handle the specific text
    
    return Buffer.from(captcha.data);
}

// Special version that takes text and returns PNG data
async function createCaptchaImageWithText(text, options = {}) {
    const width = options.width || 200;
    const height = options.height || 80;
    
    // Normalize colors: ensure '#' prefix if missing
    const normalizeColor = (c) => (c && !c.startsWith('#') ? `#${c}` : c);
    
    const rawColors = options.colors || ['#333333', '#475B65', '#9C027C', '#422268'];
    const aterColors = Array.isArray(rawColors) ? rawColors.map(normalizeColor) : [normalizeColor(rawColors)];
    const bgColor = normalizeColor(options.background || '#EFEFE5');
    
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    
    // Capa 1: Filtros de Distorsión Agresivos
    const filters = `
        <defs>
            <filter id="distort">
                <feTurbulence type="turbulence" baseFrequency="0.04" numOctaves="4" result="turbulence" />
                <feDisplacementMap in2="turbulence" in="SourceGraphic" scale="10" xChannelSelector="R" yChannelSelector="G" />
            </filter>
            <filter id="grain">
                <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="5" result="noise" />
                <feComposite operator="in" in="noise" in2="SourceGraphic" result="composite" />
                <feBlend in="SourceGraphic" in2="composite" mode="multiply" />
            </filter>
        </defs>
    `;

    // Capa 2: Fondo Sólido
    const background = `<rect width="100%" height="100%" fill="${bgColor}" />`;

    // Capa 3: Honeypot (Caracteres falsos dispersos y confusos)
    let honeypots = '';
    const honeypotChars = 'ABCXYZ012389OPQ'; 
    for (let i = 0; i < 15; i++) {
        const hX = Math.random() * width;
        const hY = Math.random() * height;
        const char = honeypotChars.charAt(Math.floor(Math.random() * honeypotChars.length));
        const hRotation = Math.random() * 360;
        const opacity = 0.12 + Math.random() * 0.12;
        // Si hay colores personalizados, usar uno de ellos para el honeypot también
        const hColor = aterColors[Math.floor(Math.random() * aterColors.length)];
        honeypots += `<text x="${hX}" y="${hY}" fill="${hColor}" font-size="16" font-family="Arial" opacity="${opacity}" transform="rotate(${hRotation}, ${hX}, ${hY})">${char}</text>`;
    }

    // Capa 4: Ruido Masivo de Fondo (Puntos, Líneas y Círculos)
    let noise = '<g filter="url(#grain)">';
    // Puntos (Sand)
    for (let i = 0; i < 600; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const color = aterColors[Math.floor(Math.random() * aterColors.length)];
        noise += `<rect x="${x}" y="${y}" width="1.1" height="1.1" fill="${color}" fill-opacity="0.4" />`;
    }
    // Líneas
    for (let i = 0; i < 35; i++) {
        const color = aterColors[Math.floor(Math.random() * aterColors.length)];
        noise += `<line x1="${Math.random()*width}" y1="${Math.random()*height}" x2="${Math.random()*width}" y2="${Math.random()*height}" stroke="${color}" stroke-width="1.1" stroke-opacity="0.2" />`;
    }
    // Círculos de confusión
    for (let i = 0; i < 8; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const r = 2 + Math.random() * 10;
        const color = aterColors[Math.floor(Math.random() * aterColors.length)];
        noise += `<circle cx="${x}" cy="${y}" r="${r}" stroke="${color}" stroke-opacity="0.2" fill="none" stroke-width="1.2" />`;
    }
    noise += '</g>';

    // Capa 5: Letras reales (con distorsión extrema y ghosting)
    let letters = '<g filter="url(#distort)">';
    const charWidth = width / (text.length + 1);
    
    for (let i = 0; i < text.length; i++) {
        const x = charWidth * (i + 1) + (Math.random() - 0.5) * 15;
        const y = height / 2 + (Math.random() - 0.5) * 20;
        const rotation = (Math.random() - 0.5) * 60; // Mayor rotación
        const color = aterColors[i % aterColors.length];
        const fontSize = 38 + Math.random() * 12;
        const skewX = (Math.random() - 0.5) * 25;

        // Triple Ghosting para romper bordes
        for (let j = 0; j < 2; j++) {
            const offsetX = (Math.random() - 0.5) * 6;
            const offsetY = (Math.random() - 0.5) * 6;
            letters += `
                <text 
                    x="${x + offsetX}" y="${y + offsetY}" 
                    fill="${color}" font-family="Arial, sans-serif" font-weight="900" font-size="${fontSize}" 
                    text-anchor="middle" dominant-baseline="middle" opacity="0.15"
                    transform="rotate(${rotation}, ${x}, ${y}) skewX(${skewX})"
                >${text[i]}</text>`;
        }
        
        letters += `
            <text 
                x="${x}" y="${y}" 
                fill="${color}" font-family="Arial, sans-serif" font-weight="900" font-size="${fontSize}" 
                text-anchor="middle" dominant-baseline="middle"
                transform="rotate(${rotation}, ${x}, ${y}) skewX(${skewX})"
            >${text[i]}</text>`;
    }
    letters += '</g>';

    // Capa 6: Rayado Frontal Agresivo (Barreras horizontales y oblicuas)
    let foreground = '<g>';
    for (let i = 0; i < 25; i++) {
        const color = aterColors[Math.floor(Math.random() * aterColors.length)];
        const strokeWidth = 0.6 + Math.random();
        foreground += `<line x1="0" y1="${Math.random()*height}" x2="${width}" y2="${Math.random()*height}" stroke="${color}" stroke-width="${strokeWidth}" stroke-opacity="0.45" />`;
    }
    // Splashes frontales
    for (let i = 0; i < 15; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const r = 1 + Math.random() * 4;
        const color = aterColors[Math.floor(Math.random() * aterColors.length)];
        foreground += `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" fill-opacity="0.25" />`;
    }
    foreground += '</g>';

    // Ensamblar el SVG (Como capa base para el PNG)
    const svg = `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
        ${filters}
        ${background}
        ${honeypots}
        ${noise}
        ${letters}
        ${foreground}
    </svg>`;

    // Convertir SVG a PNG usando Sharp (Aplanamiento absoluto)
    const pngBuffer = await sharp(Buffer.from(svg))
        .png({ compressionLevel: 9, quality: 60 }) // Calidad un poco más baja para aumentar el ruido de artefactos PNG
        .toBuffer();

    return {
        data: pngBuffer,
        text: text
    };
}

module.exports = {
    generateRandomString,
    createCaptchaImage,
    createCaptchaImageWithText
};
