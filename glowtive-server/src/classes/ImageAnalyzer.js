const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const { Products } = require('../repos');
const AI = require('./AI');
const HttpError = require('../utils/httpError');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');

/**
 * ImageAnalyzer (Class Diagram 3.3.4) — FR-2.3
 *   - AnalysisStatus: boolean   - ImageID: String
 *   + AnalyzeImage(): void                    AI recognizes the product in the photo
 *   + CheckAnalysisStatus(): boolean          true when the analysis finished and a product was found
 *   + ExtractIngredients(): List<String>      the product's ingredients
 */
class ImageAnalyzer {
  constructor(file, chosenCategory = null) {
    this.ai = new AI();                 // ImageAnalyzer 1 — 1 AI
    this.file = file;                   // { buffer, mimetype }
    this.chosenCategory = chosenCategory;
    this.ImageID = null;                // saved image name (uploads/<ImageID>)
    this.AnalysisStatus = false;
    this.result = null;                 // AI answer
  }

  async saveImage() {
    const ext = { 'image/png': 'png', 'image/webp': 'webp' }[this.file.mimetype] || 'jpg';
    this.ImageID = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.writeFile(path.join(UPLOAD_DIR, this.ImageID), this.file.buffer);
    return `/uploads/${this.ImageID}`;
  }

  get imageUrl() {
    return this.ImageID ? `/uploads/${this.ImageID}` : null;
  }

  async AnalyzeImage() {
    const catalog = Products.catalog().map((p) => ({ id: String(p.id), brand: p.brand, name: p.name, type: p.type }));
    try {
      this.result = await this.ai.RecognizeProduct(this.file.buffer, this.file.mimetype, catalog, this.chosenCategory);
    } catch (err) {
      console.error('AI error:', err.message);
      throw new HttpError(502, 'ai_unavailable', 'The AI service is not available right now, please try again');
    }
    await this.saveImage();
    this.AnalysisStatus = true;
  }

  CheckAnalysisStatus() {
    return this.AnalysisStatus && !!this.result?.is_product;
  }

  /**
   * Ingredients of the recognized product. The photo usually shows only the front of the product,
   * so when the label has no ingredient list the AI is asked for the product's list by brand + name.
   */
  async ExtractIngredients(product, { force = false } = {}) {
    if (product && product.Ingredient.length && !force) return product.Ingredient;
    const fromImage = Array.isArray(this.result?.ingredients) ? this.result.ingredients.slice(0, 80) : [];
    if (fromImage.length && !force) return fromImage;
    const details = await this.ai.GetProductDetails({ brand: product?.Brand || this.result?.brand, name: product?.Name || this.result?.name, type: product?.Type || this.result?.type });
    this.details = details;
    if (product && product.Ingredient.length) return product.Ingredient;
    if (fromImage.length) return fromImage;
    return details?.ingredients?.slice(0, 80) || [];
  }
}

module.exports = ImageAnalyzer;
