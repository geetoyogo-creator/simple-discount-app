// test-real-customer.js
import { ShopifyAPI } from './shopify-api.js';
import { runYourDiscountLogic } from './discount-function.js';

async function testRealCustomer() {
  console.log('🧪 Testing with REAL customer ID: 6014914592919');
  
  const shopify = new ShopifyAPI();
  
  try {
    // Get real customer data
    const customer = await shopify.getCustomer('6014914592919');
    
    if (customer) {
      console.log('✅ REAL Customer found!');
      console.log('📧 Email:', customer.email);
      console.log('🏷️ Tags:', customer.tags);
      console.log('👤 Name:', customer.first_name, customer.last_name);
      
      // Test your discount logic with real customer
      const mockCart = {
        lines: [
          {
            productId: "8603431239984",
            variantId: "12345", 
            price: "30.00",
            quantity: 4,
            properties: {
              "_pskmr_tvmgi": "ec.h",
              "_fyrhpiReqi": "more|3,25|6,22|12,20"
            }
          }
        ]
      };
      
      const discounts = runYourDiscountLogic(mockCart, customer);
      console.log('💰 Discounts to apply:', discounts.length);
      
      if (discounts.length > 0) {
        console.log('🎉 SUCCESS! Your discount logic works with real customer data!');
        discounts.forEach(discount => {
          console.log(`   - ${discount.message}: $${discount.newPrice}`);
        });
      }
      
    } else {
      console.log('❌ Customer not found - check the ID');
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testRealCustomer();