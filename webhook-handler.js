// webhook-handler.js - SAFER VERSION
import { ShopifyAPI } from './shopify-api.js';
import { runYourDiscountLogic } from './discount-function.js';

export class WebhookHandler {
  constructor() {
    this.shopify = new ShopifyAPI();
  }

  async handleCartUpdate(webhookData) {
    console.log('🔄 Processing real-time cart update...');
    
    try {
      const cart = webhookData;
      const customer = cart.customer;

      if (!customer) {
        console.log('ℹ️ No customer associated with cart');
        return { discounts: [] };
      }

      console.log(`👤 Customer: ${customer.email}`);
      console.log(`🛒 Cart ID: ${cart.id}`);
      console.log(`📦 Items: ${cart.line_items.length}`);

      // Convert Shopify cart to our format
      const formattedCart = {
        lines: cart.line_items.map(item => ({
          productId: item.product_id.toString(),
          variantId: item.variant_id.toString(),
          price: item.price,
          quantity: item.quantity,
          properties: this.parseProperties(item.properties),
          discounted: item.discount_allocations.length > 0
        }))
      };

      // Run your discount logic
      const discounts = runYourDiscountLogic(formattedCart, customer);
      
      console.log(`💰 Calculated ${discounts.length} discounts`);

      if (discounts.length > 0) {
        // SAFE discount logging
        discounts.forEach((discount, index) => {
          const amount = this.getDiscountAmount(discount);
          console.log(`   ${index + 1}. ${discount.message}: $${amount}`);
        });
        
        // Return discounts to be applied to cart
        return { discounts: this.formatDiscountsForShopify(discounts) };
      }

      return { discounts: [] };

    } catch (error) {
      console.error('❌ Webhook error:', error);
      return { discounts: [] };
    }
  }

  // SAFE method to get discount amount from any format
  getDiscountAmount(discount) {
    // Try different possible formats
    if (discount.value?.fixedAmount?.amount) {
      return discount.value.fixedAmount.amount;
    }
    if (discount.newPrice) {
      return discount.newPrice;
    }
    if (discount.discountAmount) {
      return discount.discountAmount;
    }
    if (discount.value?.amount) {
      return discount.value.amount;
    }
    return 'Unknown';
  }

  // Format discounts for Shopify API
  formatDiscountsForShopify(discounts) {
    return discounts.map(discount => ({
      targets: discount.targets || [{ productVariant: { id: discount.variantId } }],
      value: discount.value || { fixedAmount: { amount: this.getDiscountAmount(discount) } },
      message: discount.message || 'Member Discount'
    }));
  }

  parseProperties(properties) {
    if (!properties) return {};
    
    const result = {};
    properties.forEach(prop => {
      result[prop.name] = prop.value;
    });
    return result;
  }

  async setupWebhooks() {
    console.log('🔧 Setting up cart update webhook...');
    
    const webhookData = {
      webhook: {
        topic: 'carts/update',
        address: 'https://your-app-url.com/webhooks/cart-update', // Your webhook URL
        format: 'json'
      }
    };

    try {
      const response = await fetch(`${this.shopify.baseUrl}/webhooks.json`, {
        method: 'POST',
        headers: this.shopify.headers,
        body: JSON.stringify(webhookData)
      });
      
      const result = await response.json();
      console.log('✅ Webhook created:', result.webhook);
      
    } catch (error) {
      console.error('❌ Webhook setup failed:', error);
    }
  }
}