const express = require('express');
const router = express.Router();
const captcha = require('../lib/captcha');

// API endpoint que devuelve JSON con base64 y token
router.get('/captcha', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    try {
        const width = parseInt(req.query.width) || 200;
        const height = parseInt(req.query.height) || 80;
        const background = req.query.background;
        const colors = req.query.colors ? req.query.colors.split(',') : null;

        const { token, imageBuffer } = await captcha.create({ 
            width, 
            height, 
            background, 
            colors 
        });
        const base64Image = imageBuffer.toString('base64');

        res.json({
            success: true,
            data: {
                token: token,
                image: `data:image/png;base64,${base64Image}`
            },
            message: 'CAPTCHA generated successfully'
        });
    } catch (error) {
        console.error('Error generating CAPTCHA:', error);
        res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
});

// API endpoint para verificar CAPTCHA con token
router.post('/verify', (req, res) => {
    const { solution, token } = req.body;
    const result = captcha.verify(token, solution);

    if (!result.success && result.code === 'MISSING_PARAMS') {
        return res.status(400).json(result);
    }

    if (!result.success && result.code === 'INVALID_TOKEN') {
        return res.status(400).json(result);
    }

    res.json(result);
});

module.exports = router;