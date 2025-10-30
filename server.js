// server.js
import express from 'express';
import { WebhookHandler } from './webhook-handler.js';

const app = express();
const PORT = 3000;
const webhookHandler = new WebhookHandler();

app.use(express.json());

// Webhook endpoint for cart updates
app.post('/webhooks/cart-update', async (req, res) => {
  console.log('📨 Received cart update webhook');
  
  try {
    const result = await webhookHandler.handleCartUpdate(req.body);
    
    // Return discounts to Shopify
    res.json(result);
    
  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Toyogo Discount App Running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 Webhook URL: http://localhost:${PORT}/webhooks/cart-update`);
  console.log(`❤️ Health check: http://localhost:${PORT}/health`);
});