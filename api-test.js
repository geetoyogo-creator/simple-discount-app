// api-test.js
import { ShopifyAPI } from './shopify-api.js';

async function testAPI() {
  console.log('🧪 Testing Shopify API Connection...');
  
  const shopify = new ShopifyAPI();
  const connected = await shopify.testConnection();
  
  if (connected) {
    console.log('🎉 API is working! Ready to integrate your discount logic.');
  } else {
    console.log('❌ API connection failed. Check your credentials.');
  }
}

testAPI();