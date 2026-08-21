import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';

export default function ProductDetailModal({ product, onClose }) {
  const { addToCart } = useCart();
  const [selectedVariant, setSelectedVariant] = useState(product.variants?.[0] || null);
  const [added, setAdded] = useState(false);

  if (!product) return null;

  const handleAdd = () => {
    if (!selectedVariant) return;
    addToCart(product, selectedVariant);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <AnimatePresence>
      <motion.div className="pdp-overlay"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}>
        <motion.div className="pdp-modal glass"
          initial={{ opacity: 0, y: 60, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 60, scale: 0.96 }}
          transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
          onClick={e => e.stopPropagation()}>

          <button className="pdp-close" onClick={onClose}>✕</button>

          <div className="pdp-layout">
            {/* Imagen */}
            <div className="pdp-img-wrap">
              <img src={product.imageUrl} alt={product.name} className="pdp-img" />
              {product.dustCover === 1 && (
                <div className="pdp-dust-badge">📦 CUBREPOLVOS INCLUIDO</div>
              )}
            </div>

            {/* Info */}
            <div className="pdp-info">
              <p className="pdp-brand">{product.brandId}</p>
              <h2 className="pdp-name">{product.name}</h2>

              {selectedVariant && (
                <p className="pdp-price">${selectedVariant.price.toLocaleString('es-MX')} MXN</p>
              )}

              {product.collection && (
                <p className="pdp-meta">Colección: <strong>{product.collection}</strong></p>
              )}
              {product.fabric && (
                <p className="pdp-meta">Tela: <strong>{product.fabric}</strong></p>
              )}

              <p className="pdp-description">{product.description}</p>

              {/* Selector de variante */}
              {product.variants && product.variants.length > 0 && (
                <div className="pdp-variants">
                  <p className="pdp-variant-label">TALLA / COLOR</p>
                  <div className="pdp-variant-list">
                    {product.variants.map(v => (
                      <button
                        key={v.id}
                        className={`pdp-variant-btn ${selectedVariant?.id === v.id ? 'active' : ''}`}
                        style={{ '--dot': v.colorHex }}
                        onClick={() => setSelectedVariant(v)}>
                        <span className="variant-dot" />
                        {v.size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Premium packaging notice */}
              {product.dustCover === 1 && (
                <div className="pdp-premium-notice">
                  <span>✦</span>
                  <p>Este producto incluye <strong>Empaque Premium</strong> con cubrepolvos artesanal de tela confeccionado a mano.</p>
                </div>
              )}

              <motion.button
                className={`pdp-add-btn ${added ? 'added' : ''}`}
                onClick={handleAdd}
                whileTap={{ scale: 0.97 }}>
                {added ? '✓ AÑADIDO AL CARRITO' : '+ AÑADIR AL CARRITO'}
              </motion.button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
