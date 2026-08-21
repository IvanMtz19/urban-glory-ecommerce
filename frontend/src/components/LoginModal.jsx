import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const API = import.meta.env.VITE_API_URL || '/api';

export default function LoginModal({ onAuth, onClose }) {
  const [mode,    setMode]   = useState('login'); // 'login' | 'register'
  const [form,    setForm]   = useState({ name: '', email: '', password: '' });
  const [error,   setError]  = useState('');
  const [loading, setLoading]= useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
    const body = mode === 'login'
      ? { email: form.email, password: form.password }
      : { name: form.name, email: form.email, password: form.password };

    try {
      const res  = await fetch(`${API}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error desconocido');

      // Persist token in localStorage
      localStorage.setItem('ug_token', data.token);
      localStorage.setItem('ug_user', JSON.stringify(data.user));
      onAuth(data.user, data.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div className="modal-overlay"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}>
        <motion.div className="modal-box glass"
          initial={{ opacity: 0, y: 40, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 40, scale: 0.97 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          onClick={e => e.stopPropagation()}>

          <button className="modal-close" onClick={onClose}>✕</button>

          <div className="modal-logo">URBAN GLORY</div>
          <h2 className="modal-title">
            {mode === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta'}
          </h2>

          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="auth-field">
                <label>NOMBRE</label>
                <input required placeholder="Tu nombre" value={form.name}
                  onChange={e => setForm({...form, name: e.target.value})} />
              </div>
            )}
            <div className="auth-field">
              <label>EMAIL</label>
              <input required type="email" placeholder="correo@ejemplo.com" value={form.email}
                onChange={e => setForm({...form, email: e.target.value})} />
            </div>
            <div className="auth-field">
              <label>CONTRASEÑA</label>
              <input required type="password" placeholder="••••••••" value={form.password}
                onChange={e => setForm({...form, password: e.target.value})} />
            </div>

            {error && <div className="auth-error">{error}</div>}

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? 'PROCESANDO...' : mode === 'login' ? 'ENTRAR' : 'CREAR CUENTA'}
            </button>
          </form>

          <div className="auth-switch">
            {mode === 'login' ? (
              <>¿Sin cuenta? <button onClick={() => { setMode('register'); setError(''); }}>Regístrate</button></>
            ) : (
              <>¿Ya tienes cuenta? <button onClick={() => { setMode('login'); setError(''); }}>Inicia sesión</button></>
            )}
          </div>

          <div className="auth-demo">
            <p className="demo-label">CUENTAS DE PRUEBA</p>
            <button className="demo-btn" onClick={() => setForm({ name:'', email:'admin@urbanglory.com', password:'admin123' })}>
              admin@urbanglory.com / admin123
            </button>
            <button className="demo-btn" onClick={() => setForm({ name:'', email:'cliente@urbanglory.com', password:'cliente123' })}>
              cliente@urbanglory.com / cliente123
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
