import { useEffect, useState } from 'react';
import { Producto } from '../components/Producto';
import { productoService } from '../services/productoService';
import completoImg from '../assets/Completo.jpg';

export function Inicio({ onAgregar }) {
  const [destacados, setDestacados] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setCargando(true);
    setError('');

    productoService
      .listar()
      .then((data) => {
        const lista = Array.isArray(data) ? data : [];
        const primerosTres = lista.slice(0, 3).map((p) => ({
          ...p,
          imagen: p.imagen || p.imagenUrl || completoImg,
        }));
        setDestacados(primerosTres);
      })
      .catch((err) => {
        setError(err.message || 'No se pudieron cargar los productos destacados.');
      })
      .finally(() => setCargando(false));
  }, []);

  return (
    <>
      <section className="banner">
        <div className="banner-contenido">
          <h1>SABOR UNICO</h1>
          <p>Comida rápida casera con ingredientes frescos y preparación al instante.</p>
        </div>
      </section>

      <main className="contenedor">
        <h2>Productos Destacados</h2>

        {cargando && (
          <p style={{ textAlign: 'center', color: '#ccc', padding: '30px 0' }}>
            Cargando destacados...
          </p>
        )}

        {error && (
          <p style={{ textAlign: 'center', color: '#ff6b6b', padding: '20px 0' }}>
            {error}
          </p>
        )}

        {!cargando && !error && (
          <div className="grid-productos">
            {destacados.map((prod) => (
              <Producto key={prod.id} {...prod} onAgregar={onAgregar} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}