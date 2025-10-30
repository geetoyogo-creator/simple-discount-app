// shopify-api.js
import { SHOPIFY_CONFIG } from './shopify-config.js';

export class ShopifyAPI {
  constructor() {
    this.baseUrl = `https://${SHOPIFY_CONFIG.shopName}.myshopify.com/admin/api/2024-01`;
    this.headers = {
      'X-Shopify-Access-Token': SHOPIFY_CONFIG.accessToken,
      'Content-Type': 'application/json'
    };
  }

  async getCustomer(customerId) {
    try {
      const response = await fetch(`${this.baseUrl}/customers/${customerId}.json`, {
        headers: this.headers
      });
      const data = await response.json();
      return data.customer;
    } catch (error) {
      console.error('Error fetching customer:', error);
      return null;
    }
  }

  async createPriceRule(discountData) {
    try {
      const response = await fetch(`${this.baseUrl}/price_rules.json`, {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify({
          price_rule: {
            title: discountData.title,
            target_type: "line_item",
            target_selection: "entitled",
            allocation_method: "each",
            value_type: "fixed_amount",
            value: `-${discountData.amount}`,
            customer_selection: "all",
            starts_at: new Date().toISOString(),
            entitled_product_ids: discountData.productIds
          }
        })
      });
      const data = await response.json();
      console.log('Created price rule:', data);
      return data;
    } catch (error) {
      console.error('Error creating price rule:', error);
      return null;
    }
  }

  // ADD THIS MISSING METHOD:
 async testConnection() {
    try {
      console.log('Testing connection to:', this.baseUrl);
      const response = await fetch(`${this.baseUrl}/shop.json`, {
        headers: this.headers
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Shopify API Response:', data);
      
      if (data.shop && data.shop.name) {
        console.log('✅ Shopify connection successful!');
        console.log('Store:', data.shop.name);
        return true;
      } else {
        console.log('❌ Unexpected response format');
        return false;
      }
    } catch (error) {
      console.error('❌ Shopify connection failed:', error.message);
      return false;
    }
  }
}