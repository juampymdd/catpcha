const express = require('express');
const router = express.Router();
const captcha = require('../lib/captcha');

// Endpoint original para compatibilidad (devuelve imagen directa)
router.get('/captcha', (req, res) => {
    const { token, imageBuffer } = captcha.create();

    res.set({
        'Content-Type': 'image/png',
        'X-Captcha-ID': token,
        'Cache-Control': 'no-cache, no-store, must-revalidate'
    });

    res.send(imageBuffer);
});

// Endpoint original para compatibilidad
router.post('/verify', (req, res) => {
    const { solution, captchaId } = req.body;

    if (!solution) {
        return res.status(400).json({ success: false, error: 'Solution required' });
    }

    let result;
    if (captchaId) {
        result = captcha.verify(captchaId, solution);
    } else {
        // Fallback para búsqueda por solución (legacy demo)
        const found = captcha.findAndRemoveBySolution(solution);
        result = {
            success: !!found,
            message: found ? 'CAPTCHA verified successfully' : 'Invalid CAPTCHA'
        };
    }

    if (!result.success) {
        return res.status(400).json(result);
    }

    res.json(result);
});

module.exports = router;