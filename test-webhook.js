// test-webhook.js
import { WebhookHandler } from './webhook-handler.js';

async function testWebhook() {
  console.log('🧪 TESTING WEBHOOK HANDLER');
  console.log('============================\n');

  const handler = new WebhookHandler();
  
  // Test data matching Shopify webhook format
  const testCartData = {
    id: 'gid://shopify/Cart/123456',
    customer: {
      id: '6014914592919',
      email: 'blckgg7102@gmail.com',
      tags: 'customer, google, oxi_social_login'
    },
    line_items: [
      {
        id: 'gid://shopify/CartLine/123',
        product_id: '8603431239984',
        variant_id: '12345',
        price: '30.00',
        quantity: 4,
        properties: [
          { name: '_pskmr_tvmgi', value: 'ec.h' },
          { name: '_fyrhpiReqi', value: 'more|3,25|6,22|12,20' }
        ],
        discount_allocations: []
      }
    ]
  };

  console.log('📦 Test Cart Data:');
  console.log('- Customer:', testCartData.customer.email);
  console.log('- Tags:', testCartData.customer.tags);
  console.log('- Items:', testCartData.line_items.length);
  console.log('- Product ID:', testCartData.line_items[0].product_id);
  console.log('- Properties:', testCartData.line_items[0].properties.map(p => `${p.name}: ${p.value}`));
  console.log('');

  try {
    const result = await handler.handleCartUpdate(testCartData);
    
    console.log('✅ WEBHOOK TEST SUCCESSFUL!');
    console.log('📊 Result:', JSON.stringify(result, null, 2));
    
    if (result.discounts && result.discounts.length > 0) {
      console.log(`\n🎉 ${result.discounts.length} discount(s) would be applied:`);
      result.discounts.forEach((discount, index) => {
        console.log(`   ${index + 1}. ${discount.message}: $${discount.value.fixedAmount.amount}`);
      });
    } else {
      console.log('\nℹ️ No discounts applied');
    }
    
  } catch (error) {
    console.error('❌ WEBHOOK TEST FAILED:');
    console.error(error);
  }
}

// Run the test
testWebhook();