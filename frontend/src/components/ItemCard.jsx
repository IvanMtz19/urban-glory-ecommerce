export default function ItemCard({ data }) {
  // Extraemos el precio de la primera variante si existe, o mostramos 'N/A'
  const price = data.variants && data.variants.length > 0 
    ? `$${data.variants[0].price.toLocaleString('es-MX')} MXN`
    : 'Precio no disponible';

  return (
    <div className="product-card group">
      <div className="product-image-container">
        {data.imageUrl ? (
          <img 
            src={data.imageUrl} 
            alt={data.name} 
            className="product-image"
          />
        ) : (
          <div className="image-placeholder">"NO IMAGE"</div>
        )}
        <div className="product-badge">
          {data.collection || "NEW"}
        </div>
      </div>
      
      <div className="product-info">
        <h3 className="product-brand">{data.brandId?.toUpperCase()}</h3>
        <h2 className="product-name">"{data.name}"</h2>
        <div className="product-footer">
          <p className="product-price">{price}</p>
          <button className="btn-add">ADD +</button>
        </div>
      </div>
    </div>
  );
}
