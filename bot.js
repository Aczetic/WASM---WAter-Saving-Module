const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

app.use(express.json());

let isReady = false;

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

client.on('qr', qr => {
    console.log('Scan this QR code with WhatsApp:');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    isReady = true;
    console.log('✅ WhatsApp client is ready!');
});

client.on('disconnected', () => {
    isReady = false;
    console.log('⚠️  WhatsApp client disconnected.');
});

// Endpoint for your ESP-01
app.post('/alert', async (req, res) => {
    if (!isReady) {
        return res.status(503).send('WhatsApp client not ready yet. Please wait.');
    }

    const numbers = ['917458911777', '919250198597', '918840282754', '919936825885'];
    const message = '🚨 WATER TANK FULL! Turn off the motor.';

    for (const num of numbers) {
        try {
            await client.sendMessage(`${num}@c.us`, message);
            console.log(`✅ Message sent to ${num}`);
        } catch (err) {
            console.error(`❌ Failed to send to ${num}:`, err.message);
        }
    }

    res.send('Alert sent');
});

app.listen(8080, () => {
    console.log('🚀 Server listening on port 8080');
});

client.initialize();