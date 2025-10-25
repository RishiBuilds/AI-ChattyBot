const express = require('express');
const app = express();

app.use(express.json());

app.get('/', (req, res) => {
    res.json({ 
        message: 'AI Chatbot API',
        status: 'running',
        version: '1.0.0'
    });
});

app.get('/health', (req, res) => {
    res.json({ 
        status: 'healthy',
        timestamp: new Date().toISOString()
    });
});

module.exports = app;