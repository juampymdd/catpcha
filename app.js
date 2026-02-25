const express = require('express');
const path = require('path');
const apiRoutes = require('./src/routes/apiRoutes');
const legacyRoutes = require('./src/routes/legacyRoutes');
const baseRoutes = require('./src/routes/baseRoutes');

const app = express();
const port = process.env.PORT || 3334;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Root route to serve the demo with dynamic base URL
app.get('/', (req, res) => {
    const fs = require('fs');
    const indexContent = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
    const baseUrl = process.env.API_BASE_URL || `http://localhost:${port}`;
    const renderedContent = indexContent.replace(/{{API_BASE_URL}}/g, baseUrl);
    res.send(renderedContent);
});

// Routes
app.use('/api', apiRoutes);
app.use('/', legacyRoutes); // Original endpoints at root
app.use('/', baseRoutes);   // Home, health, etc.

app.listen(port, '0.0.0.0', () => {
    console.log(`CAPTCHA service running on port ${port}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`Secret key: ${process.env.SECRET_KEY ? 'SET' : 'NOT SET'}`);
});