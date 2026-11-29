const { Products } = require('../repos');

/**
 * Product (Class Diagram 3.3.4)
 *   - ProductID: String   - Name: String   - Price: double
 *   - Category: String    - Ingredient: List<String>
 */
class Product {
  constructor(data) {
    this.ProductID = String(data.id);
    this.Name = data.name;
    this.Brand = data.brand;
    this.Type = data.type;
    this.Price = data.price;            // SAR, null = unknown
    this.Category = data.category;
    this.Ingredient = data.ingredients || [];
    this.IsOrganic = !!data.organic;
    this.ImageUrl = data.imageUrl || null;
    this.Source = data.source;
  }

  static FindByID(id) {
    const row = Products.findById(id);
    return row ? new Product(row) : null;
  }

  // what the app receives
  toPublic() {
    return {
      id: this.ProductID, brand: this.Brand, name: this.Name, type: this.Type, category: this.Category,
      organic: this.IsOrganic, price: this.Price, currency: 'SAR', ingredients: this.Ingredient,
      imageUrl: this.ImageUrl, source: this.Source,
    };
  }
}

module.exports = Product;
