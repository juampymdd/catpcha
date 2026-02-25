const svgCaptcha = require('svg-captcha');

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

// Special version that takes text and returns SVG data
function createCaptchaImageWithText(text, options = {}) {
    const width = options.width || 200;
    const height = options.height || 80;
    const aterColors = ['#333333', '#475B65', '#9C027C', '#422268'];
    
    // Filtros para distorsión y sombra
    // feTurbulence + feDisplacementMap hace que el texto se comporte como una imagen distorsionada
    // impidiendo que los bots puedan copiar/pegar el texto fácilmente
    const filters = `
        <defs>
            <filter id="distort">
                <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" result="noise" />
                <feDisplacementMap in="SourceGraphic" in2="noise" scale="4" />
            </filter>
            <filter id="shadow">
                <feDropShadow dx="1.5" dy="1.5" stdDeviation="0.5" flood-color="#475B65" />
            </filter>
        </defs>`;
    
    // Capa 1: Fondo Sólido
    const background = `<rect width="100%" height="100%" fill="#EFEFE5" />`;

    // Capa Final: Ruido Frontal (Garantizado por encima del texto)
    // Usamos un grupo con opacidad sólida y mayor grosor en líneas para que el cruce sea evidente
    let noise = '<g style="pointer-events: none;">';
    for (let i = 0; i < 220; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const color = aterColors[Math.floor(Math.random() * aterColors.length)];
        noise += `<rect x="${x}" y="${y}" width="${Math.random() * 2 + 1}" height="${Math.random() * 2 + 1}" fill="${color}" fill-opacity="0.9" />`;
    }

    for (let i = 0; i < 12; i++) {
        const color = aterColors[Math.floor(Math.random() * aterColors.length)];
        noise += `<line x1="${Math.random()*width}" y1="${Math.random()*height}" x2="${Math.random()*width}" y2="${Math.random()*height}" stroke="${color}" stroke-width="2.5" stroke-opacity="0.75" stroke-linecap="round" />`;
    }
    noise += '</g>';

    // Capa 3: Letras procesadas
    // IMPORTANTE: Al usar filtros de distorsión y sombras, el navegador "dibuja" el texto
    // convirtiéndolo visualmente en una imagen. Para mayor seguridad, deshabilitamos la selección.
    let processedPaths = '';
    const charWidth = width / (text.length + 1);
    
    for (let i = 0; i < text.length; i++) {
        const x = charWidth * (i + 1);
        const y = height / 2 + (Math.random() - 0.5) * 8;
        const rotation = (Math.random() - 0.5) * 20; 
        const color = aterColors[i % aterColors.length];
        
        processedPaths += `
            <text 
                x="${x}" 
                y="${y}" 
                fill="${color}" 
                font-family="Arial, Helvetica, sans-serif" 
                font-weight="900" 
                font-size="42" 
                text-anchor="middle" 
                dominant-baseline="middle"
                transform="rotate(${rotation}, ${x}, ${y})"
                style="filter: url(#shadow) url(#distort); pointer-events: none; user-select: none; -webkit-user-select: none;"
            >${text[i]}</text>`;
    }

    // Ensamblar el SVG final
    // Añadimos 'user-select: none' a nivel global del SVG por seguridad extra
    // El ruido se coloca DESPUÉS de las letras (processedPaths) para que esté delante
    const finalSvg = `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" 
        xmlns="http://www.w3.org/2000/svg" style="user-select: none; -webkit-user-select: none;">
        ${filters}
        ${background}
        ${processedPaths}
        ${noise}
    </svg>`;

    return {
        data: Buffer.from(finalSvg),
        text: text
    };
}

module.exports = {
    generateRandomString,
    createCaptchaImage,
    createCaptchaImageWithText
};
