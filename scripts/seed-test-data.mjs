import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding test data (isTestData = true)...");

  // 1. Test Users
  const passwordHash = await bcrypt.hash("TestDemo123!", 10);

  const supplierUser = await prisma.user.upsert({
    where: { email: "test.supplier@a2zmarket.test" },
    update: { isTestData: true },
    create: {
      name: "Demo Supplier Account",
      email: "test.supplier@a2zmarket.test",
      passwordHash,
      role: "USER",
      isTestData: true,
    },
  });

  const buyerUser = await prisma.user.upsert({
    where: { email: "test.buyer@a2zmarket.test" },
    update: { isTestData: true },
    create: {
      name: "Demo Buyer Account",
      email: "test.buyer@a2zmarket.test",
      passwordHash,
      role: "USER",
      isTestData: true,
    },
  });

  // 2. Currencies
  const currencySeed = [
    { code: "USD", name: "US Dollar", symbol: "$" },
    { code: "EUR", name: "Euro", symbol: "€" },
    { code: "INR", name: "Indian Rupee", symbol: "₹" },
    { code: "GBP", name: "British Pound", symbol: "£" },
    { code: "AED", name: "UAE Dirham", symbol: "د.إ" },
    { code: "JPY", name: "Japanese Yen", symbol: "¥" },
  ];

  const currencies = {};
  for (const c of currencySeed) {
    currencies[c.code] = await prisma.currency.upsert({
      where: { code: c.code },
      update: { isTestData: true, isActive: true },
      create: { ...c, isActive: true, isTestData: true },
    });
  }

  // 3. Categories
  const categorySeed = [
    {
      name: "Textiles & Apparel",
      slug: "textiles-apparel",
      description: "Yarns, raw cotton, woven fabrics, garments, and home textiles.",
    },
    {
      name: "Packaging & Paper",
      slug: "packaging-paper",
      description: "Corrugated boxes, kraft paper rolls, food-grade wraps, and cartons.",
    },
    {
      name: "Metals & Alloys",
      slug: "metals-alloys",
      description: "Steel coils, aluminum ingots, copper rods, and industrial fasteners.",
    },
    {
      name: "Electronics & Components",
      slug: "electronics-components",
      description: "PCBs, LED modules, batteries, cables, and consumer hardware.",
    },
    {
      name: "Food & Agriculture",
      slug: "food-agriculture",
      description: "Grains, spices, organic oils, coffee beans, and packaged foods.",
    },
    {
      name: "Chemicals & Plastics",
      slug: "chemicals-plastics",
      description: "Polymer resins, industrial coatings, adhesives, and recycled pellets.",
    },
  ];

  const categories = {};
  for (const cat of categorySeed) {
    categories[cat.slug] = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { isTestData: true },
      create: { ...cat, isTestData: true },
    });
  }

  // 4. Businesses (8 Global Companies)
  const businessSeed = [
    {
      ownerId: supplierUser.id,
      slug: "test-indus-cotton-mills",
      name: "Indus Cotton & Yarn Mills",
      tagline: "Bulk organic cotton yarn and raw greige fabric exporter",
      description:
        "Vertically integrated spinning and weaving mill supplying ring-spun cotton yarns, recycled yarns, and raw denim fabrics to garment factories worldwide.",
      businessTypes: ["Manufacturer", "Raw Material Supplier", "Exporter"],
      yearEstablished: 2004,
      companySize: "200–500 employees",
      contactPerson: "Arjun Mehta",
      contactRole: "Export Manager",
      phone: "+91-161-5550142",
      email: "exports@induscotton.test",
      website: "https://induscotton.test",
      whatsapp: "+919876500142",
      addressLine: "Plot 48, Industrial Area Phase II",
      city: "Ludhiana",
      stateRegion: "Punjab",
      postalCode: "141003",
      country: "India",
      timezone: "IST (UTC+5:30)",
      businessHours: "Mon–Sat 09:00–18:30",
      taxId: "03AABCI1234F1Z5",
      certifications: "GOTS, ISO 9001, OEKO-TEX Standard 100",
      paymentTerms: "LC, Wire/TT (30% advance)",
      shippingTerms: "FOB Mundra / CIF Worldwide",
      isVerified: true,
      isFeatured: true,
    },
    {
      ownerId: supplierUser.id,
      slug: "test-rhein-packaging-gmbh",
      name: "RheinKraft Packaging GmbH",
      tagline: "Sustainable kraft paper rolls and custom corrugated boxes",
      description:
        "European paperboard converter and distributor delivering FSC-certified kraft liner rolls, shipping cartons, and e-commerce packaging solutions.",
      businessTypes: ["Manufacturer", "Wholesaler", "Distributor"],
      yearEstablished: 2011,
      companySize: "50–200 employees",
      contactPerson: "Lukas Weber",
      contactRole: "Head of B2B Sales",
      phone: "+49-221-5550188",
      email: "sales@rheinkraft.test",
      website: "https://rheinkraft.test",
      addressLine: "Industriestrasse 22",
      city: "Cologne",
      stateRegion: "North Rhine-Westphalia",
      postalCode: "50735",
      country: "Germany",
      timezone: "CET (UTC+1)",
      businessHours: "Mon–Fri 08:30–17:30",
      taxId: "DE294810293",
      certifications: "FSC, ISO 14001",
      paymentTerms: "Net 30, SEPA Transfer",
      shippingTerms: "EXW, DDP Europe, FOB Hamburg",
      isVerified: true,
      isFeatured: true,
    },
    {
      ownerId: supplierUser.id,
      slug: "test-atlas-metals-trading",
      name: "Atlas Metals & Alloys LLC",
      tagline: "Primary aluminum ingots, copper cathodes, and steel coils",
      description:
        "Global industrial metals stockist and supplier based in Jebel Ali serving fabricators, automotive plants, and construction contractors across MENA, Asia, and Europe.",
      businessTypes: ["Raw Material Supplier", "Wholesaler", "Exporter"],
      yearEstablished: 2015,
      companySize: "50–100 employees",
      contactPerson: "Tariq Al Mansoor",
      contactRole: "Commercial Director",
      phone: "+971-4-5550199",
      email: "trade@atlasmetals.test",
      website: "https://atlasmetals.test",
      whatsapp: "+971505550199",
      addressLine: "Warehouse J-14, Jebel Ali Free Zone",
      city: "Dubai",
      stateRegion: "Dubai",
      postalCode: "00000",
      country: "United Arab Emirates",
      timezone: "GST (UTC+4)",
      businessHours: "Mon–Fri 08:00–17:00",
      taxId: "TRN1004829100003",
      certifications: "ISO 9001, Mill Test Certificates Provided",
      paymentTerms: "Irrevocable LC, TT",
      shippingTerms: "FOB Jebel Ali, CIF Global Ports",
      isVerified: true,
      isFeatured: true,
    },
    {
      ownerId: supplierUser.id,
      slug: "test-kyoto-micro-components",
      name: "Kyoto Micro Components Co.",
      tagline: "Precision LED drivers, PCB assemblies, and sensors",
      description:
        "High-reliability electronic component supplier offering industrial power modules, surface-mount LED arrays, and custom OEM PCB assembly.",
      businessTypes: ["Manufacturer", "Exporter"],
      yearEstablished: 1998,
      companySize: "100–250 employees",
      contactPerson: "Kenji Sato",
      contactRole: "Global Accounts Lead",
      phone: "+81-75-5550120",
      email: "global@kyotomicro.test",
      website: "https://kyotomicro.test",
      addressLine: "14-2 Minami-ku Technology Park",
      city: "Kyoto",
      stateRegion: "Kyoto",
      postalCode: "601-8441",
      country: "Japan",
      timezone: "JST (UTC+9)",
      businessHours: "Mon–Fri 09:00–18:00",
      taxId: "JP918000102938",
      certifications: "ISO 9001, RoHS, CE, UL",
      paymentTerms: "TT, Net 45 (approved accounts)",
      shippingTerms: "EXW, FOB Osaka, DHL Air Freight",
      isVerified: true,
      isFeatured: false,
    },
    {
      ownerId: buyerUser.id,
      slug: "test-midwest-retail-group",
      name: "Midwest Home & Retail Group",
      tagline: "Regional retail chain sourcing apparel, textiles, and packaging",
      description:
        "Wholesale buyer and retail distributor operating 34 stores across North America. Actively sourcing private-label cotton garments, eco packaging, and home goods.",
      businessTypes: ["Corporate Buyer", "Retailer", "Importer"],
      yearEstablished: 2009,
      companySize: "500+ employees",
      contactPerson: "Rachel Brooks",
      contactRole: "Procurement Lead",
      phone: "+1-312-5550175",
      email: "sourcing@midwestretail.test",
      website: "https://midwestretail.test",
      addressLine: "720 W Randolph St, Suite 400",
      city: "Chicago",
      stateRegion: "Illinois",
      postalCode: "60661",
      country: "United States",
      timezone: "CST (UTC-6)",
      businessHours: "Mon–Fri 08:30–17:00",
      taxId: "EIN-36-4829104",
      paymentTerms: "Net 30, LC at Sight",
      shippingTerms: "FOB Origin, DDP Chicago",
      isVerified: true,
      isFeatured: true,
    },
    {
      ownerId: buyerUser.id,
      slug: "test-thames-food-distributors",
      name: "Thames Valley Food Distributors",
      tagline: "UK foodservice importer seeking grains, spices, and cartons",
      description:
        "Established food wholesaler distributing bulk dry ingredients, organic spices, and recyclable takeout packaging to restaurants and grocery chains across the UK.",
      businessTypes: ["Wholesaler", "Distributor", "Corporate Buyer"],
      yearEstablished: 2006,
      companySize: "50–100 employees",
      contactPerson: "Oliver Bennett",
      contactRole: "Buying Manager",
      phone: "+44-20-79460921",
      email: "buying@thamesfoods.test",
      website: "https://thamesfoods.test",
      addressLine: "Unit 9, Park Royal Trading Estate",
      city: "London",
      stateRegion: "Greater London",
      postalCode: "NW10 7SU",
      country: "United Kingdom",
      timezone: "GMT (UTC+0)",
      businessHours: "Mon–Fri 07:30–16:30",
      taxId: "GB849201948",
      certifications: "BRCGS Food Safety",
      paymentTerms: "Net 30, Bank Transfer",
      shippingTerms: "CIF Felixstowe, DDP London",
      isVerified: false,
      isFeatured: false,
    },
    {
      ownerId: supplierUser.id,
      slug: "test-mekong-agro-exports",
      name: "Mekong Spice & Coffee Exports",
      tagline: "Single-origin Robusta coffee beans and whole spices",
      description:
        "Direct farm cooperative exporter supplying sun-dried coffee beans, black pepper, and cassia cinnamon to roasters and food packers globally.",
      businessTypes: ["Raw Material Supplier", "Exporter"],
      yearEstablished: 2013,
      companySize: "100–200 employees",
      contactPerson: "Minh Nguyen",
      contactRole: "Export Sales",
      phone: "+84-28-5550164",
      email: "sales@mekongagro.test",
      website: "https://mekongagro.test",
      addressLine: "112 Nguyen Van Linh Blvd",
      city: "Ho Chi Minh City",
      stateRegion: "Ho Chi Minh",
      postalCode: "700000",
      country: "Vietnam",
      timezone: "ICT (UTC+7)",
      businessHours: "Mon–Sat 08:00–17:30",
      certifications: "Rainforest Alliance, HACCP",
      paymentTerms: "CAD, LC, TT",
      shippingTerms: "FOB Cat Lai Port",
      isVerified: true,
      isFeatured: false,
    },
    {
      ownerId: supplierUser.id,
      slug: "test-paulista-polymers",
      name: "Paulista Eco Polymers S.A.",
      tagline: "Recycled HDPE/PET pellets and industrial resin supplier",
      description:
        "Plastic compounding facility producing virgin-grade and post-consumer recycled HDPE, PP, and PET resin granules for blow-molding and packaging plants.",
      businessTypes: ["Manufacturer", "Raw Material Supplier"],
      yearEstablished: 2016,
      companySize: "50–100 employees",
      contactPerson: "Camila Silva",
      contactRole: "Sales Director",
      phone: "+55-11-5550133",
      email: "contato@paulistapolymers.test",
      website: "https://paulistapolymers.test",
      addressLine: "Av. Industrial 905",
      city: "São Paulo",
      stateRegion: "SP",
      postalCode: "09080-510",
      country: "Brazil",
      timezone: "BRT (UTC-3)",
      businessHours: "Mon–Fri 08:00–18:00",
      certifications: "ISO 9001, GRS Recycled",
      paymentTerms: "TT, LC",
      shippingTerms: "FOB Santos, EXW",
      isVerified: false,
      isFeatured: false,
    },
  ];

  const businesses = {};
  for (const b of businessSeed) {
    businesses[b.slug] = await prisma.business.upsert({
      where: { slug: b.slug },
      update: {
        isTestData: true,
        businessTypes: JSON.stringify(b.businessTypes),
      },
      create: {
        ...b,
        businessTypes: JSON.stringify(b.businessTypes),
        status: "ACTIVE",
        isTestData: true,
      },
    });
  }

  // 5. Listings (14 across all 3 types)
  const listingSeed = [
    {
      slug: "test-raw-organic-cotton-yarn-30s",
      businessSlug: "test-indus-cotton-mills",
      categorySlug: "textiles-apparel",
      currencyCode: "USD",
      type: "RAW_MATERIAL_SUPPLY",
      title: "Combed Organic Cotton Yarn (30s Ne)",
      description:
        "Soft ring-spun organic combed cotton yarn suitable for knitting T-shirts, hoodies, and premium loungewear. Cone-wound and moisture-controlled.",
      specifications: "Count: 30s Ne | Blend: 100% Organic Cotton | Twist: Hosiery | Cone Weight: 1.89 kg",
      tags: "cotton, yarn, organic, textile, knitting",
      unit: "kg",
      minPrice: 3.1,
      maxPrice: 3.65,
      moq: 1000,
      leadTime: "15–20 days",
      shippingScope: "Worldwide (FOB / CIF)",
    },
    {
      slug: "test-prod-heavyweight-denim-fabric",
      businessSlug: "test-indus-cotton-mills",
      categorySlug: "textiles-apparel",
      currencyCode: "INR",
      type: "PRODUCT_FOR_SALE",
      title: "12 oz Indigo Raw Denim Fabric Rolls",
      description:
        "Durable twill-weave 12 oz indigo denim fabric ready for jeans, jackets, and workwear brands.",
      specifications: "Width: 58 inches | GSM: 405 | Shrinkage: Sanforized <2%",
      tags: "denim, fabric, cotton, apparel",
      unit: "meter",
      minPrice: 185,
      maxPrice: 230,
      moq: 500,
      leadTime: "10–14 days",
      shippingScope: "Domestic & Export",
    },
    {
      slug: "test-raw-kraft-liner-paper-rolls",
      businessSlug: "test-rhein-packaging-gmbh",
      categorySlug: "packaging-paper",
      currencyCode: "EUR",
      type: "RAW_MATERIAL_SUPPLY",
      title: "FSC Virgin Kraft Liner Paper Rolls (170 GSM)",
      description:
        "High-burst-strength kraft linerboard rolls ideal for corrugated shipping box manufacturers and industrial wrapping.",
      specifications: "GSM: 170 | Reel Width: 1200–2400 mm | Moisture: 7–8%",
      tags: "kraft, paper, packaging, cardboard, rolls",
      unit: "ton",
      minPrice: 640,
      maxPrice: 710,
      moq: 5,
      leadTime: "7–12 days",
      shippingScope: "Europe & Sea Freight Global",
    },
    {
      slug: "test-prod-custom-corrugated-boxes",
      businessSlug: "test-rhein-packaging-gmbh",
      categorySlug: "packaging-paper",
      currencyCode: "EUR",
      type: "PRODUCT_FOR_SALE",
      title: "Double-Wall Custom Corrugated Export Cartons",
      description:
        "Crush-resistant 5-ply shipping cartons with optional flexo logo printing for e-commerce and palletized freight.",
      specifications: "Flute: BC | Edge Crush: 44 ECT | Custom die-cut sizes",
      tags: "boxes, cartons, packaging, shipping",
      unit: "piece",
      minPrice: 0.85,
      maxPrice: 1.9,
      moq: 2000,
      leadTime: "10 business days",
      shippingScope: "EU & UK",
    },
    {
      slug: "test-raw-aluminum-ingot-a7",
      businessSlug: "test-atlas-metals-trading",
      categorySlug: "metals-alloys",
      currencyCode: "USD",
      type: "RAW_MATERIAL_SUPPLY",
      title: "Primary Aluminum Ingots (A7 / 99.7% Purity)",
      description:
        "LME-grade primary aluminum remelt ingots with complete mill test certificates ready for foundry and extrusion plants.",
      specifications: "Purity: Min 99.7% Al | Ingot Weight: ~20–25 kg | Bundle: 1 MT",
      tags: "aluminum, ingot, metal, alloy, foundry",
      unit: "ton",
      minPrice: 2380,
      maxPrice: 2520,
      moq: 20,
      leadTime: "10–14 days",
      shippingScope: "Worldwide Sea Freight",
    },
    {
      slug: "test-raw-copper-cathode-grade-a",
      businessSlug: "test-atlas-metals-trading",
      categorySlug: "metals-alloys",
      currencyCode: "AED",
      type: "RAW_MATERIAL_SUPPLY",
      title: "Electrolytic Copper Cathodes (Grade A)",
      description:
        "99.99% high-purity copper cathodes suited for electrical cable drawing, wire rods, and transformer winding.",
      specifications: "Purity: 99.99% Cu | Plate Size: 914 x 914 x 12 mm",
      tags: "copper, cathode, metal, cable, electrical",
      unit: "ton",
      minPrice: 33200,
      maxPrice: 34500,
      moq: 10,
      leadTime: "7–10 days",
      shippingScope: "MENA, Asia & Europe",
    },
    {
      slug: "test-prod-led-driver-60w",
      businessSlug: "test-kyoto-micro-components",
      categorySlug: "electronics-components",
      currencyCode: "JPY",
      type: "PRODUCT_FOR_SALE",
      title: "Constant-Current 60W Waterproof LED Drivers",
      description:
        "Industrial IP67 LED power supply drivers engineered for street lighting, warehouse fixtures, and architectural signage.",
      specifications: "Input: 100–277V AC | Output: 1200mA | Warranty: 5 years",
      tags: "led, driver, electronics, power supply, lighting",
      unit: "piece",
      minPrice: 1850,
      maxPrice: 2400,
      moq: 200,
      leadTime: "14–21 days",
      shippingScope: "Worldwide Air & Sea",
    },
    {
      slug: "test-raw-bare-pcb-fr4",
      businessSlug: "test-kyoto-micro-components",
      categorySlug: "electronics-components",
      currencyCode: "USD",
      type: "RAW_MATERIAL_SUPPLY",
      title: "4-Layer FR-4 Bare PCB Substrates (ENIG Finish)",
      description:
        "Precision bare circuit boards manufactured in ISO-certified cleanrooms for IoT hardware and automation OEMs.",
      specifications: "Thickness: 1.6 mm | Copper: 1 oz | Surface: ENIG Gold",
      tags: "pcb, electronics, circuit, fr4, components",
      unit: "piece",
      minPrice: 1.4,
      maxPrice: 4.8,
      moq: 500,
      leadTime: "10 business days",
      shippingScope: "Worldwide Express",
    },
    {
      slug: "test-raw-robusta-coffee-beans",
      businessSlug: "test-mekong-agro-exports",
      categorySlug: "food-agriculture",
      currencyCode: "USD",
      type: "RAW_MATERIAL_SUPPLY",
      title: "Green Unroasted Robusta Coffee Beans (Grade 1)",
      description:
        "Washed and sun-dried Robusta green coffee beans sourced directly from highland cooperatives for commercial roasters.",
      specifications: "Screen: 18 | Moisture: Max 12.5% | Packing: 60 kg jute bags",
      tags: "coffee, beans, agro, food, green coffee",
      unit: "ton",
      minPrice: 3650,
      maxPrice: 3980,
      moq: 5,
      leadTime: "14 days",
      shippingScope: "Global Container Freight",
    },
    {
      slug: "test-raw-recycled-hdpe-pellets",
      businessSlug: "test-paulista-polymers",
      categorySlug: "chemicals-plastics",
      currencyCode: "USD",
      type: "RAW_MATERIAL_SUPPLY",
      title: "Post-Consumer Recycled HDPE Resin Pellets",
      description:
        "Cleaned, odor-reduced recycled HDPE blow-molding granules for bottles, jerry cans, crates, and industrial piping.",
      specifications: "MFI: 0.35 g/10 min | Density: 0.955 g/cm³ | Color: Natural / Grey",
      tags: "hdpe, plastic, pellets, resin, recycled, polymer",
      unit: "ton",
      minPrice: 920,
      maxPrice: 1080,
      moq: 15,
      leadTime: "12–18 days",
      shippingScope: "Americas, Europe & Asia",
    },
    {
      slug: "test-buy-organic-cotton-tshirts",
      businessSlug: "test-midwest-retail-group",
      categorySlug: "textiles-apparel",
      currencyCode: "USD",
      type: "BUY_REQUIREMENT",
      title: "Looking to Buy: 50,000 Organic Cotton T-Shirts (Private Label)",
      description:
        "National retail chain seeking reliable garment manufacturers for quarterly private-label organic cotton tee orders in assorted neutral colors.",
      specifications: "180 GSM combed cotton | S–XXL grading | Retail hangtags required",
      tags: "t-shirt, cotton, apparel, organic, wholesale, private label",
      unit: "piece",
      minPrice: 3.5,
      maxPrice: 5.2,
      moq: 5000,
      leadTime: "Within 45 days",
      shippingScope: "DDP Chicago or FOB Origin",
    },
    {
      slug: "test-buy-corrugated-shipping-boxes",
      businessSlug: "test-midwest-retail-group",
      categorySlug: "packaging-paper",
      currencyCode: "USD",
      type: "BUY_REQUIREMENT",
      title: "Seeking Supplier: Recyclable E-Commerce Mailer Boxes",
      description:
        "Need ongoing monthly deliveries of branded kraft corrugated mailer boxes for our online fulfillment centers.",
      specifications: "E-flute kraft | Soy-ink 2-color print | Flat-packed pallets",
      tags: "boxes, mailer, packaging, kraft, corrugated",
      unit: "piece",
      minPrice: 0.45,
      maxPrice: 0.95,
      moq: 10000,
      leadTime: "Monthly schedule",
      shippingScope: "Illinois, USA",
    },
    {
      slug: "test-buy-bulk-coffee-and-spices",
      businessSlug: "test-thames-food-distributors",
      categorySlug: "food-agriculture",
      currencyCode: "GBP",
      type: "BUY_REQUIREMENT",
      title: "Buying Bulk Whole Black Pepper & Green Coffee Beans",
      description:
        "UK foodservice distributor looking for long-term direct-origin spice and coffee suppliers with BRC/HACCP certification.",
      specifications: "Container loads preferred | Moisture test report per batch",
      tags: "coffee, pepper, spices, agro, wholesale, food",
      unit: "ton",
      minPrice: 2800,
      maxPrice: 4100,
      moq: 3,
      leadTime: "Quarterly deliveries",
      shippingScope: "CIF Felixstowe, UK",
    },
    {
      slug: "test-buy-recycled-plastic-pellets",
      businessSlug: "test-thames-food-distributors",
      categorySlug: "chemicals-plastics",
      currencyCode: "GBP",
      type: "BUY_REQUIREMENT",
      title: "Need Recycled HDPE / PET Pellets for Food-Safe Crates",
      description:
        "Sourcing certified recycled polymer granules for reusable UK supply-chain produce crates.",
      specifications: "GRS certified | Consistent MFI | Sample trial required",
      tags: "hdpe, pet, pellets, recycled, polymer",
      unit: "ton",
      minPrice: 750,
      maxPrice: 950,
      moq: 10,
      leadTime: "4–6 weeks",
      shippingScope: "UK Ports",
    },
  ];

  const listings = {};
  for (const item of listingSeed) {
    const biz = businesses[item.businessSlug];
    const cat = categories[item.categorySlug];
    const cur = currencies[item.currencyCode];
    const { businessSlug: _b, categorySlug: _c, currencyCode: _cur, ...rest } = item;

    listings[item.slug] = await prisma.listing.upsert({
      where: { slug: item.slug },
      update: { isTestData: true },
      create: {
        ...rest,
        businessId: biz.id,
        categoryId: cat.id,
        currencyId: cur.id,
        status: "ACTIVE",
        isTestData: true,
      },
    });
  }

  // 6. Reviews (unique per business + author)
  const reviewSeed = [
    {
      businessSlug: "test-indus-cotton-mills",
      authorId: buyerUser.id,
      rating: 5,
      title: "Consistent yarn quality",
      comment:
        "Ordered a 2-ton trial of 30s organic cotton yarn. Color and twist were spotless and shipment arrived ahead of schedule.",
    },
    {
      businessSlug: "test-rhein-packaging-gmbh",
      authorId: buyerUser.id,
      rating: 5,
      title: "Strong cartons and fast quoting",
      comment:
        "Very responsive sales desk. Our double-wall cartons passed drop testing easily.",
    },
    {
      businessSlug: "test-atlas-metals-trading",
      authorId: buyerUser.id,
      rating: 4,
      title: "Reliable documentation",
      comment:
        "Mill test certificates were accurate and Jebel Ali dispatch went smoothly.",
    },
    {
      businessSlug: "test-kyoto-micro-components",
      authorId: buyerUser.id,
      rating: 5,
      title: "Top-tier build reliability",
      comment:
        "Zero defects across 500 waterproof LED drivers in our outdoor pilot project.",
    },
    {
      businessSlug: "test-mekong-agro-exports",
      authorId: buyerUser.id,
      rating: 4,
      title: "Fresh harvest beans",
      comment:
        "Good moisture control and clean jute bag packing. Will reorder next quarter.",
    },
  ];

  for (const rev of reviewSeed) {
    const biz = businesses[rev.businessSlug];
    await prisma.review.upsert({
      where: {
        businessId_authorId: {
          businessId: biz.id,
          authorId: rev.authorId,
        },
      },
      update: { isTestData: true, rating: rev.rating, title: rev.title, comment: rev.comment },
      create: {
        businessId: biz.id,
        authorId: rev.authorId,
        rating: rev.rating,
        title: rev.title,
        comment: rev.comment,
        isTestData: true,
      },
    });
  }

  // 7. Inquiries (create if none exist yet for test data)
  const existingTestInquiries = await prisma.inquiry.count({
    where: { isTestData: true },
  });
  if (existingTestInquiries === 0) {
    await prisma.inquiry.create({
      data: {
        senderId: buyerUser.id,
        recipientBusinessId: businesses["test-indus-cotton-mills"].id,
        listingId: listings["test-raw-organic-cotton-yarn-30s"].id,
        subject: "Quote request for 2,000 kg Organic Cotton Yarn",
        message:
          "Hi Arjun, please share your best FOB Mundra price and sample availability for 2,000 kg of 30s combed organic cotton yarn.",
        quantity: 2000,
        targetUnit: "kg",
        contactEmail: "test.buyer@a2zmarket.test",
        contactPhone: "+1-312-5550175",
        status: "REPLIED",
        replyMessage:
          "Thank you for reaching out! For 2,000 kg we can quote $3.25/kg FOB Mundra with 15-day dispatch. Sample cones can ship via DHL tomorrow.",
        repliedAt: new Date(),
        isTestData: true,
      },
    });

    await prisma.inquiry.create({
      data: {
        senderId: buyerUser.id,
        recipientBusinessId: businesses["test-rhein-packaging-gmbh"].id,
        listingId: listings["test-raw-kraft-liner-paper-rolls"].id,
        subject: "Lead time for 10 tons Kraft Liner Rolls",
        message:
          "Could you confirm delivery timeline and palletized shipping cost to London for 10 tons of 170 GSM kraft liner rolls?",
        quantity: 10,
        targetUnit: "ton",
        contactEmail: "test.buyer@a2zmarket.test",
        status: "NEW",
        isTestData: true,
      },
    });
  }

  console.log("Test data seeded successfully!");
  console.log("--------------------------------------------");
  console.log("Flag control in .env:");
  console.log('  TEST_DATA_FLAG="0" -> Show test data');
  console.log('  TEST_DATA_FLAG="1" -> Hide test data');
  console.log("Demo login accounts (password: TestDemo123!):");
  console.log("  Supplier: test.supplier@a2zmarket.test");
  console.log("  Buyer:    test.buyer@a2zmarket.test");
  console.log("--------------------------------------------");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
