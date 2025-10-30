// list-customers.js
import { ShopifyAPI } from './shopify-api.js';

async function listCustomers() {
  console.log('📋 Fetching customers from your store...');
  
  const shopify = new ShopifyAPI();
  
  try {
    const response = await fetch(`https://toyogo-supermart.myshopify.com/admin/api/2024-01/customers.json`, {
      headers: {
        'X-Shopify-Access-Token': 'your-access-token', // Use your actual token
        'Content-Type': 'application/json'
      }
    });
    
    const data = await response.json();
    console.log(`✅ Found ${data.customers.length} customers`);
    
    data.customers.forEach(customer => {
      console.log(`👤 ID: ${customer.id} | Email: ${customer.email} | Tags: ${customer.tags}`);
    });
    
  } catch (error) {
    console.error('❌ Error fetching customers:', error);
  }
}

listCustomers();