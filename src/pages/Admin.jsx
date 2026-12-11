import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productoService } from '../services/productoService';
import { boletaService } from '../services/boletaService';
import { usuarioService } from '../services/usuarioService';

const FORM_INICIAL = {
  codigo: '',
  nombre: '',
  descripcion: '',
  categoriaId: '',
  precio: '',
  stock: '',
  stockCritico: '5',
  imagen: '',
};

export function Admin() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [boletas, setBoletas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);

  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const cargarDatos = async () => {
    setCargando(true);
    setError('');

    const [resProd, resCat, resBol, resUsu] = await Promise.allSettled([
      productoService.listar(),
      productoService.listarCategorias(),
      boletaService.listarTodas(),
      usuarioService.listar(),
    ]);

    if (resProd.status === 'fulfilled') {
      setProductos(Array.isArray(resProd.value) ? resProd.value : []);
    } else {
      setError(resProd.reason?.message || 'No se pudieron cargar los productos.');
    }

    if (resCat.status === 'fulfilled') {
      const listaCat = Array.isArray(resCat.value) ? resCat.value : [];
      setCategorias(listaCat);
      if (listaCat.length > 0) {
        setForm((prev) => ({
          ...prev,
          categoriaId: prev.categoriaId || String(listaCat[0].id),
        }));
      }
    }

    if (resBol.status === 'fulfilled') {
      setBoletas(Array.isArray(resBol.value) ? resBol.value : []);
    }

    if (resUsu.status === 'fulfilled') {
      setUsuarios(Array.isArray(resUsu.value) ? resUsu.value : []);
    }

    setCargando(false);
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const obtenerNombreCategoria = (p) => {
    if (p.categoria && typeof p.categoria === 'object' && p.categoria.nombre) {
      return p.categoria.nombre;
    }
    if (typeof p.categoria === 'string' && p.categoria) {
      return p.categoria;
    }
    if (p.categoriaNombre) return p.categoriaNombre;
    const cat = categorias.find((c) => Number(c.id) === Number(p.categoriaId));
    return cat ? cat.nombre : 'Sin categoría';
  };

  const obtenerCategoriaId = (p) => {
    if (p.categoria && typeof p.categoria === 'object' && p.categoria.id) {
      return String(p.categoria.id);
    }
    if (p.categoriaId) return String(p.categoriaId);
    return categorias[0] ? String(categorias[0].id) : '';
  };

  const limpiarFormulario = () => {
    setEditandoId(null);
    setForm({
      ...FORM_INICIAL,
      categoriaId: categorias[0] ? String(categorias[0].id) : '',
    });
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');

    if (!form.nombre.trim() || !form.precio) {
      setError('Nombre y precio son obligatorios.');
      return;
    }

    const imagenLimpia = form.imagen.trim() || '/img/completo.jpg';
    if (imagenLimpia.startsWith('data:image')) {
      setError('Ese link es una imagen en base64 muy larga. Haz clic derecho en la foto de internet y elige "Copiar dirección de la imagen" (debe empezar con https://).');
      return;
    }

    const payload = {
      codigo: form.codigo.trim() || `BU-${Date.now().toString().slice(-4)}`,
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim() || 'Preparación fresca de El Bajón Urbano.',
      precio: Number(form.precio),
      stock: Number(form.stock) || 0,
      stockCritico: Number(form.stockCritico) || 5,
      imagen: imagenLimpia,
      categoriaId: Number(form.categoriaId || (categorias[0]?.id ?? 1)),
    };

    try {
      setGuardando(true);
      if (editandoId) {
        await productoService.actualizar(editandoId, payload);
        setMensaje(`Producto #${editandoId} actualizado correctamente.`);
      } else {
        await productoService.crear(payload);
        setMensaje('Producto creado correctamente en MySQL.');
      }
      limpiarFormulario();
      await cargarDatos();
    } catch (err) {
      setError(err.message || 'Error al guardar el producto.');
    } finally {
      setGuardando(false);
    }
  };

  const handleEditar = (p) => {
    setError('');
    setMensaje('');
    setEditandoId(p.id);
    setForm({
      codigo: p.codigo || '',
      nombre: p.nombre || '',
      descripcion: p.descripcion || '',
      categoriaId: obtenerCategoriaId(p),
      precio: p.precio ?? '',
      stock: p.stock ?? 0,
      stockCritico: p.stockCritico ?? 5,
      imagen: p.imagen || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEliminar = async (id, nombre) => {
    if (!window.confirm(`¿Seguro que deseas eliminar "${nombre}"?`)) return;
    setError('');
    setMensaje('');

    try {
      await productoService.eliminar(id);
      setProductos((prev) => prev.filter((p) => p.id !== id));
      setMensaje(`Producto #${id} eliminado.`);
    } catch (err) {
      setError(err.message || 'No se pudo eliminar el producto (puede tener boletas asociadas).');
    }
  };

  const handleEliminarUsuario = async (id, correo) => {
    if (!window.confirm(`¿Seguro que deseas eliminar al usuario "${correo}"?`)) return;
    setError('');
    setMensaje('');

    try {
      await usuarioService.eliminar(id);
      setUsuarios((prev) => prev.filter((u) => u.id !== id));
      setMensaje(`Usuario #${id} eliminado.`);
    } catch (err) {
      setError(err.message || 'No se pudo eliminar el usuario (puede tener boletas asociadas).');
    }
  };

  const totalVentas = boletas.reduce((acc, b) => acc + Number(b.total || 0), 0);
  const totalStock = productos.reduce((acc, p) => acc + Number(p.stock || 0), 0);

  const inputStyle = {
    width: '100%',
    padding: '8px',
    backgroundColor: '#2a2a2a',
    border: '1px solid #444',
    color: 'white',
    borderRadius: '4px',
    boxSizing: 'border-box',
  };

  return (
    <div style={{ maxWidth: '1050px', margin: '30px auto', padding: '20px', color: 'white' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', borderBottom: '1px solid #333', paddingBottom: '15px' }}>
        <div>
          <h2 style={{ margin: 0, color: '#ff6600' }}>Panel Administrativo - El Bajón Urbano</h2>
          <p style={{ margin: '5px 0 0 0', color: '#888', fontSize: '0.9rem' }}>Gestión de inventario, boletas y usuarios en tiempo real</p>
        </div>
        <Link to="/" style={{ padding: '8px 16px', backgroundColor: '#333', color: 'white', textDecoration: 'none', borderRadius: '5px', fontSize: '0.9rem' }}>
          ← Volver a la Tienda
        </Link>
      </div>

      {/* Tarjetas de Métricas reales */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div style={{ backgroundColor: '#0d6efd', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
          <h4 style={{ margin: 0, fontSize: '0.9rem', opacity: 0.9 }}>Ventas Totales</h4>
          <h2 style={{ margin: '10px 0', fontSize: '2rem' }}>${totalVentas.toLocaleString('es-CL')}</h2>
          <small>{boletas.length} boletas registradas</small>
        </div>
        <div style={{ backgroundColor: '#198754', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
          <h4 style={{ margin: 0, fontSize: '0.9rem', opacity: 0.9 }}>Productos en Menú</h4>
          <h2 style={{ margin: '10px 0', fontSize: '2rem' }}>{productos.length}</h2>
          <small>{totalStock} unidades en inventario</small>
        </div>
        <div style={{ backgroundColor: '#ffc107', color: '#222', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
          <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 'bold' }}>Usuarios Registrados</h4>
          <h2 style={{ margin: '10px 0', fontSize: '2rem' }}>{usuarios.length}</h2>
          <small>Cuentas en sistema</small>
        </div>
      </div>

      {error && (
        <div style={{ backgroundColor: 'rgba(220, 53, 69, 0.2)', border: '1px solid #dc3545', color: '#ff8a93', padding: '12px', borderRadius: '6px', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      {mensaje && (
        <div style={{ backgroundColor: 'rgba(40, 167, 69, 0.2)', border: '1px solid #28a745', color: '#75e696', padding: '12px', borderRadius: '6px', marginBottom: '20px' }}>
          {mensaje}
        </div>
      )}

      {/* Formulario Crear / Editar Producto */}
      <div style={{ backgroundColor: '#1a1a1a', padding: '20px', borderRadius: '8px', marginBottom: '30px' }}>
        <h4 style={{ margin: '0 0 15px 0', color: '#ff6600' }}>
          {editandoId ? `Editando Producto #${editandoId}` : 'Agregar Nuevo Producto al Catálogo'}
        </h4>
        <form onSubmit={handleGuardar} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px', alignItems: 'end' }}>
          <div>
            <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '5px' }}>Código (opcional)</label>
            <input
              type="text"
              placeholder="Ej: MECH-01"
              value={form.codigo}
              onChange={(e) => setForm({ ...form, codigo: e.target.value })}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '5px' }}>Nombre *</label>
            <input
              type="text"
              placeholder="Ej: Mechada Queso"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              required
              style={inputStyle}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '5px' }}>Categoría</label>
            <select
              value={form.categoriaId}
              onChange={(e) => setForm({ ...form, categoriaId: e.target.value })}
              style={inputStyle}
            >
              {categorias.length === 0 ? (
                <option value="">Sin categorías</option>
              ) : (
                categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '5px' }}>Precio ($) *</label>
            <input
              type="number"
              min="0"
              placeholder="Ej: 6500"
              value={form.precio}
              onChange={(e) => setForm({ ...form, precio: e.target.value })}
              required
              style={inputStyle}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '5px' }}>Stock *</label>
            <input
              type="number"
              min="0"
              placeholder="Ej: 20"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              required
              style={inputStyle}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '5px' }}>Stock Crítico</label>
            <input
              type="number"
              min="0"
              placeholder="Ej: 5"
              value={form.stockCritico}
              onChange={(e) => setForm({ ...form, stockCritico: e.target.value })}
              style={inputStyle}
            />
          </div>

          <div style={{ gridColumn: 'span 2' }}>
            <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '5px' }}>Descripción</label>
            <input
              type="text"
              placeholder="Ej: Pan amasado, carne mechada y queso fundido"
              value={form.descripcion}
              onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
              style={inputStyle}
            />
          </div>

          <div style={{ gridColumn: 'span 2' }}>
            <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '5px' }}>
              URL de Imagen (link https:// de internet o /img/.jpg)
            </label>
            <input
              type="text"
              placeholder="https://ejemplo.com/mechada.jpg"
              value={form.imagen}
              onChange={(e) => setForm({ ...form, imagen: e.target.value })}
              style={inputStyle}
            />
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="submit"
              disabled={guardando}
              style={{ flex: 1, padding: '9px 14px', backgroundColor: editandoId ? '#0d6efd' : '#28a745', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: guardando ? 'not-allowed' : 'pointer' }}
            >
              {guardando ? 'Guardando...' : editandoId ? 'Actualizar' : '+ Guardar'}
            </button>
            {editandoId && (
              <button
                type="button"
                onClick={limpiarFormulario}
                style={{ padding: '9px 12px', backgroundColor: '#555', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
              >
                Cancelar
              </button>
            )}
          </div>
        </form>

        {form.imagen.trim() && (
          <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '0.8rem', color: '#aaa' }}>Vista previa:</span>
            <img
              src={form.imagen.trim()}
              alt="Vista previa"
              style={{ width: '64px', height: '64px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #444' }}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              onLoad={(e) => {
                e.currentTarget.style.display = 'block';
              }}
            />
          </div>
        )}
      </div>

      <div style={{ backgroundColor: '#1a1a1a', padding: '20px', borderRadius: '8px', marginBottom: '30px', overflowX: 'auto' }}>
        <h4 style={{ margin: '0 0 15px 0' }}>Inventario de Productos</h4>
        {cargando ? (
          <p style={{ color: '#aaa' }}>Cargando inventario...</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #444', color: '#888', fontSize: '0.9rem' }}>
                <th style={{ padding: '10px' }}>ID</th>
                <th style={{ padding: '10px' }}>Producto</th>
                <th style={{ padding: '10px' }}>Categoría</th>
                <th style={{ padding: '10px' }}>Precio</th>
                <th style={{ padding: '10px' }}>Stock</th>
                <th style={{ padding: '10px', textAlign: 'center' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productos.map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid #2a2a2a' }}>
                  <td style={{ padding: '12px 10px', color: '#888' }}>#{p.id}</td>
                  <td style={{ padding: '12px 10px', fontWeight: 'bold' }}>{p.nombre}</td>
                  <td style={{ padding: '12px 10px' }}>
                    <span style={{ backgroundColor: '#333', padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem' }}>
                      {obtenerNombreCategoria(p)}
                    </span>
                  </td>
                  <td style={{ padding: '12px 10px', color: '#ff6600' }}>${Number(p.precio || 0).toLocaleString('es-CL')}</td>
                  <td style={{ padding: '12px 10px', color: Number(p.stock) <= Number(p.stockCritico ?? 5) ? '#ff6b6b' : 'white' }}>
                    {p.stock} un.
                  </td>
                  <td style={{ padding: '12px 10px', textAlign: 'center', display: 'flex', gap: '8px', justifyContent: 'center' }}>
                    <button
                      onClick={() => handleEditar(p)}
                      style={{ backgroundColor: '#0d6efd', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleEliminar(p.id, p.nombre)}
                      style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div style={{ backgroundColor: '#1a1a1a', padding: '20px', borderRadius: '8px', marginBottom: '30px', overflowX: 'auto' }}>
        <h4 style={{ margin: '0 0 15px 0', color: '#ff6600' }}>Últimas Boletas / Pedidos</h4>
        {boletas.length === 0 ? (
          <p style={{ color: '#888', margin: 0 }}>Aún no hay boletas registradas.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #444', color: '#888', fontSize: '0.9rem' }}>
                <th style={{ padding: '10px' }}>Boleta</th>
                <th style={{ padding: '10px' }}>Fecha</th>
                <th style={{ padding: '10px' }}>Cliente / Dirección</th>
                <th style={{ padding: '10px' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {boletas.map((b) => (
                <tr key={b.id} style={{ borderBottom: '1px solid #2a2a2a' }}>
                  <td style={{ padding: '12px 10px', color: '#888' }}>#{b.id}</td>
                  <td style={{ padding: '12px 10px', fontSize: '0.9rem' }}>
                    {b.fecha ? new Date(b.fecha).toLocaleString('es-CL') : '—'}
                  </td>
                  <td style={{ padding: '12px 10px', fontSize: '0.9rem' }}>
                    {b.usuario?.nombre || b.clienteNombre ? (
                      <strong>{b.usuario?.nombre || b.clienteNombre} — </strong>
                    ) : null}
                    {b.direccionEntrega || 'Sin dirección'}
                  </td>
                  <td style={{ padding: '12px 10px', color: '#28a745', fontWeight: 'bold' }}>
                    ${Number(b.total || 0).toLocaleString('es-CL')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div style={{ backgroundColor: '#1a1a1a', padding: '20px', borderRadius: '8px', overflowX: 'auto' }}>
        <h4 style={{ margin: '0 0 15px 0', color: '#ffc107' }}>Usuarios Registrados</h4>
        {usuarios.length === 0 ? (
          <p style={{ color: '#888', margin: 0 }}>No hay usuarios disponibles.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #444', color: '#888', fontSize: '0.9rem' }}>
                <th style={{ padding: '10px' }}>ID</th>
                <th style={{ padding: '10px' }}>Nombre</th>
                <th style={{ padding: '10px' }}>Correo</th>
                <th style={{ padding: '10px' }}>Rol</th>
                <th style={{ padding: '10px', textAlign: 'center' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => {
                const correo = u.correo || u.email || '—';
                const rol = u.rol || u.role || 'CLIENTE';
                return (
                  <tr key={u.id} style={{ borderBottom: '1px solid #2a2a2a' }}>
                    <td style={{ padding: '12px 10px', color: '#888' }}>#{u.id}</td>
                    <td style={{ padding: '12px 10px', fontWeight: 'bold' }}>
                      {u.nombre || 'Sin nombre'} {u.apellido || u.apellidos || ''}
                    </td>
                    <td style={{ padding: '12px 10px', fontSize: '0.9rem' }}>{correo}</td>
                    <td style={{ padding: '12px 10px' }}>
                      <span style={{ backgroundColor: String(rol).includes('ADMIN') ? '#0d6efd' : '#333', padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem' }}>
                        {rol}
                      </span>
                    </td>
                    <td style={{ padding: '12px 10px', textAlign: 'center' }}>
                      <button
                        onClick={() => handleEliminarUsuario(u.id, correo)}
                        style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}