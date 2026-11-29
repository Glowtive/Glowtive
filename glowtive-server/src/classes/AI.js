const { Products } = require('../repos');
const { analyzeIngredients, matchesAllergy } = require('../services/ingredients');
const { recognizeProduct, productDetails } = require('../services/ai');
const { relatedTypes } = require('../services/productTypes');
const Product = require('./Product');
const Alternatives = require('./Alternatives');

const MIN_RESULTS = 3; // fewer safe alternatives than this → also use very close product types

/**
 * AI (Class Diagram 3.3.4) — the artificial intelligence part of Glowtive
 *   + AnalyzeIngredients(ingredients: List<String>): List<String>               ingredients that may irritate the skin
 *   + MatchAllergens(ingredients: List<String>, allergyList: List<String>): List<String>   ingredients that match the allergies
 *   + CheckProductSafety(product: Product, allergyList: List<String>): String    "safe" | "allergy" | "irritant"
 *   + GenerateAlternatives(product: Product, allergyList: List<String>): List<Alternatives>
 *   + MatchIngredient(): void                                                    one ingredient vs one allergy (INCI names)
 * It also talks to the OpenAI model (RecognizeProduct, GetProductDetails) for the ImageAnalyzer.
 */
class AI {
  constructor() {
    this.SimilarTypes = [];   // close types added by GenerateAlternatives when needed
  }

  // ---------- ingredient analysis (FR-4) ----------
  AnalyzeIngredients(ingredients = []) {
    return analyzeIngredients(ingredients, []).irritants.map((i) => i.ingredient);
  }

  MatchAllergens(ingredients = [], allergyList = []) {
    return ingredients.filter((ingredient) => allergyList.some((allergy) => this.MatchIngredient(ingredient, allergy)));
  }

  // true when the ingredient is (a name of) the allergy, e.g. "Methylparaben" ↔ "Parabens"
  MatchIngredient(ingredient, allergy) {
    return matchesAllergy(ingredient, allergy);
  }

  CheckProductSafety(product, allergyList = []) {
    if (this.MatchAllergens(product.Ingredient, allergyList).length) return 'allergy';
    if (this.AnalyzeIngredients(product.Ingredient).length) return 'irritant';
    return 'safe';
  }

  // full result used by the app (Product analysis page)
  Analysis(product, allergyList = []) {
    return analyzeIngredients(product.Ingredient, allergyList);
  }

  // ---------- recommendations (FR-5) ----------
  GenerateAlternatives(product, allergyList = []) {
    const safe = (rows) => rows.map((r) => new Product(r))
      .filter((p) => this.MatchAllergens(p.Ingredient, allergyList).length === 0);   // FR-5.2

    let list = safe(Products.sameTypeExcept(product.Type, product.ProductID));       // same product type
    this.SimilarTypes = [];
    if (list.length < MIN_RESULTS) {
      const similar = safe(Products.typesExcept(relatedTypes(product.Type), product.ProductID));
      this.SimilarTypes = [...new Set(similar.map((p) => p.Type))];
      list = [...list, ...similar];
    }
    // price used by "cheaper": the scanned price, or the usual price of this type if unknown
    const referencePrice = product.Price ?? Products.typicalPrice([product.Type, ...relatedTypes(product.Type)]);
    return list.map((p) => new Alternatives(p, referencePrice, this.CheckProductSafety(p, allergyList), this.AnalyzeIngredients(p.Ingredient)));
  }

  // ---------- OpenAI model ----------
  RecognizeProduct(buffer, mime, catalog, chosenCategory) {
    return recognizeProduct(buffer, mime, catalog, chosenCategory);
  }

  GetProductDetails(product) {
    return productDetails(product);
  }
}

module.exports = AI;
