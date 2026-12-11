import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productoService } from '../services/productoService';
import { useAuth } from '../context/AuthContext';
import completoImg from '../assets/Completo.jpg';

export function DetalleProducto({ onAgregar }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [producto, setProducto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const esAdminOVendedor = user?.rol === 'ADMIN' || user?.rol === 'VENDEDOR';

  useEffect(() => {
    setCargando(true);
    setError('');

    productoService
      .obtenerPorId(id)
      .then((data) => {
        setProducto({
          ...data,
          imagen: data.imagen || data.imagenUrl || completoImg,
        });
      })
      .catch((err) => {
        setError(err.message || 'No se pudo cargar el detalle del producto.');
      })
      .finally(() => setCargando(false));
  }, [id]);

  if (cargando) {
    return (
      <div style={{ maxWidth: '850px', margin: '40px auto', textAlign: 'center', color: '#ccc' }}>
        Cargando producto...
      </div>
    );
  }

  if (error || !producto) {
    return (
      <div style={{ maxWidth: '850px', margin: '40px auto', textAlign: 'center', color: 'white' }}>
        <p style={{ color: '#ff6b6b', marginBottom: '15px' }}>{error || 'Producto no encontrado.'}</p>
        <button
          onClick={() => navigate('/productos')}
          style={{ padding: '10px 18px', backgroundColor: '#d90429', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          Volver al Menú
        </button>
      </div>
    );
  }

  const nombreCategoria =
    typeof producto.categoria === 'object'
      ? producto.categoria?.nombre
      : producto.categoriaNombre || producto.categoria || 'Menú';

  const sinStock = producto.stock !== undefined && producto.stock <= 0;

  return (
    <div style={{ maxWidth: '850px', width: '92%', margin: '25px auto', padding: '20px', backgroundColor: '#1a1a1a', borderRadius: '12px', color: 'white', border: '1px solid #333', boxSizing: 'border-box' }}>
      <button
        onClick={() => navigate('/productos')}
        style={{ background: 'none', border: 'none', color: '#d90429', cursor: 'pointer', fontSize: '1rem', marginBottom: '18px', padding: 0, fontWeight: 'bold' }}
      >
        ← Volver al Menú
      </button>

      <div style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: '24px', alignItems: 'flex-start' }}>
        <div style={{ flex: '1 1 280px', width: '100%' }}>
          <img
            src={producto.imagen}
            alt={producto.nombre}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = completoImg;
            }}
            style={{ width: '100%', maxHeight: '300px', objectFit: 'cover', borderRadius: '10px', border: '1px solid #444', display: 'block' }}
          />
        </div>

        <div style={{ flex: '1 1 300px', minWidth: '0' }}>
          <span style={{ backgroundColor: '#d90429', color: 'white', padding: '4px 10px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold', display: 'inline-block' }}>
            {nombreCategoria}
          </span>

          <h1 style={{ margin: '12px 0 8px 0', fontSize: 'clamp(1.4rem, 4vw, 2rem)', wordBreak: 'break-word' }}>
            {producto.nombre}
          </h1>

          <p style={{ fontSize: '1.5rem', color: '#d90429', fontWeight: 'bold', margin: '0 0 10px 0' }}>
            ${Number(producto.precio || 0).toLocaleString('es-CL')}
          </p>

          {producto.stock !== undefined && (
            sinStock ? (
              <p style={{ fontSize: '0.9rem', color: '#ff6b6b', margin: '0 0 15px 0', fontWeight: 'bold' }}>
                Agotado
              </p>
            ) : esAdminOVendedor ? (
              <p style={{ fontSize: '0.9rem', color: '#4ade80', margin: '0 0 15px 0', fontWeight: 'bold' }}>
                Stock disponible: {producto.stock} unidades
              </p>
            ) : null
          )}

          <p style={{ color: '#ccc', lineHeight: '1.5', fontSize: '0.95rem', marginBottom: '20px' }}>
            {producto.descripcion}
          </p>

          <button
            onClick={() => onAgregar(producto)}
            disabled={sinStock}
            style={{
              width: '100%',
              padding: '14px',
              backgroundColor: sinStock ? '#555' : '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontWeight: 'bold',
              cursor: sinStock ? 'not-allowed' : 'pointer',
              fontSize: '1rem',
              transition: 'background-color 0.2s',
            }}
          >
            {sinStock ? 'Sin Stock Disponible' : 'Añadir al Carrito'}
          </button>
        </div>
      </div>
    </div>
  );
}