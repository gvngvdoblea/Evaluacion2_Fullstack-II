import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { boletaService } from '../services/boletaService';

export function Checkout({ carrito, total, vaciarCarrito }) {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    nombre: '',
    apellidos: '',
    correo: '',
    calle: '',
    depto: '',
    region: 'Región Metropolitana de Santiago',
    comuna: 'Santiago Centro',
    indicaciones: ''
  });

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        nombre: prev.nombre || user.nombre || '',
        apellidos: prev.apellidos || user.apellido || user.apellidos || '',
        correo: prev.correo || user.correo || user.email || '',
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const normalizarCarrito = (lista) => {
    const mapa = new Map();
    lista.forEach((prod) => {
      const id = Number(prod.id);
      const cantidadActual = mapa.get(id) || 0;
      const suma = prod.cantidad ? Number(prod.cantidad) : 1;
      mapa.set(id, cantidadActual + suma);
    });

    return Array.from(mapa.entries()).map(([id, cantidad]) => ({
      id,
      cantidad,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isAuthenticated) {
      setError('Debes iniciar sesión para confirmar tu compra.');
      return;
    }

    if (!carrito || carrito.length === 0) {
      setError('Tu carrito está vacío.');
      return;
    }

    const direccionEntrega = [
      formData.calle.trim(),
      formData.depto.trim() ? `Depto/Casa: ${formData.depto.trim()}` : '',
      formData.comuna.trim(),
      formData.region.trim(),
      formData.indicaciones.trim() ? `(${formData.indicaciones.trim()})` : ''
    ]
      .filter(Boolean)
      .join(', ');

    try {
      setEnviando(true);
      const carritoNormalizado = normalizarCarrito(carrito);
      const boletaCreada = await boletaService.crearDesdeCarrito(
        carritoNormalizado,
        direccionEntrega
      );

      if (vaciarCarrito) vaciarCarrito();

      navigate('/compra-exitosa', {
        state: {
          boleta: boletaCreada,
          cliente: formData,
          direccionEntrega,
          total,
          items: carrito,
        },
      });
    } catch (err) {
      setError(err.message || 'No se pudo completar la compra. Intenta nuevamente.');
    } finally {
      setEnviando(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div style={{ maxWidth: '600px', margin: '40px auto', padding: '30px', backgroundColor: '#1a1a1a', borderRadius: '10px', color: 'white', textAlign: 'center', border: '1px solid #333' }}>
        <h2>Inicia sesión para finalizar tu compra</h2>
        <p style={{ color: '#aaa', marginBottom: '20px' }}>
          Necesitas estar logueado para generar tu boleta y registrar el pedido.
        </p>
        <Link
          to="/login"
          style={{ display: 'inline-block', padding: '12px 24px', backgroundColor: '#d90429', color: 'white', textDecoration: 'none', borderRadius: '6px', fontWeight: 'bold' }}
        >
          Ir a Iniciar Sesión
        </Link>
      </div>
    );
  }

  if (!carrito || carrito.length === 0) {
    return (
      <div style={{ maxWidth: '600px', margin: '40px auto', padding: '30px', backgroundColor: '#1a1a1a', borderRadius: '10px', color: 'white', textAlign: 'center', border: '1px solid #333' }}>
        <h2>Tu carrito está vacío</h2>
        <p style={{ color: '#aaa', marginBottom: '20px' }}>
          Agrega productos del menú antes de pasar a pagar.
        </p>
        <Link
          to="/productos"
          style={{ display: 'inline-block', padding: '12px 24px', backgroundColor: '#d90429', color: 'white', textDecoration: 'none', borderRadius: '6px', fontWeight: 'bold' }}
        >
          Ver Menú
        </Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '750px', margin: '30px auto', padding: '25px', backgroundColor: '#1a1a1a', borderRadius: '10px', color: 'white' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #333', paddingBottom: '15px' }}>
        <h2>Finalizar Compra (Checkout)</h2>
        <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#ff6600' }}>
          Total a pagar: ${total ? total.toLocaleString('es-CL') : '0'}
        </span>
      </div>

      {error && (
        <div style={{ backgroundColor: 'rgba(217, 4, 41, 0.2)', border: '1px solid #d90429', color: '#ff6b6b', padding: '12px', borderRadius: '6px', marginTop: '15px' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
        <h4 style={{ color: '#aaa', marginBottom: '10px' }}>Información del Cliente</h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
          <div>
            <label style={{ fontSize: '0.9rem' }}>Nombre *</label>
            <input required type="text" name="nombre" value={formData.nombre} onChange={handleChange} style={{ width: '100%', padding: '10px', marginTop: '5px', backgroundColor: '#2a2a2a', border: '1px solid #444', color: 'white', borderRadius: '5px' }} />
          </div>
          <div>
            <label style={{ fontSize: '0.9rem' }}>Apellidos *</label>
            <input required type="text" name="apellidos" value={formData.apellidos} onChange={handleChange} style={{ width: '100%', padding: '10px', marginTop: '5px', backgroundColor: '#2a2a2a', border: '1px solid #444', color: 'white', borderRadius: '5px' }} />
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ fontSize: '0.9rem' }}>Correo Electrónico *</label>
          <input required type="email" name="correo" value={formData.correo} onChange={handleChange} style={{ width: '100%', padding: '10px', marginTop: '5px', backgroundColor: '#2a2a2a', border: '1px solid #444', color: 'white', borderRadius: '5px' }} />
        </div>

        <h4 style={{ color: '#aaa', marginBottom: '10px' }}>Dirección de Entrega</h4>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '15px', marginBottom: '15px' }}>
          <div>
            <label style={{ fontSize: '0.9rem' }}>Calle y Número *</label>
            <input required type="text" name="calle" value={formData.calle} onChange={handleChange} style={{ width: '100%', padding: '10px', marginTop: '5px', backgroundColor: '#2a2a2a', border: '1px solid #444', color: 'white', borderRadius: '5px' }} />
          </div>
          <div>
            <label style={{ fontSize: '0.9rem' }}>Depto / Casa</label>
            <input type="text" name="depto" value={formData.depto} onChange={handleChange} style={{ width: '100%', padding: '10px', marginTop: '5px', backgroundColor: '#2a2a2a', border: '1px solid #444', color: 'white', borderRadius: '5px' }} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
          <div>
            <label style={{ fontSize: '0.9rem' }}>Región</label>
            <input type="text" name="region" value={formData.region} readOnly style={{ width: '100%', padding: '10px', marginTop: '5px', backgroundColor: '#222', border: '1px solid #444', color: '#888', borderRadius: '5px' }} />
          </div>
          <div>
            <label style={{ fontSize: '0.9rem' }}>Comuna *</label>
            <input required type="text" name="comuna" value={formData.comuna} onChange={handleChange} style={{ width: '100%', padding: '10px', marginTop: '5px', backgroundColor: '#2a2a2a', border: '1px solid #444', color: 'white', borderRadius: '5px' }} />
          </div>
        </div>

        <div style={{ marginBottom: '25px' }}>
          <label style={{ fontSize: '0.9rem' }}>Indicaciones de entrega (opcional)</label>
          <textarea name="indicaciones" rows="2" value={formData.indicaciones} onChange={handleChange} style={{ width: '100%', padding: '10px', marginTop: '5px', backgroundColor: '#2a2a2a', border: '1px solid #444', color: 'white', borderRadius: '5px' }}></textarea>
        </div>

        <button
          type="submit"
          disabled={enviando}
          style={{
            width: '100%',
            padding: '15px',
            backgroundColor: enviando ? '#555' : '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '1.1rem',
            fontWeight: 'bold',
            cursor: enviando ? 'not-allowed' : 'pointer'
          }}
        >
          {enviando
            ? 'Procesando compra...'
            : `Confirmar y Pagar $${total ? total.toLocaleString('es-CL') : '0'}`}
        </button>
      </form>
    </div>
  );
}