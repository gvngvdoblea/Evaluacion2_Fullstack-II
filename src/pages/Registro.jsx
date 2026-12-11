import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function validarRut(rutCompleto) {
  const limpio = rutCompleto.replace(/[.\-\s]/g, '').toUpperCase();
  if (!/^\d{7,8}[0-9K]$/.test(limpio)) return false;

  const cuerpo = limpio.slice(0, -1);
  const dvIngresado = limpio.slice(-1);

  let suma = 0;
  let multiplicador = 2;

  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += parseInt(cuerpo[i], 10) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }

  const resto = 11 - (suma % 11);
  const dvEsperado = resto === 11 ? '0' : resto === 10 ? 'K' : String(resto);

  return dvIngresado === dvEsperado;
}

export function Registro() {
  const [form, setForm] = useState({
    run: '',
    nombre: '',
    apellidos: '',
    correo: '',
    password: '',
    fechaNacimiento: '',
    region: 'Región Metropolitana',
    comuna: 'Maipú',
    direccion: '',
  });
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);

  const navigate = useNavigate();
  const { register } = useAuth();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegistro = async (e) => {
    e.preventDefault();
    setMensaje('');

    if (!form.run || !form.nombre || !form.apellidos || !form.correo || !form.password || !form.direccion) {
      setMensaje('Por favor completa todos los campos obligatorios.');
      return;
    }

    if (!validarRut(form.run)) {
      setMensaje('El RUN ingresado no es válido.');
      return;
    }

    if (form.password.length < 6) {
      setMensaje('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    const runLimpio = form.run.replace(/[.\-\s]/g, '').toUpperCase();

    try {
      setCargando(true);
      await register({
        ...form,
        run: runLimpio,
        nombre: form.nombre.trim(),
        apellidos: form.apellidos.trim(),
        correo: form.correo.trim(),
        direccion: form.direccion.trim(),
      });
      navigate('/');
    } catch (err) {
      setMensaje(err.message || 'No se pudo completar el registro. Revisa los datos.');
    } finally {
      setCargando(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '11px',
    backgroundColor: '#2a2a2a',
    border: '1px solid #444',
    borderRadius: '6px',
    color: 'white',
    fontSize: '0.92rem',
    outline: 'none',
    boxSizing: 'border-box',
  };

  const labelStyle = {
    display: 'block',
    fontSize: '0.85rem',
    color: '#ccc',
    marginBottom: '6px',
  };

  return (
    <div style={{ minHeight: '70vh', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' }}>
      <div style={{
        maxWidth: '520px',
        width: '100%',
        backgroundColor: '#1e1e1e',
        borderRadius: '12px',
        padding: '35px',
        color: 'white',
        border: '1px solid #333',
        boxShadow: '0 8px 24px rgba(0,0,0,0.5)'
      }}>
        <h2 style={{ textAlign: 'center', marginBottom: '8px', fontSize: '1.8rem' }}>Crear Cuenta</h2>
        <p style={{ textAlign: 'center', color: '#888', fontSize: '0.9rem', marginBottom: '25px' }}>
          Únete a El Bajón Urbano
        </p>

        {mensaje && (
          <div style={{ backgroundColor: 'rgba(217, 4, 41, 0.2)', border: '1px solid #d90429', color: '#ff6b6b', padding: '10px', borderRadius: '6px', marginBottom: '15px', fontSize: '0.85rem', textAlign: 'center' }}>
            {mensaje}
          </div>
        )}

        <form onSubmit={handleRegistro} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={labelStyle}>RUN</label>
              <input
                type="text"
                name="run"
                placeholder="Ej: 20534686-4"
                value={form.run}
                onChange={handleChange}
                required
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Fecha de Nacimiento</label>
              <input
                type="date"
                name="fechaNacimiento"
                value={form.fechaNacimiento}
                onChange={handleChange}
                style={inputStyle}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={labelStyle}>Nombre</label>
              <input
                type="text"
                name="nombre"
                placeholder="Ej: Juan"
                value={form.nombre}
                onChange={handleChange}
                required
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Apellidos</label>
              <input
                type="text"
                name="apellidos"
                placeholder="Ej: Pérez Soto"
                value={form.apellidos}
                onChange={handleChange}
                required
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Correo Electrónico</label>
            <input
              type="email"
              name="correo"
              placeholder="ejemplo@correo.cl"
              value={form.correo}
              onChange={handleChange}
              required
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Contraseña</label>
            <input
              type="password"
              name="password"
              placeholder="Mínimo 6 caracteres"
              value={form.password}
              onChange={handleChange}
              required
              style={inputStyle}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={labelStyle}>Región</label>
              <input
                type="text"
                name="region"
                value={form.region}
                onChange={handleChange}
                required
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Comuna</label>
              <input
                type="text"
                name="comuna"
                value={form.comuna}
                onChange={handleChange}
                required
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Dirección de Entrega</label>
            <input
              type="text"
              name="direccion"
              placeholder="Ej: Av. Pajaritos 1234"
              value={form.direccion}
              onChange={handleChange}
              required
              style={inputStyle}
            />
          </div>

          <button
            type="submit"
            disabled={cargando}
            style={{
              width: '100%',
              padding: '14px',
              backgroundColor: '#d90429',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontWeight: 'bold',
              fontSize: '1rem',
              cursor: cargando ? 'not-allowed' : 'pointer',
              opacity: cargando ? 0.7 : 1,
              marginTop: '8px',
              transition: 'opacity 0.2s'
            }}
          >
            {cargando ? 'Creando cuenta...' : 'Registrarse'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.85rem', color: '#888' }}>
          ¿Ya tienes una cuenta?{' '}
          <Link to="/login" style={{ color: '#d90429', textDecoration: 'none', fontWeight: 'bold' }}>
            Inicia sesión aquí
          </Link>
        </p>
      </div>
    </div>
  );
}