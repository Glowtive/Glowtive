const { GROUPS } = require('../services/ingredients');

/**
 * Alternatives (Class Diagram 3.3.4) — one recommended alternative product (FR-5, FR-6)
 *   - AlterPrice: double   - AlterID: String   - IsOrganic: boolean
 *   + comparePrice(): boolean                       cheaper than the scanned product?
 *   + CheckOrganic(): boolean
 *   + FilterByPrice(alternatives): List<Alternatives>                 FR-6.1
 *   + FilterByOrganic(alternatives): List<Alternatives>               FR-6.2
 *   + FilterByAllergy(alternatives, allergyList): List<Alternatives>  FR-5.2
 *   + GetAlternativeDetails(): List<Alternatives>                     FR-5.3
 * The list itself is made by AI.GenerateAlternatives().
 */
class Alternatives {
  constructor(product, referencePrice, safety = 'safe', irritants = []) {
    this.AlterID = product.ProductID;
    this.AlterPrice = product.Price;
    this.IsOrganic = product.IsOrganic;
    this.Product = product;
    this.ReferencePrice = referencePrice;   // price of the scanned product
    this.Safety = safety;                   // from AI.CheckProductSafety
    this.Irritants = irritants;
  }

  comparePrice() {
    return this.ReferencePrice != null && this.AlterPrice != null && this.AlterPrice < this.ReferencePrice;
  }

  CheckOrganic() {
    return this.IsOrganic;
  }

  static FilterByPrice(alternatives) {
    return alternatives.filter((a) => a.comparePrice());
  }

  static FilterByOrganic(alternatives) {
    return alternatives.filter((a) => a.CheckOrganic());
  }

  static FilterByAllergy(alternatives, allergyList, ai) {
    return alternatives.filter((a) => ai.MatchAllergens(a.Product.Ingredient, allergyList).length === 0);
  }

  static Sort(alternatives, sort, cheaperFilter) {
    const list = [...alternatives];
    if (sort === 'price_asc' || (sort === 'recommended' && cheaperFilter)) list.sort((a, b) => a.AlterPrice - b.AlterPrice);
    else if (sort === 'price_desc') list.sort((a, b) => b.AlterPrice - a.AlterPrice);
    else list.sort((a, b) => (a.Irritants.length - b.Irritants.length) || (a.AlterPrice - b.AlterPrice));
    return list;
  }

  // what the app shows for each alternative
  GetAlternativeDetails() {
    const groupOf = (ing) => Object.keys(GROUPS).find((g) => GROUPS[g].some((t) => ing.toLowerCase().includes(t))) || ing;
    return {
      ...this.Product.toPublic(),
      safe: this.Safety === 'safe',
      irritants: [...new Set(this.Irritants.map(groupOf))],
      cheaper: this.comparePrice(),
    };
  }

  static GetAlternativeDetails(alternatives) {
    return alternatives.map((a) => a.GetAlternativeDetails());
  }
}

module.exports = Alternatives;
