const fetch = require('node-fetch');

async function testWebhook() {
    try {
        console.log('Sending request to webhook...');
        const response = await fetch('http://localhost:3000/api/payments/webhook', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                type: 'payment',
                data: { id: '123456789' }
            })
        });

        const data = await response.json();
        console.log('Status:', response.status);
        console.log('Response:', data);
    } catch (error) {
        console.error('Error:', error);
    }
}

testWebhook();
