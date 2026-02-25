const express = require('express');
const router = express.Router();
const captcha = require('../lib/captcha');

// Endpoint original para compatibilidad (devuelve imagen directa)
router.get('/captcha', async (req, res) => {
    try {
        const { width, height, background, colors } = req.query;
        const { token, imageBuffer } = await captcha.create({
            width: parseInt(width) || 200,
            height: parseInt(height) || 80,
            background,
            colors: colors ? colors.split(',') : null
        });

        res.set({
            'Content-Type': 'image/png',
            'X-Captcha-ID': token,
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
        });

        res.send(imageBuffer);
    } catch (error) {
        console.error('Legacy CAPTCHA error:', error);
        res.status(500).send('Error generating CAPTCHA');
    }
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