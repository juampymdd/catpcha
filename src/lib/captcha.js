const { v4: uuidv4 } = require('uuid');
const captchaService = require('../services/captchaService');
const captchaStore = require('../services/captchaStore');

/**
 * Orchestrates the creation of a new CAPTCHA
 * @param {Object} options - Custom generation options (width, height)
 * @returns {Object} { token, text, imageBuffer }
 */
function create(options = {}) {
    const token = uuidv4();
    // svg-captcha generates its own text, so we use the new method
    const { data: imageBuffer, text } = captchaService.createCaptchaImageWithText(
        captchaService.generateRandomString(),
        options
    );
    
    captchaStore.set(token, { text });
    
    console.log(`Generated CAPTCHA ${token}: ${text}`);
    
    return { token, text, imageBuffer };
}

/**
 * Verifies a CAPTCHA solution
 * @param {string} token - The CAPTCHA ID/token 
 * @param {string} solution - The user's answer
 * @returns {Object} { success, code, message }
 */
function verify(token, solution) {
    if (!token || !solution) {
        return { success: false, code: 'MISSING_PARAMS', message: 'Token and solution are required' };
    }

    const data = captchaStore.get(token);

    if (!data) {
        return { success: false, code: 'INVALID_TOKEN', message: 'Invalid CAPTCHA token' };
    }

    const isCorrect = data.text === solution.toUpperCase();
    
    // Always delete after verification (one-time use)
    captchaStore.delete(token);

    console.log(`Verification: ${solution} -> ${isCorrect ? 'SUCCESS' : 'FAILED'} (token: ${token})`);

    return {
        success: isCorrect,
        code: isCorrect ? 'VERIFIED' : 'INCORRECT',
        message: isCorrect ? 'CAPTCHA verified successfully' : 'Incorrect solution'
    };
}

/**
 * Finds a captcha by solution (legacy fallback)
 * @param {string} solution 
 * @returns {Object|null} { token, text }
 */
function findAndRemoveBySolution(solution) {
    if (!solution) return null;
    
    const upperSolution = solution.toUpperCase();
    for (const [token, data] of captchaStore.entries()) {
        if (data.text === upperSolution) {
            captchaStore.delete(token);
            return { token, text: data.text };
        }
    }
    return null;
}

module.exports = {
    create,
    verify,
    findAndRemoveBySolution
};