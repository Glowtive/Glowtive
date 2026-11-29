import random, json, re, sys
random.seed(2026)
SEED_DIR=sys.argv[1]
base_counts={"Blush":8,"Lipstick":2,"Lip Tint":2,"Foundation":3,"Concealer":2,"Mascara":2,"Eyeliner":1,"Highlighter":1,"Setting Powder":1,"Moisturizer":4,"Cleanser":3,"Serum":4,"Sunscreen":3,"Toner":2,"Eye Cream":1,"Face Mask":1}
target={'Foundation':12,'Concealer':9,'Primer':7,'Setting Powder':7,'Setting Spray':6,'Blush':12,'Highlighter':7,
 'Lipstick':12,'Lip Gloss':8,'Lip Tint':8,'Mascara':10,'Eyeliner':8,'Eyeshadow':8,'Brow Gel':6,
 'Moisturizer':22,'Cleanser':16,'Serum':16,'Sunscreen':14,'Toner':9,'Eye Cream':8,'Face Mask':9,'Face Oil':7,
 'Exfoliator':7,'Lip Balm':8,'Body Lotion':8,'Hand Cream':6}
assert sum(target.values())==250, sum(target.values())
quota={t:target[t]-base_counts.get(t,0) for t in target}
existing=open(SEED_DIR+'/products.js').read()
keys=set((b.lower(),n.lower()) for b,n in re.findall(r"brand: '([^']+)', name: '([^']+)'",existing))
brands=['NourishCare','PureBloom','GreenPetal','EarthMuse','Lumina','Basics','Velora','DermaPure','SilkRoot','AuraLab','Desert Rose','Oud & Bloom','NaturaLeaf','CalmSkin','GlowTheory','Mira Beauty','Sahra','Lunaris','BareNature','Hydra+']
organic_brands={'GreenPetal','EarthMuse','NaturaLeaf','BareNature','Sahra'}
W='Aqua (Water)'
irritants=['Parfum','Methylparaben','Propylparaben','Alcohol Denat','Sodium Laureth Sulfate','Linalool','Limonene','DMDM Hydantoin']
T={
 'Foundation':('cosmetics',['Skin Tint','Full Cover','Second Skin','Airbrush','Velvet Matte','Dewy Glow','Long Wear','Serum'],['30 ml','SPF 15 · 30 ml','30 ml · matte'],(45,190),[W,'Cyclopentasiloxane','Titanium Dioxide','Glycerin','Phenoxyethanol'],['Aloe Barbadensis Leaf Juice','Squalane','Zinc Oxide','Glycerin','Tocopherol']),
 'Concealer':('cosmetics',['Brightening','Full Cover','Soft Focus','Radiant','Creamy'],['6 ml','5 ml'],(25,95),[W,'Cyclopentasiloxane','Glycerin','Phenoxyethanol','CI 77891'],['Aloe Barbadensis Leaf Juice','Squalane','Zinc Oxide','Tocopherol']),
 'Primer':('cosmetics',['Pore Blur','Hydrating','Glow','Mattifying','Grip'],['30 ml'],(35,140),['Dimethicone','Cyclopentasiloxane','Glycerin','Phenoxyethanol'],['Aloe Barbadensis Leaf Juice','Squalane','Glycerin']),
 'Setting Powder':('cosmetics',['Soft Focus','Translucent','Blur','Loose','Pressed'],['translucent','light','medium'],(30,130),['Silica','Mica','Dimethicone','Tocopherol'],['Silica','Kaolin','Zea Mays Starch']),
 'Setting Spray':('cosmetics',['Fix','Dewy','Matte','All Day','Refresh'],['100 ml'],(30,120),[W,'Glycerin','PVP','Phenoxyethanol'],['Rosa Damascena Flower Water','Aloe Barbadensis Leaf Juice','Glycerin']),
 'Blush':('cosmetics',['Velvet','Rosy','Peach Glow','Petal','Sunset','Silk','Coral'],['liquid · soft matte','powder · matte','cream · dewy','stick · satin'],(18,80),[W,'Glycerin','Mica','Dimethicone','CI 77491 (Iron Oxides)'],['Aloe Barbadensis Leaf Juice','Beta Vulgaris Root Extract','Rosa Damascena Flower Water','CI 77491 (Iron Oxides)']),
 'Highlighter':('cosmetics',['Glow Drops','Pearl','Champagne','Liquid Light','Shimmer'],['champagne','gold','pearl'],(30,120),[W,'Mica','Glycerin','CI 77891'],['Mica','Squalane','Tocopherol']),
 'Lipstick':('cosmetics',['Matte','Satin','Nude','Ruby','Mocha','Rose','Velvet','Cream'],['red','nude pink','rosewood','berry','coral'],(25,120),['Isododecane','Dimethicone','Cera Microcristallina','Tocopherol','CI 15850'],['Ricinus Communis Seed Oil','Cera Alba','Butyrospermum Parkii Butter','Tocopherol','CI 77491']),
 'Lip Gloss':('cosmetics',['Shine','Crystal','Juicy','Glass','Plump'],['clear','pink','peach'],(15,70),['Polybutene','Hydrogenated Polyisobutene','Silica','Tocopherol'],['Ricinus Communis Seed Oil','Simmondsia Chinensis Seed Oil','Tocopherol']),
 'Lip Tint':('cosmetics',['Water','Cherry','Fresh','Velvet','Jelly'],['cherry','berry','coral'],(15,50),[W,'Glycerin','Butylene Glycol','CI 15985'],['Aloe Barbadensis Leaf Juice','Glycerin','Beta Vulgaris Root Powder']),
 'Mascara':('cosmetics',['Volume','Lengthening','Curl','Waterproof','Lash Lift','Mega'],['black','brown'],(25,110),[W,'Cera Alba','Stearic Acid','Acrylates Copolymer','CI 77499'],['Aloe Barbadensis Leaf Juice','Copernicia Cerifera Wax','Glycerin','CI 77499']),
 'Eyeliner':('cosmetics',['Precision','Liquid','Gel','Kohl','Felt Tip'],['black','brown'],(15,70),[W,'Acrylates Copolymer','Butylene Glycol','Phenoxyethanol','CI 77266'],['Simmondsia Chinensis Seed Oil','Cera Alba','CI 77499']),
 'Eyeshadow':('cosmetics',['Desert','Nude','Smoky','Sunset','Rose Gold','Mini'],['9 shades','12 shades','single'],(30,200),['Talc','Mica','Dimethicone','Magnesium Stearate','CI 77491'],['Mica','Zinc Stearate','Simmondsia Chinensis Seed Oil','CI 77491']),
 'Brow Gel':('cosmetics',['Sculpt','Clear','Tinted','Fluffy'],['clear','brown'],(18,70),[W,'Glycerin','Acrylates Copolymer','Phenoxyethanol'],['Aloe Barbadensis Leaf Juice','Panthenol','Glycerin']),
 'Moisturizer':('skincare',['Hydra Calm','Daily Moisture','Barrier Repair','Glow Gel','Ceramide','Night Repair','Oil-Free','Rich Face','Aqua Boost','Soothing'],['50 ml','75 ml','340 g'],(20,170),[W,'Glycerin','Ceramide NP','Dimethicone','Cetearyl Alcohol','Phenoxyethanol'],['Aloe Barbadensis Leaf Juice','Squalane','Niacinamide','Ceramide NP','Butyrospermum Parkii Butter']),
 'Cleanser':('skincare',['Gentle','Foaming','Hydrating','Clarifying','Gel','Micellar','Cream'],['150 ml','200 ml','400 ml'],(18,95),[W,'Cocamidopropyl Betaine','Glycerin','Phenoxyethanol'],[W,'Decyl Glucoside','Camellia Sinensis Leaf Extract','Glycerin','Aloe Barbadensis Leaf Juice']),
 'Serum':('skincare',['Vitamin C','Niacinamide 10%','Hyaluronic','Retinol','Peptide','Brightening','Calming'],['30 ml'],(30,230),[W,'Niacinamide','Sodium Hyaluronate','Glycerin','Phenoxyethanol'],['Aloe Barbadensis Leaf Juice','Sodium Hyaluronate','Ascorbic Acid','Panthenol']),
 'Sunscreen':('skincare',['Invisible Fluid SPF 50','Mineral SPF 50','Sun Shield SPF 30','Daily UV SPF 40','Tinted SPF 50','Gel SPF 50'],['50 ml'],(40,150),[W,'Homosalate','Ethylhexyl Salicylate','Glycerin','Tocopherol'],['Zinc Oxide','Butyrospermum Parkii Butter','Simmondsia Chinensis Seed Oil','Tocopherol']),
 'Toner':('skincare',['Rose Balance','Calming Cica','Exfoliating','Hydrating','Pore'],['150 ml','200 ml'],(25,110),[W,'Glycerin','Butylene Glycol','Phenoxyethanol'],['Centella Asiatica Extract','Rosa Damascena Flower Water','Panthenol','Glycerin']),
 'Eye Cream':('skincare',['Caffeine','Brightening','Firming','Retinol'],['15 ml'],(35,190),[W,'Caffeine','Glycerin','Peptides','Phenoxyethanol'],['Aloe Barbadensis Leaf Juice','Caffeine','Squalane']),
 'Face Mask':('skincare',['Clay Detox','Hydrating Sheet','Overnight','Charcoal','Honey'],['75 ml','1 sheet'],(10,95),['Kaolin','Bentonite',W,'Glycerin'],['Kaolin','Bentonite','Aloe Barbadensis Leaf Juice','Melaleuca Alternifolia Leaf Oil']),
 'Face Oil':('skincare',['Argan','Rosehip','Squalane','Jojoba'],['30 ml'],(40,160),['Squalane','Caprylic/Capric Triglyceride','Tocopherol'],['Argania Spinosa Kernel Oil','Rosa Canina Fruit Oil','Tocopherol']),
 'Exfoliator':('skincare',['AHA','Gentle Scrub','BHA 2%','Enzyme'],['100 ml','30 ml'],(30,140),[W,'Glycolic Acid','Salicylic Acid','Glycerin'],['Jojoba Esters','Aloe Barbadensis Leaf Juice','Lactic Acid']),
 'Lip Balm':('skincare',['Repair','Honey','Shea','Overnight'],['4 g','10 g'],(10,45),['Petrolatum','Cera Alba','Lanolin','Tocopherol'],['Butyrospermum Parkii Butter','Cera Alba','Cocos Nucifera Oil']),
 'Body Lotion':('skincare',['Daily','Shea Rich','Cooling','Oat'],['250 ml','400 ml'],(20,85),[W,'Glycerin','Paraffinum Liquidum','Dimethicone'],[W,'Butyrospermum Parkii Butter','Aloe Barbadensis Leaf Juice','Glycerin']),
 'Hand Cream':('skincare',['Velvet Hands','Repair','Rose','Intensive'],['50 ml','75 ml'],(15,65),[W,'Glycerin','Dimethicone','Cetearyl Alcohol'],['Butyrospermum Parkii Butter','Glycerin','Aloe Barbadensis Leaf Juice']),
}
out=[]
for t,q in quota.items():
    cat,words,variants,(lo,hi),base,org=T[t]
    made=0; tries=0
    while made<q:
        tries+=1; assert tries<5000, t
        kind=made%3   # 1/3 organic, 1/3 clean, 1/3 with one common irritant
        organic= kind==0
        brand=random.choice(sorted(organic_brands)) if organic else random.choice(brands); word=random.choice(words)
        name=word if t=='Sunscreen' else f"{word} {t}"
        if (brand.lower(),name.lower()) in keys: continue
        keys.add((brand.lower(),name.lower()))
        ing=list(org if organic else base)
        if kind==2: ing.append(random.choice(irritants))
        price=round(random.uniform(lo,hi)*(1.1 if organic else 1))
        out.append(dict(brand=brand,name=name,type=t,variant=random.choice(variants),category=cat,organic=organic,price=price,ingredients=ing))
        made+=1
def js(p):
    ing=', '.join(json.dumps(i) for i in p['ingredients'])
    return f"  {{ brand: {json.dumps(p['brand'])}, name: {json.dumps(p['name'])}, type: {json.dumps(p['type'])}, variant: {json.dumps(p['variant'])}, category: '{p['category']}', organic: {str(p['organic']).lower()}, price: {p['price']},\n    ingredients: [{ing}] }},"
body="// 210 more catalog products (fictional brands, realistic INCI ingredients, prices in SAR).\n// Together with products.js the dataset has 250 products; every product has one of the fixed types.\nmodule.exports = [\n"+"\n".join(js(p) for p in out)+"\n];\n"
open(SEED_DIR+'/products-more.js','w').write(body)
print(len(out))
