import { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial, Float, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';

/* ─── 3D: Particles ─────────────────────────────────────────────────────── */
function Particles() {
  const ref = useRef();
  const positions = new Float32Array(700 * 3);
  for (let i = 0; i < 700; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 16;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 12;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2;
  }
  useFrame((s) => {
    ref.current.rotation.y = s.clock.elapsedTime * 0.015;
    ref.current.rotation.x = Math.sin(s.clock.elapsedTime * 0.008) * 0.12;
  });
  return (
    <Points ref={ref} positions={positions} frustumCulled={false}>
      <PointMaterial transparent color="#D7FF4F" size={0.014} sizeAttenuation opacity={0.5} depthWrite={false} />
    </Points>
  );
}

/* ─── 3D: Spinning rings ────────────────────────────────────────────────── */
function Rings() {
  const r1 = useRef(), r2 = useRef();
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    r1.current.rotation.x = t * 0.3;
    r1.current.rotation.y = t * 0.18;
    r2.current.rotation.y = -t * 0.22;
    r2.current.rotation.z = t * 0.15;
  });
  return (
    <group position={[3.5, 1, -4]}>
      <mesh ref={r1}>
        <torusGeometry args={[1.1, 0.016, 16, 80]} />
        <meshStandardMaterial color="#D7FF4F" emissive="#D7FF4F" emissiveIntensity={0.9} transparent opacity={0.5} />
      </mesh>
      <mesh ref={r2}>
        <torusGeometry args={[0.72, 0.012, 16, 80]} />
        <meshStandardMaterial color="#9FFFE0" emissive="#9FFFE0" emissiveIntensity={0.8} transparent opacity={0.45} />
      </mesh>
    </group>
  );
}

/* ─── 3D: Orb ───────────────────────────────────────────────────────────── */
function Orb() {
  const mesh = useRef();
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    if (mesh.current?.material) mesh.current.material.emissiveIntensity = 0.6 + Math.sin(t * 0.9) * 0.35;
    if (mesh.current) mesh.current.scale.setScalar(1 + Math.sin(t * 1.3) * 0.05);
  });
  return (
    <Float speed={1.6} floatIntensity={0.6}>
      <mesh ref={mesh} position={[-3.5, -1.5, -3]}>
        <sphereGeometry args={[0.55, 32, 32]} />
        <MeshDistortMaterial color="#9FFFE0" emissive="#9FFFE0" emissiveIntensity={0.7} distort={0.4} speed={2.2} transparent opacity={0.2} />
      </mesh>
    </Float>
  );
}

/* ─── 3D: Floating geo ──────────────────────────────────────────────────── */
function Geo() {
  const m = useRef();
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    m.current.rotation.x = t * 0.28;
    m.current.rotation.y = t * 0.38;
    m.current.position.y = -0.5 + Math.sin(t * 0.5) * 0.4;
  });
  return (
    <mesh ref={m} position={[-4, 2, -5]}>
      <icosahedronGeometry args={[0.5, 0]} />
      <meshStandardMaterial color="#D7FF4F" emissive="#D7FF4F" emissiveIntensity={0.5} transparent opacity={0.4} wireframe />
    </mesh>
  );
}

/* ─── Scene ─────────────────────────────────────────────────────────────── */
function Scene() {
  return (
    <>
      <ambientLight intensity={0.06} />
      <pointLight position={[0, 5, 0]} color="#D7FF4F" intensity={1.0} />
      <pointLight position={[-5, -3, -2]} color="#9FFFE0" intensity={0.5} />
      <Particles />
      <Rings />
      <Orb />
      <Geo />
    </>
  );
}

/* ─── Styles ─────────────────────────────────────────────────────────────── */
const S = {
  page: { minHeight:'100vh', background:'#070807', display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem', fontFamily:"'Inter',system-ui,sans-serif", position:'relative', overflow:'hidden' },
  canvas: { position:'absolute', inset:0, zIndex:0 },
  card: { position:'relative', zIndex:1, background:'rgba(10,13,11,0.82)', backdropFilter:'blur(22px)', WebkitBackdropFilter:'blur(22px)', border:'1px solid rgba(215,255,79,0.12)', borderRadius:'10px', padding:'2.5rem', width:'100%', maxWidth:420, boxShadow:'0 30px 80px rgba(0,0,0,0.6), 0 0 0 0.5px rgba(215,255,79,0.06)' },
  topLine: { position:'absolute', top:0, left:0, right:0, height:'1px', background:'linear-gradient(90deg,transparent,rgba(215,255,79,0.35),transparent)', borderRadius:'10px 10px 0 0' },
  logo: { textAlign:'center', marginBottom:'2rem' },
  logoImg: { width:54, height:54, borderRadius:'12px', objectFit:'cover', border:'1px solid rgba(215,255,79,0.22)', display:'block', margin:'0 auto 0.75rem', boxShadow:'0 0 22px rgba(215,255,79,0.15)' },
  title: { color:'#F1F0E8', fontSize:'1.15rem', fontWeight:700, margin:0 },
  sub: { color:'rgba(241,240,232,0.38)', fontSize:'0.82rem', marginTop:'0.3rem' },
  errBox: { background:'rgba(239,68,68,0.09)', border:'1px solid rgba(239,68,68,0.28)', borderRadius:'5px', padding:'0.75rem 1rem', marginBottom:'1.25rem', color:'#fca5a5', fontSize:'0.84rem' },
  form: { display:'flex', flexDirection:'column', gap:'1.1rem' },
  group: { display:'flex', flexDirection:'column', gap:'0.4rem' },
  label: { fontSize:'0.72rem', fontWeight:700, color:'rgba(215,255,79,0.6)', letterSpacing:'0.1em', textTransform:'uppercase' },
  input: { width:'100%', padding:'0.75rem 0.95rem', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'4px', fontSize:'0.9rem', color:'#F1F0E8', outline:'none', fontFamily:'inherit', transition:'border-color 0.2s, box-shadow 0.2s', boxSizing:'border-box' },
  inputFocus: { borderColor:'rgba(215,255,79,0.45)', boxShadow:'0 0 0 3px rgba(215,255,79,0.08)' },
  inputErr: { borderColor:'rgba(239,68,68,0.5)' },
  fieldErr: { color:'#fca5a5', fontSize:'0.76rem' },
  btn: { width:'100%', padding:'0.875rem', background:'#D7FF4F', color:'#070807', border:'none', borderRadius:'4px', fontSize:'0.875rem', fontWeight:800, letterSpacing:'0.04em', cursor:'pointer', marginTop:'0.25rem', transition:'all 0.18s', fontFamily:'inherit', boxShadow:'0 6px 24px rgba(215,255,79,0.25)' },
  divider: { borderTop:'1px solid rgba(255,255,255,0.06)', margin:'1.5rem 0' },
  footer: { textAlign:'center', fontSize:'0.84rem', color:'rgba(241,240,232,0.38)' },
  link: { color:'#D7FF4F', fontWeight:600, textDecoration:'none' },
};

export default function LoginPage() {
  const { login, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email:'', password:'' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [focus, setFocus] = useState('');

  // Clear any stale session so user must re-enter credentials
  useEffect(() => { if (isAuthenticated) logout(); }, []);

  const onChange = (e) => {
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));
    setErrors(p => ({ ...p, [e.target.name]: '' }));
    setApiError('');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.email) errs.email = 'Email is required.';
    if (!form.password) errs.password = 'Password is required.';
    if (Object.keys(errs).length) return setErrors(errs);
    setLoading(true);
    try {
      const { user } = await login(form);
      navigate(user.role === 'student' ? '/student/dashboard' : '/mentor/dashboard', { replace: true });
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) setErrors(data.errors);
      else setApiError(data?.message || 'Invalid credentials. Please try again.');
    } finally { setLoading(false); }
  };

  const inputStyle = (field) => ({
    ...S.input,
    ...(focus === field ? S.inputFocus : {}),
    ...(errors[field] ? S.inputErr : {}),
  });

  return (
    <div style={S.page}>
      {/* 3D Background */}
      <div style={S.canvas}>
        <Canvas camera={{ position:[0,0,5], fov:65 }} dpr={[1,1.5]} gl={{ alpha:true, antialias:true }} style={{ background:'transparent', width:'100%', height:'100%' }}>
          <Scene />
        </Canvas>
      </div>

      {/* Card */}
      <div style={S.card}>
        <div style={S.topLine} />

        <div style={S.logo}>
          <Link to="/"><img src="/logo.png" alt="MentorLink" style={S.logoImg} /></Link>
          <p style={S.title}>Welcome back</p>
          <p style={S.sub}>Sign in to your MentorLink account</p>
        </div>

        {apiError && <div style={S.errBox}>{apiError}</div>}

        <form onSubmit={onSubmit} style={S.form} noValidate>
          <div style={S.group}>
            <label style={S.label}>Email address</label>
            <input id="login-email" name="email" type="email" placeholder="you@example.com"
              value={form.email} onChange={onChange}
              onFocus={() => setFocus('email')} onBlur={() => setFocus('')}
              style={inputStyle('email')} autoComplete="email" />
            {errors.email && <span style={S.fieldErr}>{errors.email}</span>}
          </div>

          <div style={S.group}>
            <label style={S.label}>Password</label>
            <input id="login-password" name="password" type="password" placeholder="Enter your password"
              value={form.password} onChange={onChange}
              onFocus={() => setFocus('password')} onBlur={() => setFocus('')}
              style={inputStyle('password')} autoComplete="current-password" />
            {errors.password && <span style={S.fieldErr}>{errors.password}</span>}
          </div>

          <button id="login-submit" type="submit" disabled={loading}
            style={{ ...S.btn, ...(loading ? { opacity:0.65, cursor:'not-allowed' } : {}) }}
            onMouseEnter={e => { if (!loading) { e.target.style.background='#e5ff73'; e.target.style.transform='translateY(-1px)'; e.target.style.boxShadow='0 10px 32px rgba(215,255,79,0.4)'; }}}
            onMouseLeave={e => { e.target.style.background='#D7FF4F'; e.target.style.transform='translateY(0)'; e.target.style.boxShadow='0 6px 24px rgba(215,255,79,0.25)'; }}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <hr style={S.divider} />
        <p style={S.footer}>
          Don&apos;t have an account?{' '}
          <Link to="/register" style={S.link}>Create account</Link>
        </p>
      </div>
    </div>
  );
}
