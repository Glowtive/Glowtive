const bcrypt = require('bcryptjs');
const { Users, Products, Scans } = require('../repos');
const ImageAnalyzer = require('./ImageAnalyzer');
const Product = require('./Product');

/**
 * USER (Class Diagram 3.3.4)
 *   - PhoneNumber: String   - Name: String   - AllergyList: List<String>   - Password: String (bcrypt hash)
 *   + SignUp(): void                    FR-1.1
 *   + SignIn(): boolean                 FR-1.2
 *   + SignOut(): void                   FR-1.3
 *   + ProvideProductImage(): void       FR-2 (upload / capture → analysis)
 *   + SetAllergyInformation(): void     FR-3
 *   + EditAccountInformation(): void    Edit profile
 *   + ResetPassword(): void             FR-1.4
 */
class User {
  constructor(row) {
    this.UserID = row.id;
    this.PhoneNumber = row.phone;
    this.Name = row.name;
    this.AllergyList = row.allergies || [];
    this.Password = row.passwordHash;   // only the hash is stored, never the real password
    this.Verified = !!row.verified;
    this.AllergySet = !!row.allergySet;   // answered the allergy page at least once
    this.CreatedAt = row.createdAt;
  }

  static FindByID(id) {
    const row = Users.findById(id);
    return row ? new User(row) : null;
  }

  static FindByPhone(phone) {
    const row = Users.findByPhone(phone);
    return row ? new User(row) : null;
  }

  // FR-1.1 create the account (it becomes active after the 4-digit code is entered)
  static async SignUp({ name, phone, password }) {
    const existing = User.FindByPhone(phone);
    const passwordHash = await bcrypt.hash(password, 10);
    if (existing) {                     // signed up before but never entered the code
      Users.update(existing.UserID, { name, passwordHash });
      return User.FindByID(existing.UserID);
    }
    return new User(Users.create({ name, phone, passwordHash }));
  }

  // FR-1.2 true when the password is correct (the OTP is sent after this)
  async SignIn(password) {
    return bcrypt.compare(password, this.Password);
  }

  // FR-1.3 the token is deleted on the phone; nothing is kept on the server
  SignOut() {}

  MarkVerified() {
    if (!this.Verified) Users.markVerified(this.UserID);
    this.Verified = true;
  }

  /**
   * FR-2 the user provides a product image (camera or gallery)
   * → ImageAnalyzer recognizes the product and extracts the ingredients (FR-2.3, FR-2.4)
   * → the ingredients are checked against the user's allergies (FR-4)
   */
  async ProvideProductImage(file, chosenCategory) {
    const analyzer = new ImageAnalyzer(file, chosenCategory);
    await analyzer.AnalyzeImage();
    const ai = analyzer.result;

    if (!analyzer.CheckAnalysisStatus()) {
      Scans.create({ userId: this.UserID, category: chosenCategory, imageUrl: analyzer.imageUrl, result: 'not_product', aiReason: ai.reason || '' });
      return { type: 'not_product', reason: ai.reason || '' };
    }

    // 1) product from the dataset  2) same brand + name found by an earlier scan  3) new product from the AI answer
    let row = ai.matched_product_id ? Products.findById(ai.matched_product_id) : null;
    if (!row && ai.brand && ai.name) row = Products.findByKey(Products.makeKey(ai.brand, ai.name));
    if (!row) {
      row = Products.create({
        brand: ai.brand || 'Unknown brand',
        name: ai.name || 'Unknown product',
        type: ai.type || 'Other',
        variant: ai.variant || '',
        category: ai.category || chosenCategory || 'other',
        organic: !!ai.organic,
        price: typeof ai.estimated_price_sar === 'number' ? Math.round(ai.estimated_price_sar) : null,
        ingredients: [],
        imageUrl: analyzer.imageUrl,
        source: 'ai',
      });
    } else if (!row.imageUrl && row.source !== 'seed') {
      Products.setImage(row.id, analyzer.imageUrl);
    }
    let product = Product.FindByID(row.id);

    // FR-2.3 extract the ingredients (and the price / brand if they are unknown)
    const unknownBrand = /^unknown/i.test(product.Brand || '');
    if (!product.Ingredient.length || product.Price == null || unknownBrand) {
      const ingredients = await analyzer.ExtractIngredients(product, { force: product.Price == null || unknownBrand });
      const d = analyzer.details || {};
      product = new Product(Products.setDetails(product.ProductID, {
        ingredients: product.Ingredient.length ? null : ingredients,
        price: product.Price == null ? d.estimated_price_sar ?? null : null,
        brand: unknownBrand && d.brand && !/^unknown/i.test(d.brand) ? d.brand : null,
      }));
    }

    Scans.create({ userId: this.UserID, productId: product.ProductID, category: chosenCategory, imageUrl: analyzer.imageUrl, result: 'product', aiReason: ai.reason || '' });

    return {
      type: 'product',
      product: { ...product.toPublic(), scannedImageUrl: analyzer.imageUrl },
      analysis: analyzer.ai.Analysis(product, this.AllergyList),   // FR-4 (AI class)
      ingredientsSource: ai.ingredients_source || 'knowledge',
    };
  }

  // FR-3.1 / FR-3.2 save the allergy list (one row per ingredient in the allergies table)
  SetAllergyInformation(allergyList) {
    Users.setAllergies(this.UserID, allergyList);
    this.AllergyList = allergyList;
    this.AllergySet = true;
  }

  // Edit name / phone / password
  async EditAccountInformation({ name, phone, password } = {}) {
    const changes = {};
    if (name !== undefined) changes.name = name;
    if (phone !== undefined) changes.phone = phone;
    if (password !== undefined) changes.passwordHash = await bcrypt.hash(password, 10);
    const row = Users.update(this.UserID, changes);
    Object.assign(this, new User(row));
  }

  // FR-1.4 set a new password (after the 4-digit code was confirmed)
  async ResetPassword(newPassword) {
    await this.EditAccountInformation({ password: newPassword });
  }

  toPublic() {
    return { id: String(this.UserID), name: this.Name, phone: this.PhoneNumber, allergies: this.AllergyList, allergySet: this.AllergySet, createdAt: this.CreatedAt };
  }
}

module.exports = User;
