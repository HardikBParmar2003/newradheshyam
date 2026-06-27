export const productSeedData = Array.from({ length: 25 }).map((_, i) => {
  const brands = ['Ray-Ban', 'Oakley', 'Vincent Chase', 'Prada', 'Gucci', 'Tom Ford', 'Persol', 'Carrera'];
  const shapes = ['Aviator', 'Wayfarer', 'Round', 'Square', 'Cat Eye', 'Rectangle'];
  const materials = ['Metal', 'Plastic', 'Acetate', 'Titanium'];
  const frameTypes = ['Full Rim', 'Half Rim', 'Rimless'];
  const genders = ['Men', 'Women', 'Unisex'];
  
  const brand = brands[i % brands.length];
  const shape = shapes[i % shapes.length];
  const material = materials[i % materials.length];
  const frame_type = frameTypes[i % frameTypes.length];
  const gender = genders[i % genders.length];
  
  const name = `${brand} ${shape} Classic ${i + 1}`;
  const sku = `SKU-${brand.substring(0,3).toUpperCase()}-${1000 + i}`;
  const price = 1500 + (i * 250);

  const colorOptions = ['Black', 'Gold', 'Silver', 'Tortoise', 'Blue', 'Rose Gold'];
  
  const productColors = [
    colorOptions[i % colorOptions.length],
    colorOptions[(i + 1) % colorOptions.length],
    colorOptions[(i + 2) % colorOptions.length],
  ];

  // A collection of real Unsplash high-quality eyewear images to serve as "angles" and "colors"
  const realImages = [
    "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1508296695146-257a814050b4?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1589642380614-4a8c2147b857?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1509695507497-903c140c43b0?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1556306535-0f09a536f0bl?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1559070009-32219762460b?auto=format&fit=crop&w=800&q=80"
  ];

  const image_gallery: any = {};
  
  productColors.forEach((color, cIdx) => {
    // Pick 3 pseudo-random real images to represent the 3 views for this color
    const img1 = realImages[(i + cIdx) % realImages.length];
    const img2 = realImages[(i + cIdx + 1) % realImages.length];
    const img3 = realImages[(i + cIdx + 2) % realImages.length];

    image_gallery[color] = [img1, img2, img3];
  });

  return {
    name,
    brand,
    sku,
    frame_type,
    material,
    shape,
    gender,
    price,
    stock_quantity: 50 + i * 5,
    image_url: image_gallery[productColors[0]][0], 
    image_gallery, 
    description: `Premium ${material} ${shape} glasses by ${brand}. Designed for ${gender} with a classic ${frame_type} finish.`,
    default_reminder_months: 12,
  };
});
