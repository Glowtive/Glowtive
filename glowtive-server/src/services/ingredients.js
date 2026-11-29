// Ingredient safety checks: user allergies + common irritants (with INCI synonyms)

const norm = (s = '') => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

// Groups of ingredients that are often listed under different names on labels
const GROUPS = {
  Parabens: ['paraben', 'methylparaben', 'ethylparaben', 'propylparaben', 'butylparaben', 'isobutylparaben'],
  Fragrance: ['fragrance', 'parfum', 'perfume', 'aroma', 'linalool', 'limonene', 'citronellol', 'geraniol', 'eugenol'],
  Sulfates: ['sulfate', 'sulphate', 'sodium lauryl sulfate', 'sodium laureth sulfate', 'sls', 'sles'],
  Alcohol: ['alcohol denat', 'denatured alcohol', 'sd alcohol', 'ethanol'], // not fatty alcohols like cetearyl alcohol
  Formaldehyde: ['formaldehyde', 'dmdm hydantoin', 'quaternium 15', 'imidazolidinyl urea', 'diazolidinyl urea'],
  Lanolin: ['lanolin'],
  Nickel: ['nickel'],
};

// Shown as "may cause irritation for sensitive users"
const COMMON_IRRITANT_GROUPS = ['Parabens', 'Fragrance', 'Sulfates', 'Alcohol', 'Formaldehyde'];

function termsFor(allergy) {
  const n = norm(allergy);
  const group = Object.entries(GROUPS).find(([name, terms]) => norm(name) === n || terms.includes(n) || norm(name).startsWith(n));
  return group ? group[1] : [n];
}

// whole-word match (so "ethanol" does NOT match "phenoxyethanol"), plural-tolerant
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const contains = (ingredient, term) => {
  const ing = norm(ingredient);
  const t = norm(term).replace(/(es|s)$/, '');
  if (!t || t.length < 3) return ing === norm(term);
  return new RegExp(`(^| )${esc(t)}(s|es)?( |$)`, 'u').test(ing);
};

/**
 * @returns {{ allergens: {ingredient, allergy}[], irritants: {ingredient, group}[], safe: boolean }}
 */
function analyzeIngredients(ingredients = [], userAllergies = []) {
  const allergens = [];
  for (const ingredient of ingredients) {
    const hit = userAllergies.find((a) => termsFor(a).some((t) => contains(ingredient, t)));
    if (hit) allergens.push({ ingredient, allergy: hit });
  }

  const irritants = [];
  for (const ingredient of ingredients) {
    if (allergens.some((a) => a.ingredient === ingredient)) continue;
    const group = COMMON_IRRITANT_GROUPS.find((g) => GROUPS[g].some((t) => contains(ingredient, t)));
    if (group) irritants.push({ ingredient, group });
  }

  return { allergens, irritants, safe: allergens.length === 0 && irritants.length === 0 };
}

// one ingredient vs one allergy (with INCI synonyms): "Methylparaben" matches the allergy "Parabens"
const matchesAllergy = (ingredient, allergy) => termsFor(allergy).some((t) => contains(ingredient, t));

module.exports = { analyzeIngredients, matchesAllergy, GROUPS };
