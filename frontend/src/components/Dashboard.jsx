import { useState, useEffect } from 'react';
import ItemCard from './ItemCard';

const API = import.meta.env.VITE_API_URL || '/api';

export default function Dashboard() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`${API}/products`);
        
        if (!response.ok) {
          throw new Error(`Error de conexión: ${response.status} ${response.statusText}`);
        }
        
        const result = await response.json();
        setData(result);
      } catch (err) {
        console.error("Error fetching data:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <div className="loading">LOADING COLLECTION...</div>;
  }

  return (
    <div>
      {error && (
        <div className="error-state">
          ERROR DETECTED: {error}
        </div>
      )}
      
      <div className="catalog-header">
        <h2>CATÁLOGO</h2>
        <div className="filters">
          <button className="filter-btn active">ALL</button>
          <button className="filter-btn">TEES</button>
          <button className="filter-btn">HEADWEAR</button>
        </div>
      </div>

      <div className="data-grid">
        {data.length > 0 ? (
          data.map((item) => (
            <ItemCard key={item.id} data={item} />
          ))
        ) : (
          <p className="loading">NO ITEMS FOUND.</p>
        )}
      </div>
    </div>
  );
}
