/* =========================================================
   URBAN GLORY — Mock Data Store
   Todos los datos simulados del sistema
   ========================================================= */

const DB = (() => {

  // === MARCAS ===
  const brands = [
    { id: 'boss',      name: 'Boss',       class: 'brand-boss',      color: '#D0D0D8' },
    { id: 'off-white', name: 'Off-White',  class: 'brand-off-white', color: '#E0E0E8' },
    { id: 'allsaints', name: 'AllSaints',  class: 'brand-allsaints', color: '#C084FC' },
    { id: 'barbashats',name: 'Barbashats', class: 'brand-barbashats',color: '#2DD4BF' },
    { id: 'dandy',     name: 'Dandy',      class: 'brand-dandy',     color: '#E8C97A' },
    { id: 'new-era',   name: 'New Era',    class: 'brand-new-era',   color: '#FCA5A5' },
    { id: '59fifty',   name: '59FIFTY',    class: 'brand-59fifty',   color: '#93C5FD' },
  ];

  // === CATEGORÍAS ===
  const categories = [
    { id: 'gorra',   name: 'Gorras',   abbr: 'GP', icon: 'hard-hat' },
    { id: 'playera', name: 'Playeras', abbr: 'PL', icon: 'shirt' },
  ];

  // === UBICACIONES ===
  const locations = [
    { id: 'carmen',   name: 'Carmen',   state: 'Campeche',   color: '#3B82F6' },
    { id: 'campeche', name: 'Campeche', state: 'Campeche',   color: '#22C55E' },
    { id: 'merida',   name: 'Mérida',   state: 'Yucatán',    color: '#A855F7' },
  ];

  // === PRODUCTOS con VARIANTES ===
  const products = [
    {
      id: 'p001',
      name: 'Boss Cap Structured',
      brandId: 'boss',
      categoryId: 'gorra',
      description: 'Gorra estructurada Boss con cierre de metal. Acabado premium con logotipo bordado.',
      dustCover: true,
      fabric: '100% Algodón twill',
      collection: 'Boss SS25',
      adjustable: false,
      variants: [
        { id: 'v001', sku: 'UG-BSS-GP-71/4-BLK-001', size: '7 1/4', color: 'Negro', colorHex: '#1a1a1a', price: 1850 },
        { id: 'v002', sku: 'UG-BSS-GP-71/2-BLK-002', size: '7 1/2', color: 'Negro', colorHex: '#1a1a1a', price: 1850 },
        { id: 'v003', sku: 'UG-BSS-GP-73/8-NVY-003', size: '7 3/8', color: 'Navy',  colorHex: '#1B3A6B', price: 1850 },
        { id: 'v004', sku: 'UG-BSS-GP-73/4-GRY-004', size: '7 3/4', color: 'Gris',  colorHex: '#6B7280', price: 1850 },
      ]
    },
    {
      id: 'p002',
      name: 'Off-White Arrow Snapback',
      brandId: 'off-white',
      categoryId: 'gorra',
      description: 'Snapback Off-White con bordado de flecha icónico. Edición limitada.',
      dustCover: true,
      fabric: '100% Algodón',
      collection: 'OW Arrow Series',
      adjustable: true,
      variants: [
        { id: 'v005', sku: 'UG-OFW-GP-ADJ-WHT-005', size: 'Ajustable', color: 'Blanco',  colorHex: '#FFFFFF', price: 3200 },
        { id: 'v006', sku: 'UG-OFW-GP-ADJ-BLK-006', size: 'Ajustable', color: 'Negro',   colorHex: '#111111', price: 3200 },
        { id: 'v007', sku: 'UG-OFW-GP-ADJ-GRN-007', size: 'Ajustable', color: 'Oliva',   colorHex: '#556B2F', price: 3200 },
      ]
    },
    {
      id: 'p003',
      name: 'AllSaints Ramskull Tee',
      brandId: 'allsaints',
      categoryId: 'playera',
      description: 'Playera AllSaints con gráfico de calavera. Corte slim, manga corta.',
      dustCover: true,
      fabric: '100% Algodón orgánico',
      collection: 'AllSaints Core',
      adjustable: false,
      variants: [
        { id: 'v008', sku: 'UG-ALS-PL-S-BLK-008', size: 'S', color: 'Negro', colorHex: '#111111', price: 1450 },
        { id: 'v009', sku: 'UG-ALS-PL-M-BLK-009', size: 'M', color: 'Negro', colorHex: '#111111', price: 1450 },
        { id: 'v010', sku: 'UG-ALS-PL-L-BLK-010', size: 'L', color: 'Negro', colorHex: '#111111', price: 1450 },
        { id: 'v011', sku: 'UG-ALS-PL-XL-BLK-011', size: 'XL', color: 'Negro', colorHex: '#111111', price: 1450 },
        { id: 'v012', sku: 'UG-ALS-PL-M-WHT-012', size: 'M', color: 'Blanco', colorHex: '#FFFFFF', price: 1450 },
      ]
    },
    {
      id: 'p004',
      name: 'Barbashats Original Snapback',
      brandId: 'barbashats',
      categoryId: 'gorra',
      description: 'El clásico de Barbashats. Visera plana, ajustador de 5 botones.',
      dustCover: true,
      fabric: '80% Acrílico, 20% Lana',
      collection: 'Barbashats OG',
      adjustable: true,
      variants: [
        { id: 'v013', sku: 'UG-BRB-GP-ADJ-TRQ-013', size: 'Ajustable', color: 'Turquesa', colorHex: '#0D9488', price: 980 },
        { id: 'v014', sku: 'UG-BRB-GP-ADJ-RED-014', size: 'Ajustable', color: 'Rojo',     colorHex: '#DC2626', price: 980 },
        { id: 'v015', sku: 'UG-BRB-GP-ADJ-BLK-015', size: 'Ajustable', color: 'Negro',    colorHex: '#111111', price: 980 },
      ]
    },
    {
      id: 'p005',
      name: 'Dandy Heritage Cap',
      brandId: 'dandy',
      categoryId: 'gorra',
      description: 'Gorra de estilo vintage con logo bordado Dandy. Correa de cuero ajustable.',
      dustCover: true,
      fabric: '65% Lana, 35% Poliéster',
      collection: 'Dandy Heritage',
      adjustable: true,
      variants: [
        { id: 'v016', sku: 'UG-DND-GP-ADJ-CML-016', size: 'Ajustable', color: 'Camello', colorHex: '#C2956C', price: 1200 },
        { id: 'v017', sku: 'UG-DND-GP-ADJ-GRY-017', size: 'Ajustable', color: 'Gris',   colorHex: '#6B7280', price: 1200 },
      ]
    },
    {
      id: 'p006',
      name: 'New Era 59FIFTY MLB Yankees',
      brandId: 'new-era',
      categoryId: 'gorra',
      description: 'La gorra oficial 59FIFTY de los Yankees de Nueva York. Visera plana, talla exacta.',
      dustCover: true,
      fabric: '100% Lana',
      collection: '59FIFTY On-Field',
      adjustable: false,
      variants: [
        { id: 'v018', sku: 'UG-NEA-GP-71/8-NVY-018', size: '7 1/8', color: 'Navy',  colorHex: '#1B3A6B', price: 1650 },
        { id: 'v019', sku: 'UG-NEA-GP-71/4-NVY-019', size: '7 1/4', color: 'Navy',  colorHex: '#1B3A6B', price: 1650 },
        { id: 'v020', sku: 'UG-NEA-GP-71/2-NVY-020', size: '7 1/2', color: 'Navy',  colorHex: '#1B3A6B', price: 1650 },
        { id: 'v021', sku: 'UG-NEA-GP-73/8-NVY-021', size: '7 3/8', color: 'Navy',  colorHex: '#1B3A6B', price: 1650 },
        { id: 'v022', sku: 'UG-NEA-GP-71/4-BLK-022', size: '7 1/4', color: 'Negro', colorHex: '#111111', price: 1650 },
      ]
    },
    {
      id: 'p007',
      name: 'Off-White Arrows Tee',
      brandId: 'off-white',
      categoryId: 'playera',
      description: 'Playera de algodón con estampado de flechas diagonales Off-White.',
      dustCover: true,
      fabric: '100% Algodón',
      collection: 'OW Graphic Series',
      adjustable: false,
      variants: [
        { id: 'v023', sku: 'UG-OFW-PL-S-WHT-023', size: 'S',   color: 'Blanco', colorHex: '#FFFFFF', price: 4500 },
        { id: 'v024', sku: 'UG-OFW-PL-M-WHT-024', size: 'M',   color: 'Blanco', colorHex: '#FFFFFF', price: 4500 },
        { id: 'v025', sku: 'UG-OFW-PL-L-WHT-025', size: 'L',   color: 'Blanco', colorHex: '#FFFFFF', price: 4500 },
        { id: 'v026', sku: 'UG-OFW-PL-XL-WHT-026', size: 'XL', color: 'Blanco', colorHex: '#FFFFFF', price: 4500 },
      ]
    },
    {
      id: 'p008',
      name: 'Boss Tonal Logo Tee',
      brandId: 'boss',
      categoryId: 'playera',
      description: 'Playera Boss con logo tonal. Corte regular, cuello redondo reforzado.',
      dustCover: false,
      fabric: '95% Algodón, 5% Elastano',
      collection: 'Boss Basics',
      adjustable: false,
      variants: [
        { id: 'v027', sku: 'UG-BSS-PL-S-BLK-027', size: 'S',  color: 'Negro', colorHex: '#111111', price: 1900 },
        { id: 'v028', sku: 'UG-BSS-PL-M-BLK-028', size: 'M',  color: 'Negro', colorHex: '#111111', price: 1900 },
        { id: 'v029', sku: 'UG-BSS-PL-L-BLK-029', size: 'L',  color: 'Negro', colorHex: '#111111', price: 1900 },
        { id: 'v030', sku: 'UG-BSS-PL-M-WHT-030', size: 'M',  color: 'Blanco',colorHex: '#FFFFFF', price: 1900 },
        { id: 'v031', sku: 'UG-BSS-PL-L-WHT-031', size: 'L',  color: 'Blanco',colorHex: '#FFFFFF', price: 1900 },
      ]
    },
    {
      id: 'p009',
      name: '59FIFTY Chicago Bulls',
      brandId: '59fifty',
      categoryId: 'gorra',
      description: 'Gorra oficial Chicago Bulls edición 59FIFTY. Tela de lana premium.',
      dustCover: true,
      fabric: '100% Lana',
      collection: '59FIFTY NBA',
      adjustable: false,
      variants: [
        { id: 'v032', sku: 'UG-59F-GP-71/4-RED-032', size: '7 1/4', color: 'Rojo',  colorHex: '#CE1141', price: 1580 },
        { id: 'v033', sku: 'UG-59F-GP-71/2-RED-033', size: '7 1/2', color: 'Rojo',  colorHex: '#CE1141', price: 1580 },
        { id: 'v034', sku: 'UG-59F-GP-73/8-BLK-034', size: '7 3/8', color: 'Negro', colorHex: '#111111', price: 1580 },
      ]
    },
    {
      id: 'p010',
      name: 'AllSaints Leather Patch Cap',
      brandId: 'allsaints',
      categoryId: 'gorra',
      description: 'Gorra dad hat AllSaints con parche de cuero cosido a mano.',
      dustCover: true,
      fabric: '100% Algodón lavado',
      collection: 'AllSaints Accessories',
      adjustable: true,
      variants: [
        { id: 'v035', sku: 'UG-ALS-GP-ADJ-BLK-035', size: 'Ajustable', color: 'Negro', colorHex: '#111111', price: 1680 },
        { id: 'v036', sku: 'UG-ALS-GP-ADJ-KHK-036', size: 'Ajustable', color: 'Khaki', colorHex: '#B5A07A', price: 1680 },
      ]
    },
  ];

  // === INVENTARIO (cantidad por variante × ubicación) ===
  const inventory = [
    // Boss Cap
    { id: 'i001', variantId: 'v001', locationId: 'carmen',   qty: 8,  threshold: 3 },
    { id: 'i002', variantId: 'v001', locationId: 'campeche', qty: 5,  threshold: 3 },
    { id: 'i003', variantId: 'v001', locationId: 'merida',   qty: 12, threshold: 3 },
    { id: 'i004', variantId: 'v002', locationId: 'carmen',   qty: 2,  threshold: 3 },
    { id: 'i005', variantId: 'v002', locationId: 'campeche', qty: 7,  threshold: 3 },
    { id: 'i006', variantId: 'v002', locationId: 'merida',   qty: 4,  threshold: 3 },
    { id: 'i007', variantId: 'v003', locationId: 'carmen',   qty: 0,  threshold: 3 },
    { id: 'i008', variantId: 'v003', locationId: 'campeche', qty: 3,  threshold: 3 },
    { id: 'i009', variantId: 'v003', locationId: 'merida',   qty: 6,  threshold: 3 },
    { id: 'i010', variantId: 'v004', locationId: 'carmen',   qty: 4,  threshold: 3 },
    // Off-White Snapback
    { id: 'i011', variantId: 'v005', locationId: 'carmen',   qty: 6,  threshold: 2 },
    { id: 'i012', variantId: 'v005', locationId: 'campeche', qty: 2,  threshold: 2 },
    { id: 'i013', variantId: 'v005', locationId: 'merida',   qty: 8,  threshold: 2 },
    { id: 'i014', variantId: 'v006', locationId: 'carmen',   qty: 4,  threshold: 2 },
    { id: 'i015', variantId: 'v006', locationId: 'campeche', qty: 0,  threshold: 2 },
    { id: 'i016', variantId: 'v006', locationId: 'merida',   qty: 3,  threshold: 2 },
    { id: 'i017', variantId: 'v007', locationId: 'carmen',   qty: 1,  threshold: 2 },
    // AllSaints Tee
    { id: 'i018', variantId: 'v008', locationId: 'carmen',   qty: 15, threshold: 5 },
    { id: 'i019', variantId: 'v008', locationId: 'campeche', qty: 20, threshold: 5 },
    { id: 'i020', variantId: 'v008', locationId: 'merida',   qty: 10, threshold: 5 },
    { id: 'i021', variantId: 'v009', locationId: 'carmen',   qty: 18, threshold: 5 },
    { id: 'i022', variantId: 'v009', locationId: 'campeche', qty: 25, threshold: 5 },
    { id: 'i023', variantId: 'v009', locationId: 'merida',   qty: 22, threshold: 5 },
    { id: 'i024', variantId: 'v010', locationId: 'carmen',   qty: 12, threshold: 5 },
    { id: 'i025', variantId: 'v010', locationId: 'campeche', qty: 8,  threshold: 5 },
    { id: 'i026', variantId: 'v010', locationId: 'merida',   qty: 14, threshold: 5 },
    { id: 'i027', variantId: 'v011', locationId: 'carmen',   qty: 3,  threshold: 5 },
    { id: 'i028', variantId: 'v011', locationId: 'campeche', qty: 6,  threshold: 5 },
    { id: 'i029', variantId: 'v012', locationId: 'carmen',   qty: 9,  threshold: 5 },
    // Barbashats
    { id: 'i030', variantId: 'v013', locationId: 'carmen',   qty: 22, threshold: 5 },
    { id: 'i031', variantId: 'v013', locationId: 'campeche', qty: 18, threshold: 5 },
    { id: 'i032', variantId: 'v013', locationId: 'merida',   qty: 25, threshold: 5 },
    { id: 'i033', variantId: 'v014', locationId: 'carmen',   qty: 10, threshold: 5 },
    { id: 'i034', variantId: 'v014', locationId: 'campeche', qty: 15, threshold: 5 },
    { id: 'i035', variantId: 'v015', locationId: 'carmen',   qty: 8,  threshold: 5 },
    // Dandy
    { id: 'i036', variantId: 'v016', locationId: 'carmen',   qty: 5,  threshold: 2 },
    { id: 'i037', variantId: 'v016', locationId: 'campeche', qty: 3,  threshold: 2 },
    { id: 'i038', variantId: 'v016', locationId: 'merida',   qty: 7,  threshold: 2 },
    { id: 'i039', variantId: 'v017', locationId: 'carmen',   qty: 2,  threshold: 2 },
    { id: 'i040', variantId: 'v017', locationId: 'merida',   qty: 4,  threshold: 2 },
    // New Era Yankees
    { id: 'i041', variantId: 'v018', locationId: 'carmen',   qty: 10, threshold: 3 },
    { id: 'i042', variantId: 'v018', locationId: 'campeche', qty: 8,  threshold: 3 },
    { id: 'i043', variantId: 'v018', locationId: 'merida',   qty: 12, threshold: 3 },
    { id: 'i044', variantId: 'v019', locationId: 'carmen',   qty: 6,  threshold: 3 },
    { id: 'i045', variantId: 'v019', locationId: 'campeche', qty: 4,  threshold: 3 },
    { id: 'i046', variantId: 'v020', locationId: 'merida',   qty: 9,  threshold: 3 },
    { id: 'i047', variantId: 'v021', locationId: 'carmen',   qty: 1,  threshold: 3 },
    { id: 'i048', variantId: 'v022', locationId: 'campeche', qty: 0,  threshold: 3 },
    // Off-White Tee
    { id: 'i049', variantId: 'v023', locationId: 'carmen',   qty: 4,  threshold: 2 },
    { id: 'i050', variantId: 'v024', locationId: 'carmen',   qty: 6,  threshold: 2 },
    { id: 'i051', variantId: 'v024', locationId: 'campeche', qty: 3,  threshold: 2 },
    { id: 'i052', variantId: 'v025', locationId: 'merida',   qty: 5,  threshold: 2 },
    { id: 'i053', variantId: 'v026', locationId: 'merida',   qty: 2,  threshold: 2 },
    // Boss Tee
    { id: 'i054', variantId: 'v027', locationId: 'carmen',   qty: 12, threshold: 4 },
    { id: 'i055', variantId: 'v028', locationId: 'carmen',   qty: 15, threshold: 4 },
    { id: 'i056', variantId: 'v028', locationId: 'campeche', qty: 10, threshold: 4 },
    { id: 'i057', variantId: 'v029', locationId: 'merida',   qty: 8,  threshold: 4 },
    { id: 'i058', variantId: 'v030', locationId: 'carmen',   qty: 7,  threshold: 4 },
    { id: 'i059', variantId: 'v031', locationId: 'campeche', qty: 5,  threshold: 4 },
    // 59FIFTY Bulls
    { id: 'i060', variantId: 'v032', locationId: 'carmen',   qty: 6,  threshold: 3 },
    { id: 'i061', variantId: 'v033', locationId: 'campeche', qty: 4,  threshold: 3 },
    { id: 'i062', variantId: 'v034', locationId: 'merida',   qty: 8,  threshold: 3 },
    // AllSaints Cap
    { id: 'i063', variantId: 'v035', locationId: 'carmen',   qty: 9,  threshold: 3 },
    { id: 'i064', variantId: 'v035', locationId: 'campeche', qty: 6,  threshold: 3 },
    { id: 'i065', variantId: 'v036', locationId: 'merida',   qty: 4,  threshold: 3 },
  ];

  // === CLIENTES ===
  const customers = [
    { id: 'c001', name: 'Rodrigo Sánchez',  email: 'rodrigo.s@gmail.com',  phone: '+52 938 123 4567', locationId: 'carmen',   points: 380, source: 'instagram', joined: '2024-03-15', address: 'Av. Periférica 120, Carmen, Campeche' },
    { id: 'c002', name: 'Valeria Mendoza',  email: 'vale.mendoza@outlook.com', phone: '+52 999 234 5678', locationId: 'merida', points: 920, source: 'ecommerce', joined: '2023-11-08', address: 'Col. Montejo, Mérida, Yucatán' },
    { id: 'c003', name: 'Andrés Torres',    email: 'andres.t@icloud.com',   phone: '+52 981 345 6789', locationId: 'campeche',points: 150, source: 'instagram', joined: '2024-06-22', address: 'Centro Histórico, Campeche' },
    { id: 'c004', name: 'Fernanda López',   email: 'fer.lopez@gmail.com',   phone: '+52 938 456 7890', locationId: 'carmen',   points: 640, source: 'instagram', joined: '2024-01-10', address: 'Residencial La Isla, Carmen' },
    { id: 'c005', name: 'Diego Ramírez',    email: 'diego.ramirez@gmail.com', phone: '+52 999 567 8901', locationId: 'merida', points: 290, source: 'ecommerce', joined: '2024-04-30', address: 'Fracc. Gran Santa Fe, Mérida' },
    { id: 'c006', name: 'Camila Ortiz',     email: 'cami.ortiz@hotmail.com', phone: '+52 981 678 9012', locationId: 'campeche',points: 810, source: 'instagram', joined: '2023-08-14', address: 'Col. San Román, Campeche' },
    { id: 'c007', name: 'Miguel Herrera',   email: 'miguel.h@gmail.com',    phone: '+52 938 789 0123', locationId: 'carmen',   points: 55,  source: 'pos',       joined: '2025-01-20', address: 'Av. 20 de Nov. 45, Carmen' },
    { id: 'c008', name: 'Sofía Castillo',   email: 'sofia.cas@gmail.com',   phone: '+52 999 890 1234', locationId: 'merida',   points: 1200,source: 'ecommerce', joined: '2023-05-02', address: 'Col. Chuburná, Mérida' },
    { id: 'c009', name: 'Luis Morales',     email: 'luis.m@outlook.com',    phone: '+52 981 901 2345', locationId: 'campeche', points: 430, source: 'instagram', joined: '2024-09-11', address: 'Av. Resurgimiento 88, Campeche' },
    { id: 'c010', name: 'Ana García',       email: 'ana.garcia@icloud.com', phone: '+52 938 012 3456', locationId: 'carmen',   points: 760, source: 'instagram', joined: '2024-02-28', address: 'Laguna del Este, Carmen' },
    { id: 'c011', name: 'Carlos Vega',      email: 'cvega@gmail.com',       phone: '+52 999 123 4568', locationId: 'merida',   points: 185, source: 'pos',       joined: '2024-07-05', address: 'Col. Itzimná, Mérida' },
    { id: 'c012', name: 'Isabella Reyes',   email: 'isa.reyes@gmail.com',   phone: '+52 981 234 5679', locationId: 'campeche', points: 540, source: 'ecommerce', joined: '2023-12-19', address: 'Fracc. Los Delfines, Campeche' },
  ];

  // === PEDIDOS ===
  const orders = [
    {
      id: 'ORD-2025-0147', customerId: 'c004', locationId: 'carmen', source: 'instagram',
      status: 'pending', date: '2025-08-16T14:30:00',
      lines: [{ variantId: 'v001', qty: 1, price: 1850 }, { variantId: 'v028', qty: 1, price: 1900 }],
      notes: 'Cliente pregunta si hay envuelto de regalo.',
      dustCoverCheck: false, packagingCheck: false,
    },
    {
      id: 'ORD-2025-0146', customerId: 'c002', locationId: 'merida', source: 'ecommerce',
      status: 'paid', date: '2025-08-16T11:00:00',
      lines: [{ variantId: 'v024', qty: 2, price: 4500 }],
      notes: '',
      dustCoverCheck: false, packagingCheck: false,
    },
    {
      id: 'ORD-2025-0145', customerId: 'c006', locationId: 'campeche', source: 'instagram',
      status: 'preparing', date: '2025-08-15T18:45:00',
      lines: [{ variantId: 'v005', qty: 1, price: 3200 }],
      notes: 'Cubrepolvos premium solicitado.',
      dustCoverCheck: true, packagingCheck: false,
    },
    {
      id: 'ORD-2025-0144', customerId: 'c008', locationId: 'merida', source: 'ecommerce',
      status: 'shipped', date: '2025-08-14T10:00:00',
      lines: [{ variantId: 'v009', qty: 1, price: 1450 }, { variantId: 'v016', qty: 1, price: 1200 }],
      notes: '',
      dustCoverCheck: true, packagingCheck: true, trackingNum: '8001234567', carrier: 'FedEx',
    },
    {
      id: 'ORD-2025-0143', customerId: 'c001', locationId: 'carmen', source: 'instagram',
      status: 'delivered', date: '2025-08-12T16:00:00',
      lines: [{ variantId: 'v001', qty: 1, price: 1850 }],
      notes: '',
      dustCoverCheck: true, packagingCheck: true, trackingNum: '8001234400', carrier: 'DHL',
    },
    {
      id: 'ORD-2025-0142', customerId: 'c010', locationId: 'carmen', source: 'instagram',
      status: 'pending', date: '2025-08-16T16:10:00',
      lines: [{ variantId: 'v013', qty: 1, price: 980 }, { variantId: 'v014', qty: 1, price: 980 }],
      notes: 'Pago por transferencia confirmado.',
      dustCoverCheck: false, packagingCheck: false,
    },
    {
      id: 'ORD-2025-0141', customerId: 'c003', locationId: 'campeche', source: 'pos',
      status: 'delivered', date: '2025-08-11T12:30:00',
      lines: [{ variantId: 'v018', qty: 1, price: 1650 }],
      notes: '',
      dustCoverCheck: true, packagingCheck: true, trackingNum: '8001234300', carrier: 'Correos',
    },
    {
      id: 'ORD-2025-0140', customerId: 'c005', locationId: 'merida', source: 'ecommerce',
      status: 'preparing', date: '2025-08-15T09:15:00',
      lines: [{ variantId: 'v027', qty: 1, price: 1900 }, { variantId: 'v030', qty: 1, price: 1900 }],
      notes: '',
      dustCoverCheck: true, packagingCheck: true,
    },
    {
      id: 'ORD-2025-0139', customerId: 'c012', locationId: 'campeche', source: 'instagram',
      status: 'shipped', date: '2025-08-13T14:00:00',
      lines: [{ variantId: 'v035', qty: 1, price: 1680 }],
      notes: '',
      dustCoverCheck: true, packagingCheck: true, trackingNum: '8001234200', carrier: 'FedEx',
    },
    {
      id: 'ORD-2025-0138', customerId: 'c009', locationId: 'campeche', source: 'instagram',
      status: 'paid', date: '2025-08-16T08:00:00',
      lines: [{ variantId: 'v032', qty: 1, price: 1580 }],
      notes: '',
      dustCoverCheck: false, packagingCheck: false,
    },
    {
      id: 'ORD-2025-0137', customerId: 'c011', locationId: 'merida', source: 'ecommerce',
      status: 'pending', date: '2025-08-16T17:00:00',
      lines: [{ variantId: 'v023', qty: 1, price: 4500 }],
      notes: 'Pago pendiente de confirmación MercadoPago.',
      dustCoverCheck: false, packagingCheck: false,
    },
    {
      id: 'ORD-2025-0136', customerId: 'c007', locationId: 'carmen', source: 'pos',
      status: 'delivered', date: '2025-08-10T11:00:00',
      lines: [{ variantId: 'v015', qty: 2, price: 980 }],
      notes: 'Compra presencial.',
      dustCoverCheck: true, packagingCheck: true, trackingNum: '8001234100', carrier: 'Correos',
    },
  ];

  // === ENVÍOS ===
  const shipments = [
    {
      id: 'SH-001', orderId: 'ORD-2025-0144', customerId: 'c008',
      carrier: 'FedEx', trackingNum: '8001234567',
      origin: 'Mérida', destination: 'Guadalajara, Jal.',
      status: 'transit',
      steps: [
        { label: 'Guía generada',     desc: 'Paquete registrado en sistema',       time: '14 Ago, 10:30', done: true, active: false },
        { label: 'Recolección',       desc: 'FedEx recolectó el paquete',           time: '14 Ago, 15:00', done: true, active: false },
        { label: 'Centro de Mérida',  desc: 'Procesado en hub Mérida',              time: '14 Ago, 21:00', done: true, active: false },
        { label: 'En tránsito',       desc: 'En camino a destino',                  time: '15 Ago, 08:00', done: false, active: true  },
        { label: 'Entregado',         desc: 'Paquete entregado al cliente',         time: null,            done: false, active: false },
      ]
    },
    {
      id: 'SH-002', orderId: 'ORD-2025-0139', customerId: 'c012',
      carrier: 'FedEx', trackingNum: '8001234200',
      origin: 'Campeche', destination: 'CDMX, DF',
      status: 'transit',
      steps: [
        { label: 'Guía generada',     desc: 'Paquete registrado en sistema',       time: '13 Ago, 14:05', done: true,  active: false },
        { label: 'Recolección',       desc: 'FedEx recolectó el paquete',           time: '13 Ago, 17:00', done: true,  active: false },
        { label: 'Centro de Campeche',desc: 'Procesado en hub Campeche',            time: '13 Ago, 22:00', done: true,  active: false },
        { label: 'En tránsito',       desc: 'En camino a CDMX',                    time: '14 Ago, 07:00', done: false, active: true  },
        { label: 'Entregado',         desc: 'Paquete entregado al cliente',         time: null,            done: false, active: false },
      ]
    },
    {
      id: 'SH-003', orderId: 'ORD-2025-0143', customerId: 'c001',
      carrier: 'DHL', trackingNum: '8001234400',
      origin: 'Carmen', destination: 'Mérida, Yuc.',
      status: 'delivered',
      steps: [
        { label: 'Guía generada',     desc: 'Paquete registrado en sistema',       time: '12 Ago, 16:10', done: true, active: false },
        { label: 'Recolección',       desc: 'DHL recolectó el paquete',             time: '13 Ago, 10:00', done: true, active: false },
        { label: 'Centro de Carmen',  desc: 'Procesado en hub Carmen',              time: '13 Ago, 14:00', done: true, active: false },
        { label: 'En tránsito',       desc: 'En camino a Mérida',                  time: '13 Ago, 18:00', done: true, active: false },
        { label: 'Entregado',         desc: 'Paquete entregado al cliente',         time: '14 Ago, 12:30', done: true, active: false },
      ]
    },
    {
      id: 'SH-004', orderId: 'ORD-2025-0141', customerId: 'c003',
      carrier: 'Correos de México', trackingNum: '8001234300',
      origin: 'Campeche', destination: 'Mérida, Yuc.',
      status: 'delivered',
      steps: [
        { label: 'Guía generada',     desc: 'Guía Correos creada',                 time: '11 Ago, 12:40', done: true, active: false },
        { label: 'Recolección',       desc: 'Paquete en sucursal Correos',          time: '11 Ago, 16:00', done: true, active: false },
        { label: 'En tránsito',       desc: 'En camino a Mérida',                  time: '12 Ago, 08:00', done: true, active: false },
        { label: 'Entregado',         desc: 'Paquete entregado',                   time: '12 Ago, 15:00', done: true, active: false },
      ]
    },
  ];

  // === ACTIVIDAD RECIENTE ===
  const activity = [
    { type: 'order',  text: 'Nuevo pedido <strong>#ORD-2025-0147</strong> de <strong>Fernanda López</strong> vía Instagram', time: 'Hace 25 min' },
    { type: 'order',  text: 'Pedido <strong>#ORD-2025-0137</strong> marcado como <strong>Pagado</strong>',                    time: 'Hace 40 min' },
    { type: 'stock',  text: 'Ingreso de <strong>50 unidades Boss Cap</strong> en almacén <strong>Campeche</strong>',          time: 'Hace 1 h' },
    { type: 'ship',   text: 'Envío <strong>SH-002</strong> actualizado: <em>En tránsito a CDMX</em>',                         time: 'Hace 2 h' },
    { type: 'alert',  text: 'Stock bajo: <strong>Off-White Snapback Negro</strong> (0 unidades) en Carmen',                   time: 'Hace 3 h' },
    { type: 'order',  text: 'Pedido <strong>#ORD-2025-0140</strong> listo para envío',                                        time: 'Hace 4 h' },
    { type: 'stock',  text: 'Ingreso de <strong>30 playeras AllSaints</strong> en almacén <strong>Campeche</strong>',         time: 'Ayer 18:00' },
    { type: 'ship',   text: 'Pedido <strong>#ORD-2025-0143</strong> <em>Entregado</em> exitosamente',                         time: 'Ayer 12:30' },
  ];

  // === DATOS DE ANALÍTICA ===
  const analytics = {
    weeklyRevenue: {
      labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
      carmen:   [8200, 12400, 9800, 15600, 11200, 22800, 18400],
      campeche: [6100,  9200, 7400,  8900,  9600, 14200, 11800],
      merida:   [9400, 11000, 13200, 10800, 16200, 19400, 21600],
    },
    brandSales: {
      labels: ['Boss', 'Off-White', 'AllSaints', 'Barbashats', 'Dandy', 'New Era', '59FIFTY'],
      values: [182400, 145200, 118600, 98400, 64200, 112800, 88600],
    },
    monthlySales: {
      labels: ['Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago'],
      revenue:  [98000, 112000, 134000, 128000, 158000, 176000, 142000],
      orders:   [42, 48, 58, 54, 67, 74, 62],
    },
    locationPerf: {
      labels: ['Carmen', 'Campeche', 'Mérida'],
      revenue: [324000, 248000, 386000],
      orders:  [138, 102, 167],
    },
  };

  // === HELPERS ===
  function getBrand(id)    { return brands.find(b => b.id === id); }
  function getCategory(id) { return categories.find(c => c.id === id); }
  function getLocation(id) { return locations.find(l => l.id === id); }
  function getProduct(id)  { return products.find(p => p.id === id); }
  function getCustomer(id) { return customers.find(c => c.id === id); }
  function getVariant(id)  { return products.flatMap(p => p.variants).find(v => v.id === id); }

  function getVariantProduct(variantId) {
    return products.find(p => p.variants.some(v => v.id === variantId));
  }

  function getInventory(variantId, locationId) {
    return inventory.filter(i =>
      (!variantId || i.variantId === variantId) &&
      (!locationId || i.locationId === locationId)
    );
  }

  function getOrderTotal(order) {
    return order.lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  }

  function getCustomerOrders(customerId) {
    return orders.filter(o => o.customerId === customerId);
  }

  function getCustomerTotal(customerId) {
    return getCustomerOrders(customerId).reduce((sum, o) => sum + getOrderTotal(o), 0);
  }

  function getPendingOrdersCount() {
    return orders.filter(o => o.status === 'pending').length;
  }

  function formatCurrency(n) {
    return '$ ' + n.toLocaleString('es-MX');
  }

  function formatDate(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function formatDateTime(iso) {
    const d = new Date(iso);
    return d.toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  }

  function getStatusLabel(status) {
    const map = {
      pending:   'Pendiente',
      paid:      'Pagado',
      preparing: 'En Preparación',
      shipped:   'Enviado',
      delivered: 'Entregado',
    };
    return map[status] || status;
  }

  function getStatusBadge(status) {
    const map = {
      pending:   'badge-yellow',
      paid:      'badge-blue',
      preparing: 'badge-purple',
      shipped:   'badge-orange',
      delivered: 'badge-green',
    };
    return map[status] || 'badge-gray';
  }

  function getSourceLabel(source) {
    const map = { instagram: 'Instagram', ecommerce: 'E-commerce', pos: 'Presencial' };
    return map[source] || source;
  }

  function generateSKU(brandId, categoryId, size, color) {
    const b = brands.find(x => x.id === brandId);
    const c = categories.find(x => x.id === categoryId);
    if (!b || !c) return '';
    const brand3 = b.name.replace(/[^A-Za-z]/g,'').substring(0,3).toUpperCase();
    const cat2   = c.abbr;
    const sz     = size.replace(/\s/g,'').toUpperCase().replace('AJUSTABLE','ADJ');
    const clr    = color.replace(/[^A-Za-z]/g,'').substring(0,3).toUpperCase();
    const seq    = String(products.flatMap(p => p.variants).length + 1).padStart(3,'0');
    return `UG-${brand3}-${cat2}-${sz}-${clr}-${seq}`;
  }

  // Add new order helper
  function addOrder(orderData) {
    const newOrder = {
      id: `ORD-2025-${String(orders.length + 148).padStart(4,'0')}`,
      date: new Date().toISOString(),
      dustCoverCheck: false,
      packagingCheck: false,
      notes: orderData.notes || '',
      ...orderData,
    };
    orders.unshift(newOrder);
    return newOrder;
  }

  return {
    brands, categories, locations, products, inventory, customers,
    orders, shipments, activity, analytics,
    getBrand, getCategory, getLocation, getProduct, getCustomer,
    getVariant, getVariantProduct, getInventory, getOrderTotal,
    getCustomerOrders, getCustomerTotal, getPendingOrdersCount,
    formatCurrency, formatDate, formatDateTime,
    getStatusLabel, getStatusBadge, getSourceLabel,
    generateSKU, addOrder,
  };

})();

window.DB = DB;
