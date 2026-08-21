const sqlite3 = require('sqlite3').verbose();
const path    = require('path');
const bcrypt  = require('bcryptjs');

const dbPath = path.resolve(__dirname, 'database.db');
const db = new sqlite3.Database(dbPath);

// ── Imágenes locales generadas por IA ────────────────────────────────────────
const I = {
  snapback: '/cap_snapback.jpg',
  fitted:   '/cap_fitted.jpg',
  cream:    '/cap_cream.jpg',
  olive:    '/cap_olive.jpg',
  teeBlack: '/tee_oversized.jpg',
  teeWhite: '/tee_white.jpg',
  hoodie:   '/hoodie_grey.jpg',
  dustbag:  '/dustbag.jpg',
};

// ── 30 PRODUCTOS ──────────────────────────────────────────────────────────────
const products = [
  // ── GORRAS (12) ──────────────────────────────────────────────────────────
  {
    id:'p1', name:'Night Shift Snapback', brandId:'BARBASHATS', categoryId:'gorra',
    description:'Snapback premium edición limitada SS25. Canvas 100% algodón, cierre metálico plateado. Incluye cubrepolvos artesanal.',
    collection:'SS25', fabric:'100% Algodón Canvas', dustCover:1, cost:800, imageUrl: I.snapback
  },
  {
    id:'p2', name:'Signature Olive 6-Panel', brandId:'DANDY', categoryId:'gorra',
    description:'Gorra 6 paneles non-structured en olivo. Hebilla dorada, low-profile. Incluye cubrepolvos de tela confeccionado a mano.',
    collection:'Core', fabric:'Twill algodón 280g', dustCover:1, cost:750, imageUrl: I.olive
  },
  {
    id:'p3', name:'Heritage Fitted Wool', brandId:'31', categoryId:'gorra',
    description:'Fitted lana merino tejida a mano. Bordado tonal, bajo perfil. Cubrepolvos incluido.',
    collection:'Heritage SS25', fabric:'Lana merino 80% / Poly 20%', dustCover:1, cost:950, imageUrl: I.fitted
  },
  {
    id:'p4', name:'New York 59FIFTY', brandId:'NEW ERA', categoryId:'gorra',
    description:'Fitted oficial MLB. El icónico clásico de Nueva York en navy. Cubrepolvos incluido.',
    collection:'Authentic', fabric:'Lana 100%', dustCover:1, cost:650, imageUrl: I.fitted
  },
  {
    id:'p5', name:'Minimal Cream Structured', brandId:'BOSS', categoryId:'gorra',
    description:'Gorra estructurada en crema con logo bordado tonal. Presentación de lujo. Cubrepolvos incluido.',
    collection:'SS25', fabric:'100% Algodón combed', dustCover:1, cost:900, imageUrl: I.cream
  },
  {
    id:'p6', name:'Dandy Archive Snapback', brandId:'DANDY', categoryId:'gorra',
    description:'Snapback de archivo con gráfico de temporada. Panel posterior ajustable en PVC transparente.',
    collection:'Archive FW24', fabric:'Lona 70% Poly / 30% Algodón', dustCover:0, cost:700, imageUrl: I.snapback
  },
  {
    id:'p7', name:'31 Tonal Fitted', brandId:'31', categoryId:'gorra',
    description:'Fitted negro tonal de bajo perfil. Modelo exclusivo de temporada FW24.',
    collection:'FW24', fabric:'Algodón combed 100%', dustCover:0, cost:850, imageUrl: I.snapback
  },
  {
    id:'p8', name:'UG Blackout Snapback', brandId:'URBAN GLORY', categoryId:'gorra',
    description:'Snapback total black con cierre metálico. Diseño minimalista de la casa Urban Glory. Incluye cubrepolvos.',
    collection:'Blackout SS25', fabric:'100% Algodón Canvas 300g', dustCover:1, cost:920, imageUrl: I.snapback
  },
  {
    id:'p9', name:'Barbas Camp Cap', brandId:'BARBASHATS', categoryId:'gorra',
    description:'Camp cap sin estructura en crema natural. Hebilla metálica dorada. Diseño unisex de temporada.',
    collection:'Camp SS25', fabric:'100% Cotton Twill', dustCover:0, cost:680, imageUrl: I.cream
  },
  {
    id:'p10', name:'Olive Dad Hat', brandId:'DANDY', categoryId:'gorra',
    description:'Dad hat con cierre de metal cepillado. Fit relajado y lavado enzimático para look vintage premium.',
    collection:'Core', fabric:'Twill algodón 260g', dustCover:0, cost:620, imageUrl: I.olive
  },
  {
    id:'p11', name:'Navy Low Profile Fitted', brandId:'NEW ERA', categoryId:'gorra',
    description:'Low-profile fitted en navy. Colección capsule limitada a 100 unidades. Sin bordado, ultra limpio.',
    collection:'Capsule FW24', fabric:'Lana merino 100%', dustCover:1, cost:880, imageUrl: I.fitted
  },
  {
    id:'p12', name:'Washed Black Snapback', brandId:'31', categoryId:'gorra',
    description:'Snapback con lavado especial para efecto vintage. Panel posterior metálico. Edición limitada FW24.',
    collection:'Washed FW24', fabric:'Denim 100% Algodón lavado', dustCover:0, cost:780, imageUrl: I.snapback
  },
  // ── PLAYERAS (10) ─────────────────────────────────────────────────────────
  {
    id:'p13', name:'Urban Disruption Tee', brandId:'OFF-WHITE', categoryId:'playera',
    description:'Playera heavyweight 240g con gráfico urbano en espalda. Corte boxy oversized. Colección FW24.',
    collection:'FW24', fabric:'100% Algodón pesado 240g', dustCover:0, cost:2500, imageUrl: I.teeBlack
  },
  {
    id:'p14', name:'Tonic Crew Essential', brandId:'ALLSAINTS', categoryId:'playera',
    description:'El básico perfecto de AllSaints. Suave al tacto, corte ajustado y durable. Core collection.',
    collection:'Core', fabric:'100% Algodón ringspun', dustCover:0, cost:900, imageUrl: I.teeWhite
  },
  {
    id:'p15', name:'Fear Essential Tee', brandId:'ESSENTIALS', categoryId:'playera',
    description:'La pieza fundamental de Fear of God Essentials. Algodón supima premium de jersey pesado.',
    collection:'Core', fabric:'Algodón Supima 200g', dustCover:0, cost:1400, imageUrl: I.teeBlack
  },
  {
    id:'p16', name:'UG Archive Graphic Tee', brandId:'URBAN GLORY', categoryId:'playera',
    description:'Playera de archivo con gráfico exclusivo de Urban Glory. Producción limitada de 50 piezas.',
    collection:'Archive SS25', fabric:'100% Algodón ringspun 220g', dustCover:0, cost:1800, imageUrl: I.teeWhite
  },
  {
    id:'p17', name:'Arrow Oversized White', brandId:'OFF-WHITE', categoryId:'playera',
    description:'La icónica playera Arrow de Off-White en blanco. Edición especial con bordado en contraste.',
    collection:'SS25', fabric:'100% Algodón pesado 240g', dustCover:0, cost:2800, imageUrl: I.teeWhite
  },
  {
    id:'p18', name:'AllSaints Raven Tee', brandId:'ALLSAINTS', categoryId:'playera',
    description:'Playera corte relaxed fit con gráfico Raven en pecho. Canvas oscuro premium.',
    collection:'FW24', fabric:'100% Algodón', dustCover:0, cost:1100, imageUrl: I.teeBlack
  },
  {
    id:'p19', name:'Mono Block Tee', brandId:'URBAN GLORY', categoryId:'playera',
    description:'Playera en negro total sin gráfico. Heavyweight 280g, cuello nervado reforzado. Corte boxy.',
    collection:'Mono SS25', fabric:'100% Algodón 280g', dustCover:0, cost:1600, imageUrl: I.teeBlack
  },
  {
    id:'p20', name:'Essentials Relaxed Tee', brandId:'ESSENTIALS', categoryId:'playera',
    description:'Playera de corte relajado de Fear of God Essentials. Tela algodón supima suavizado.',
    collection:'Core', fabric:'Algodón Supima 190g', dustCover:0, cost:1300, imageUrl: I.teeWhite
  },
  {
    id:'p21', name:'Off Archive Script Tee', brandId:'OFF-WHITE', categoryId:'playera',
    description:'Playera con script diagonal en espalda completa. Algodón pesado, edición limitada SS25.',
    collection:'SS25', fabric:'100% Algodón 250g', dustCover:0, cost:3200, imageUrl: I.teeBlack
  },
  {
    id:'p22', name:'AllSaints Underground Tee', brandId:'ALLSAINTS', categoryId:'playera',
    description:'Underground graphic de AllSaints. Tinta discharge, no levanta. Corte slim con drop shoulder.',
    collection:'FW24', fabric:'100% Algodón suave 180g', dustCover:0, cost:980, imageUrl: I.teeWhite
  },
  // ── SUDADERAS (5) ─────────────────────────────────────────────────────────
  {
    id:'p23', name:'Avenue Supply Hoodie', brandId:'URBAN GLORY', categoryId:'sudadera',
    description:'Hoodie heavyweight 380g fleece. Logo Avenue Supply Co. bordado en pecho. Fit oversized.',
    collection:'SS25', fabric:'80% Algodón / 20% Polyester fleece 380g', dustCover:0, cost:2200, imageUrl: I.hoodie
  },
  {
    id:'p24', name:'Essentials FG Hoodie', brandId:'ESSENTIALS', categoryId:'sudadera',
    description:'La hoodie definitiva de Fear of God Essentials. Fleece heavyweight, drawcord con tips metálicos.',
    collection:'Core', fabric:'Fleece Supima 420g', dustCover:0, cost:3500, imageUrl: I.hoodie
  },
  {
    id:'p25', name:'AllSaints Raven Hoodie', brandId:'ALLSAINTS', categoryId:'sudadera',
    description:'Hoodie con gráfico Raven en espalda. Lavado enzimático especial, fit relajado.',
    collection:'FW24', fabric:'80% Cotton / 20% Poly 350g', dustCover:0, cost:2800, imageUrl: I.hoodie
  },
  {
    id:'p26', name:'UG Mono Crewneck', brandId:'URBAN GLORY', categoryId:'sudadera',
    description:'Crewneck de Urban Glory. Corte boxy, fleece 340g interior suavizado, sin gráfico.',
    collection:'Mono SS25', fabric:'100% Algodón fleece 340g', dustCover:0, cost:2400, imageUrl: I.hoodie
  },
  {
    id:'p27', name:'Off Arch Zip Hoodie', brandId:'OFF-WHITE', categoryId:'sudadera',
    description:'Zip hoodie de Off-White con cinta industrial en interior. Edición especial FW24.',
    collection:'FW24', fabric:'100% Algodón pesado 400g', dustCover:0, cost:4800, imageUrl: I.hoodie
  },
  // ── ACCESORIOS (3) ────────────────────────────────────────────────────────
  {
    id:'p28', name:'Cubrepolvos Urban Glory', brandId:'URBAN GLORY', categoryId:'accesorio',
    description:'Funda de tela de lujo para protección y presentación premium de gorras. Confección manual, bordado sutil.',
    collection:'Heritage', fabric:'Algodón canvas 300g', dustCover:0, cost:350, imageUrl: I.dustbag
  },
  {
    id:'p29', name:'Cubrepolvos Doble XL', brandId:'URBAN GLORY', categoryId:'accesorio',
    description:'Versión XL del cubrepolvos para gorras fitted y snapback de ala ancha. Doble capa de canvas.',
    collection:'Heritage', fabric:'Algodón canvas 360g doble capa', dustCover:0, cost:480, imageUrl: I.dustbag
  },
  {
    id:'p30', name:'Bolsa de Compra UG Canvas', brandId:'URBAN GLORY', categoryId:'accesorio',
    description:'Tote bag de canvas 420g con asas de cuero. Monograma UG bordado. Capacidad 15L.',
    collection:'SS25', fabric:'Algodón canvas 420g + cuero sintético', dustCover:0, cost:850, imageUrl: I.dustbag
  },
];

const variants = [
  // Gorras (UNI o tallas fitted)
  {id:'v1',  productId:'p1',  sku:'BAR-SNP-UNI-BLK', size:'UNI',   color:'Negro',  colorHex:'#111',    price:1800},
  {id:'v2',  productId:'p2',  sku:'DAN-OLV-UNI-OLV', size:'UNI',   color:'Olivo',  colorHex:'#556B2F', price:1500},
  {id:'v3',  productId:'p3',  sku:'31-FIT-714-BLK',  size:'7 1/4', color:'Negro',  colorHex:'#111',    price:1950},
  {id:'v4',  productId:'p4',  sku:'NEW-714-NAV',      size:'7 1/4', color:'Navy',   colorHex:'#1B3A6B', price:1350},
  {id:'v5',  productId:'p5',  sku:'BOS-STR-UNI-CRM', size:'UNI',   color:'Crema',  colorHex:'#F5F0E8', price:1800},
  {id:'v6',  productId:'p6',  sku:'DAN-ARC-UNI-BLK', size:'UNI',   color:'Negro',  colorHex:'#111',    price:1400},
  {id:'v7',  productId:'p7',  sku:'31-TON-714-BLK',  size:'7 1/4', color:'Negro',  colorHex:'#111',    price:1700},
  {id:'v8',  productId:'p8',  sku:'UG-BLK-UNI-BLK',  size:'UNI',   color:'Negro',  colorHex:'#000',    price:1850},
  {id:'v9',  productId:'p9',  sku:'BAR-CMP-UNI-CRM', size:'UNI',   color:'Crema',  colorHex:'#F5F0E8', price:1360},
  {id:'v10', productId:'p10', sku:'DAN-DAD-UNI-OLV', size:'UNI',   color:'Olivo',  colorHex:'#556B2F', price:1240},
  {id:'v11', productId:'p11', sku:'NEW-LOW-714-NAV',  size:'7 1/4', color:'Navy',   colorHex:'#1B3A6B', price:1760},
  {id:'v12', productId:'p12', sku:'31-WSH-UNI-BLK',  size:'UNI',   color:'Negro',  colorHex:'#222',    price:1560},
  // Playeras (S, M, L)
  {id:'v13', productId:'p13', sku:'OFF-DIS-M-BLK',   size:'M',     color:'Negro',  colorHex:'#111',    price:5500},
  {id:'v14', productId:'p14', sku:'ALL-TON-L-WHT',   size:'L',     color:'Blanco', colorHex:'#FFF',    price:1900},
  {id:'v15', productId:'p15', sku:'ESS-TEE-M-BLK',   size:'M',     color:'Negro',  colorHex:'#111',    price:2800},
  {id:'v16', productId:'p16', sku:'UG-ARC-M-WHT',    size:'M',     color:'Blanco', colorHex:'#FFF',    price:3500},
  {id:'v17', productId:'p17', sku:'OFF-ARW-M-WHT',   size:'M',     color:'Blanco', colorHex:'#FFF',    price:5800},
  {id:'v18', productId:'p18', sku:'ALL-RAV-L-BLK',   size:'L',     color:'Negro',  colorHex:'#111',    price:2200},
  {id:'v19', productId:'p19', sku:'UG-MON-M-BLK',    size:'M',     color:'Negro',  colorHex:'#000',    price:3200},
  {id:'v20', productId:'p20', sku:'ESS-RLX-L-WHT',   size:'L',     color:'Blanco', colorHex:'#FFF',    price:2600},
  {id:'v21', productId:'p21', sku:'OFF-SCR-M-BLK',   size:'M',     color:'Negro',  colorHex:'#111',    price:6400},
  {id:'v22', productId:'p22', sku:'ALL-UND-L-WHT',   size:'L',     color:'Blanco', colorHex:'#FFF',    price:1960},
  // Sudaderas
  {id:'v23', productId:'p23', sku:'UG-HOD-L-GRY',    size:'L',     color:'Gris',   colorHex:'#555',    price:4400},
  {id:'v24', productId:'p24', sku:'ESS-FG-XL-GRY',   size:'XL',    color:'Gris',   colorHex:'#666',    price:7000},
  {id:'v25', productId:'p25', sku:'ALL-RAV-L-BLK',   size:'L',     color:'Negro',  colorHex:'#111',    price:5600},
  {id:'v26', productId:'p26', sku:'UG-CRW-L-BLK',    size:'L',     color:'Negro',  colorHex:'#000',    price:4800},
  {id:'v27', productId:'p27', sku:'OFF-ZIP-M-BLK',   size:'M',     color:'Negro',  colorHex:'#111',    price:9600},
  // Accesorios
  {id:'v28', productId:'p28', sku:'UG-DST-UNI-CRM',  size:'UNI',   color:'Crema',  colorHex:'#F5F0E8', price:750},
  {id:'v29', productId:'p29', sku:'UG-DSTXL-UNI-CRM',size:'UNI',   color:'Crema',  colorHex:'#F5F0E8', price:960},
  {id:'v30', productId:'p30', sku:'UG-TOT-UNI-CRM',  size:'UNI',   color:'Crema',  colorHex:'#D4C5A9', price:1700},
];

const customers = [
  { id:'c1', name:'Alejandro Torres',  email:'ale@example.com',         phone:'55-1234-5678', instagramHandle:'@aletor',  locationId:'CDMX', source:'Instagram', points:450,  joined:'2024-03-15'},
  { id:'c2', name:'Valentina Cruz',    email:'val@example.com',         phone:'55-9876-5432', instagramHandle:'@vcruz',   locationId:'GDL',  source:'Referido',  points:1200, joined:'2023-11-01'},
  { id:'c3', name:'Diego Martínez',    email:'diego@example.com',       phone:'55-5555-1111', instagramHandle:'@diegom',  locationId:'MTY',  source:'Instagram', points:200,  joined:'2025-01-20'},
  { id:'c4', name:'Sofía Hernández',   email:'cliente@urbanglory.com',  phone:'55-1111-9999', instagramHandle:'@sofiahz', locationId:'CDMX', source:'Web',        points:3200, joined:'2023-05-08'},
];

const orders = [
  { id:'ord1', customerId:'c1', productId:'p1',  status:'pendiente', total:1800, premium_packaging_ready:0, createdAt:'2025-07-10'},
  { id:'ord2', customerId:'c2', productId:'p13', status:'empaque',   total:5500, premium_packaging_ready:1, createdAt:'2025-07-11'},
  { id:'ord3', customerId:'c4', productId:'p4',  status:'enviado',   total:1350, premium_packaging_ready:1, createdAt:'2025-07-08'},
  { id:'ord4', customerId:'c3', productId:'p5',  status:'pendiente', total:1800, premium_packaging_ready:0, createdAt:'2025-07-12'},
  { id:'ord5', customerId:'c4', productId:'p14', status:'enviado',   total:1900, premium_packaging_ready:1, createdAt:'2025-07-05'},
  { id:'ord6', customerId:'c2', productId:'p28', status:'empaque',   total:750,  premium_packaging_ready:0, createdAt:'2025-07-13'},
  { id:'ord7', customerId:'c1', productId:'p17', status:'pendiente', total:5800, premium_packaging_ready:0, createdAt:'2025-07-14'},
  { id:'ord8', customerId:'c3', productId:'p23', status:'empaque',   total:4400, premium_packaging_ready:0, createdAt:'2025-07-15'},
];

// ── Sembrado ──────────────────────────────────────────────────────────────────
const seed = async () => {
  console.log('🌱  Sembrando Urban Glory — 30 productos...');

  const hashAdmin   = await bcrypt.hash('admin123',   10);
  const hashCliente = await bcrypt.hash('cliente123', 10);

  db.serialize(() => {
    db.run('PRAGMA foreign_keys = OFF');
    db.run('DELETE FROM inventory');
    db.run('DELETE FROM orders');
    db.run('DELETE FROM variants');
    db.run('DELETE FROM products');
    db.run('DELETE FROM customers');
    db.run('DELETE FROM users');
    db.run('PRAGMA foreign_keys = ON');

    // Usuarios
    const stmtU = db.prepare('INSERT INTO users (id,name,email,password_hash,role) VALUES (?,?,?,?,?)');
    stmtU.run('u_admin',   'Admin Urban Glory', 'admin@urbanglory.com',   hashAdmin,   'admin');
    stmtU.run('u_cliente', 'Sofía Hernández',   'cliente@urbanglory.com', hashCliente, 'customer');
    stmtU.finalize();

    // Productos (30)
    const stmtP = db.prepare('INSERT INTO products (id,name,brandId,categoryId,description,collection,fabric,dustCover,cost,imageUrl) VALUES (?,?,?,?,?,?,?,?,?,?)');
    products.forEach(p => stmtP.run(p.id, p.name, p.brandId, p.categoryId, p.description, p.collection, p.fabric, p.dustCover, p.cost, p.imageUrl));
    stmtP.finalize();

    // Variantes (30)
    const stmtV = db.prepare('INSERT INTO variants (id,productId,sku,size,color,colorHex,price) VALUES (?,?,?,?,?,?,?)');
    variants.forEach(v => stmtV.run(v.id, v.productId, v.sku, v.size, v.color, v.colorHex, v.price));
    stmtV.finalize();

    // Clientes
    const stmtC = db.prepare('INSERT INTO customers (id,name,email,phone,instagramHandle,locationId,source,points,joined) VALUES (?,?,?,?,?,?,?,?,?)');
    customers.forEach(c => stmtC.run(c.id, c.name, c.email, c.phone, c.instagramHandle, c.locationId, c.source, c.points, c.joined));
    stmtC.finalize();

    // Pedidos
    const stmtO = db.prepare('INSERT INTO orders (id,customerId,productId,status,total,premium_packaging_ready,createdAt) VALUES (?,?,?,?,?,?,?)');
    orders.forEach(o => stmtO.run(o.id, o.customerId, o.productId, o.status, o.total, o.premium_packaging_ready, o.createdAt));
    stmtO.finalize(() => {
      console.log('✅  30 productos · 30 variantes · 2 usuarios · 4 clientes · 8 pedidos sembrados.');
      db.close();
    });
  });
};

seed().catch(err => { console.error(err); process.exit(1); });
