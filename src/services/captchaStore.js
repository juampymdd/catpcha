// Store captcha solutions temporarily (in production, use Redis or database)
const captchaStore = new Map();

module.exports = captchaStore;