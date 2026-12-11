import { useEffect, useState } from 'react';
import { Producto } from '../components/Producto';
import { productoService } from '../services/productoService';
import completoImg from '../assets/Completo.jpg';

export function Catalogo({ onAgregar }) {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [categoriaActiva, setCategoriaActiva] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    productoService
      .listarCategorias()
      .then((data) => setCategorias(Array.isArray(data) ? data : []))
      .catch(() => setCategorias([]));
  }, []);

  useEffect(() => {
    setCargando(true);
    setError('');

    productoService
      .listar(categoriaActiva)
      .then((data) => {
        const lista = Array.isArray(data) ? data : [];
        const normalizados = lista.map((p) => ({
          ...p,
          imagen: p.imagen || p.imagenUrl || completoImg,
        }));
        setProductos(normalizados);
      })
      .catch((err) => {
        setError(err.message || 'No se pudieron cargar los productos desde el servidor.');
      })
      .finally(() => setCargando(false));
  }, [categoriaActiva]);

  return (
    <main className="contenedor" style={{ marginTop: '50px', minHeight: '60vh' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '10px' }}>Nuestro Menú Completo</h2>
      <p style={{ textAlign: 'center', color: '#adb5bd', marginBottom: '25px' }}>
        Todo lo que necesitas para tu bajón, preparado al instante.
      </p>

      {categorias.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '35px' }}>
          <button
            onClick={() => setCategoriaActiva(null)}
            style={{
              padding: '8px 16px',
              borderRadius: '20px',
              border: '1px solid #444',
              backgroundColor: categoriaActiva === null ? '#d90429' : '#1f1f1f',
              color: 'white',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            Todos
          </button>

          {categorias.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoriaActiva(cat.id)}
              style={{
                padding: '8px 16px',
                borderRadius: '20px',
                border: '1px solid #444',
                backgroundColor: categoriaActiva === cat.id ? '#d90429' : '#1f1f1f',
                color: 'white',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              {cat.nombre}
            </button>
          ))}
        </div>
      )}

      {cargando && (
        <p style={{ textAlign: 'center', color: '#ccc', padding: '40px 0' }}>
          Cargando productos...
        </p>
      )}

      {error && (
        <div style={{ backgroundColor: 'rgba(217, 4, 41, 0.2)', border: '1px solid #d90429', color: '#ff6b6b', padding: '14px', borderRadius: '8px', textAlign: 'center', maxWidth: '500px', margin: '20px auto' }}>
          {error}
        </div>
      )}

      {!cargando && !error && productos.length === 0 && (
        <p style={{ textAlign: 'center', color: '#aaa', padding: '40px 0' }}>
          No hay productos disponibles en esta categoría.
        </p>
      )}

      {!cargando && !error && productos.length > 0 && (
        <div className="grid-productos">
          {productos.map((prod) => (
            <Producto key={prod.id} {...prod} onAgregar={onAgregar} />
          ))}
        </div>
      )}
    </main>
  );
}