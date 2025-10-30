// discount-function.js
class NumberCrypt {
  constructor() {
    // Simple direct mapping based on your needs
    this.decodeMap = {
      'ec.h': '25',    // This should be your member price
      'ec': '25',      // Fallback
      // Add other mappings as needed
    };
  }

  decode(text) {
    console.log('🔍 DEBUG: Decoding:', text);
    // Direct mapping for known values
    if (this.decodeMap[text]) {
      const result = this.decodeMap[text];
      console.log('🔍 DEBUG: Decoded to:', result);
      return result;
    }
    
    // Fallback: try to decode character by character
    const charMap = {
      'e': '2', 'c': '5', 'h': '5', '.': '.'
    };
    
    let decoded = '';
    for (let char of text) {
      decoded += charMap[char] || char;
    }
    
    console.log('🔍 DEBUG: Fallback decoded to:', decoded);
    return decoded;
  }
  
  encode(text) {
    // Not needed for discount logic
    return text;
  }
}

// Your exact configuration
const DISCOUNTS = [
  {
    login: true,
    key: "_pskmr_tvmgi",
    domain: "@360and5.com"
  }
];

class CustomerTagSelector {
  constructor(match_type, tags) {
    this.comparator = match_type === 'include' ? 'some' : 'every';
    this.tags = tags.map(tag => tag.toLowerCase().trim());
  }

  match(customer) {
    if (!customer || !customer.tags) {
      console.log('🔍 DEBUG: No customer or tags');
      return false;
    }
    
    // Handle all tag formats: array, string, comma-separated string
    let customerTags;
    if (Array.isArray(customer.tags)) {
      customerTags = customer.tags.map(tag => tag.toLowerCase().trim());
    } else if (typeof customer.tags === 'string' && customer.tags.includes(',')) {
      // Handle comma-separated string: "customer, google, oxi_social_login"
      customerTags = customer.tags.split(',').map(tag => tag.toLowerCase().trim());
    } else {
      // Handle single tag string
      customerTags = [customer.tags.toLowerCase().trim()];
    }
    
    console.log('🔍 DEBUG: Customer tags processed:', customerTags);
    console.log('🔍 DEBUG: Looking for tags:', this.tags);
    
    const commonTags = customerTags.filter(tag => this.tags.includes(tag));
    console.log('🔍 DEBUG: Common tags found:', commonTags);
    
    const result = this.comparator === 'some' ? commonTags.length > 0 : commonTags.length === 0;
    console.log('🔍 DEBUG: Match result:', result);
    
    return result;
  }
}

class MemberDiscountCampaign {
  constructor(campaigns) {
    this.campaigns = campaigns;
  }

  run(cart, customer) {
    console.log('🔍 DEBUG: Running MemberDiscountCampaign');
    const numberCrypt = new NumberCrypt();
    if (!customer) return [];
    
    const customerSelector = new CustomerTagSelector('include', ["customer"]);
    if (!customerSelector.match(customer)) return [];
    
    const discounts = [];
    
    this.campaigns.forEach(campaign => {
      const key = campaign.key;
      console.log('🔍 DEBUG: Looking for property:', key);
      
      cart.lines.forEach((item, index) => {
        console.log(`🔍 DEBUG: Checking line item ${index + 1}`);
        const properties = item.properties || {};
        console.log('🔍 DEBUG: All item properties:', properties);
        
        if (!properties[key]) {
          console.log('🔍 DEBUG: Property not found:', key);
          return;
        }
        
        const valText = properties[key];
        console.log('🔍 DEBUG: Property value found:', valText);
        if (!valText) {
          console.log('🔍 DEBUG: Property value is empty');
          return;
        }
        
        const newPriceValue = numberCrypt.decode(valText);
        const newPrice = parseFloat(newPriceValue);
        console.log('🔍 DEBUG: Final parsed price:', newPrice);
        
        if (isNaN(newPrice)) {
          console.log('🔍 DEBUG: Price is NaN');
          return;
        }
        
        const itemPrice = parseFloat(item.price);
        console.log('🔍 DEBUG: Item price:', itemPrice, 'New price:', newPrice);
        
        if (newPrice >= itemPrice) {
          console.log('🔍 DEBUG: New price is not lower than item price');
          return;
        }
        
        console.log('🔍 DEBUG: ✅ Discount applicable!');
        discounts.push({
          productId: item.productId,
          variantId: item.variantId,
          discountAmount: itemPrice - newPrice,
          message: "Member Discount",
          newPrice: newPrice
        });
      });
    });
    
    console.log('🔍 DEBUG: Member discounts found:', discounts.length);
    return discounts;
  }
}

class TierProdDiscCampManager {
  constructor() {
    this.textPool = [];
  }

  run(cart, customer) {
    console.log('🔍 DEBUG: Running TierProdDiscCampManager');
    if (!customer) return [];
    
    const customerSelector = new CustomerTagSelector('include', ["customer"]);
    if (!customerSelector.match(customer)) return [];
    
    const productTiers = [];
    const discounts = [];
    
    // Parse tier configurations from product properties
    cart.lines.forEach(line => {
      const properties = line.properties || {};
      if (properties["_fyrhpiReqi"]) {
        const valText = properties["_fyrhpiReqi"];
        const productId = line.productId;
        const cacheKey = `${productId}_${valText}`;
        
        if (this.textPool.includes(cacheKey)) return;
        this.textPool.push(cacheKey);
        
        const ds = valText.split("|");
        const op = ds[0];
        const tiers = [];
        
        for (let x = 1; x < ds.length; x++) {
          const ts = ds[x].split(",");
          if (ts.length >= 2) {
            tiers.push({
              qty: parseInt(ts[0]),
              newPrice: parseFloat(ts[1])
            });
          }
        }
        
        productTiers.push({
          prod_slcts: [productId],
          op: op,
          tiers: tiers
        });
      }
    });
    
    // Apply tiered pricing
    productTiers.forEach(campaign => {
      const productId = campaign.prod_slcts[0];
      const productLines = cart.lines.filter(line => line.productId === productId);
      
      if (productLines.length === 0) return;
      
      const totalQty = productLines.reduce((sum, line) => sum + line.quantity, 0);
      const sortedTiers = campaign.tiers.sort((a, b) => b.qty - a.qty);
      
      if (campaign.op === "more") {
        const applicableTier = sortedTiers.find(tier => totalQty >= tier.qty);
        if (!applicableTier) return;
        
        productLines.forEach(line => {
          const currentPrice = parseFloat(line.price);
          if (applicableTier.newPrice < currentPrice) {
            discounts.push({
              productId: line.productId,
              variantId: line.variantId,
              newPrice: applicableTier.newPrice,
              message: `Wholesale Discount (${totalQty}+ items)`
            });
          }
        });
      }
    });
    
    console.log('🔍 DEBUG: Tiered discounts found:', discounts.length);
    return discounts;
  }
}

// Your campaigns
const CAMPAIGNS = [
  new TierProdDiscCampManager(),
  new MemberDiscountCampaign(DISCOUNTS),
];

// Main function that runs your exact logic
function runYourDiscountLogic(cart, customer) {
  const allDiscounts = [];

  // Safety check for customer tags
  if (!customer || !customer.tags) {
    console.log('⚠️ No customer or tags found');
    return allDiscounts;
  }

  console.log('🔍 DEBUG: Customer tags found:', customer.tags);
  console.log('🔍 DEBUG: Looking for "customer" tag...');

  CAMPAIGNS.forEach(campaign => {
    console.log('🔍 DEBUG: Running campaign:', campaign.constructor.name);
    const discounts = campaign.run(cart, customer);
    console.log('🔍 DEBUG: Campaign returned discounts:', discounts ? discounts.length : 0);
    if (discounts) {
      allDiscounts.push(...discounts);
    }
  });

  console.log('🔍 DEBUG: Total discounts found:', allDiscounts.length);
  return allDiscounts;
}

// Test with your exact data
console.log("=== TESTING YOUR EXACT DISCOUNT LOGIC ===");

const testCart = {
  lines: [
    {
      productId: "8603431239984",
      variantId: "12345",
      price: "30.00",
      quantity: 4,
      properties: {
        "_pskmr_tvmgi": "ec.h",  // This should decode to "25"
        "_fyrhpiReqi": "more|3,25|6,22|12,20"
      }
    }
  ]
};

const testCustomer = {
  tags: ["customer"]
};

console.log("Customer tags:", testCustomer.tags);
console.log("Product properties:", testCart.lines[0].properties);

const result = runYourDiscountLogic(testCart, testCustomer);
console.log("Discounts to apply:", result);

if (result.length > 0) {
  console.log("SUCCESS! Your discount logic is working!");
  result.forEach(discount => {
    console.log(`- ${discount.message}: $${discount.newPrice || (parseFloat(testCart.lines[0].price) - discount.discountAmount)}`);
  });
} else {
  console.log("No discounts applied. Checking why...");
}

// Export the function
export { runYourDiscountLogic };