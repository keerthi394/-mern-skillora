import { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import { useAuth } from '../../context/AuthContext';
import { requestAPI, sessionAPI } from '../../services/api';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial, Float, MeshDistortMaterial, MeshWobbleMaterial } from '@react-three/drei';
import * as THREE from 'three';

/* ─── 3D Mentor Banner ───────────────────────────────────────────────────── */
function MBannerParticles() {
  const ref = useRef();
  const positions = useMemo(() => {
    const arr = new Float32Array(300 * 3);
    for (let i = 0; i < 300; i++) {
      arr[i*3] = (Math.random()-0.5)*14; arr[i*3+1] = (Math.random()-0.5)*5; arr[i*3+2] = (Math.random()-0.5)*6-2;
    }
    return arr;
  }, []);
  useFrame((s) => { ref.current.rotation.y = s.clock.elapsedTime * 0.016; });
  return (
    <Points ref={ref} positions={positions} frustumCulled={false}>
      <PointMaterial transparent color="#f59e0b" size={0.016} sizeAttenuation opacity={0.45} depthWrite={false} />
    </Points>
  );
}

function MBannerRing() {
  const r1 = useRef(), r2 = useRef();
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    r1.current.rotation.x = t * 0.28; r1.current.rotation.y = t * 0.16;
    r2.current.rotation.y = -t * 0.2; r2.current.rotation.z = t * 0.13;
  });
  return (
    <group position={[3.8, 0.3, -2.5]}>
      <mesh ref={r1}><torusGeometry args={[1.1, 0.018, 16, 80]} /><meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={1.0} transparent opacity={0.55} /></mesh>
      <mesh ref={r2}><torusGeometry args={[0.7, 0.013, 16, 80]} /><meshStandardMaterial color="#D7FF4F" emissive="#D7FF4F" emissiveIntensity={0.8} transparent opacity={0.45} /></mesh>
    </group>
  );
}

function MBannerOrb() {
  const m = useRef();
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    if (m.current?.material) m.current.material.emissiveIntensity = 0.6 + Math.sin(t * 0.85) * 0.35;
    if (m.current) m.current.scale.setScalar(1 + Math.sin(t * 1.2) * 0.06);
  });
  return (
    <Float speed={1.4} floatIntensity={0.5}>
      <mesh ref={m} position={[-3.5, 0.2, -3]}>
        <sphereGeometry args={[0.48, 32, 32]} />
        <MeshDistortMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.7} distort={0.38} speed={2} transparent opacity={0.2} />
      </mesh>
    </Float>
  );
}

function MBannerDodec() {
  const m = useRef();
  useFrame((s) => {
    m.current.rotation.x = s.clock.elapsedTime * 0.22;
    m.current.rotation.y = s.clock.elapsedTime * 0.32;
  });
  return (
    <mesh ref={m} position={[0, 0.4, -3.5]}>
      <dodecahedronGeometry args={[0.38, 0]} />
      <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.55} transparent opacity={0.4} wireframe />
    </mesh>
  );
}

function MentorDashboardBanner({ name }) {
  return (
    <div style={{ position:'relative', width:'100%', height:160, borderRadius:14, overflow:'hidden', marginBottom:'1.5rem', background:'linear-gradient(135deg,#1a1000 0%,#120c00 60%,#0c0c07 100%)', border:'1px solid rgba(245,158,11,0.15)' }}>
      <div style={{ position:'absolute', inset:0 }}>
        <Canvas camera={{ position:[0,0,5], fov:60 }} dpr={[1,1.5]} gl={{ alpha:true, antialias:true }} style={{ background:'transparent' }}>
          <ambientLight intensity={0.05} />
          <pointLight position={[0,3,0]} color="#f59e0b" intensity={1.0} />
          <pointLight position={[-4,-2,-2]} color="#D7FF4F" intensity={0.4} />
          <MBannerParticles /><MBannerRing /><MBannerOrb /><MBannerDodec />
        </Canvas>
      </div>
      <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', justifyContent:'center', padding:'0 2rem', pointerEvents:'none', background:'linear-gradient(90deg,rgba(7,5,0,0.75) 0%,transparent 70%)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6 }}>
          <span style={{ width:8, height:8, borderRadius:'50%', background:'#f59e0b', animation:'pulse-dot 2s infinite', flexShrink:0 }} />
          <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.65rem', color:'rgba(245,158,11,0.65)', letterSpacing:'0.15em', textTransform:'uppercase', fontWeight:600 }}>Mentor Dashboard</span>
        </div>
        <h1 style={{ fontWeight:800, color:'#F1F0E8', fontSize:'1.65rem', margin:0, textShadow:'0 2px 20px rgba(0,0,0,0.8)' }}>
          Hey, {name} 🏆
        </h1>
        <p style={{ color:'rgba(241,240,232,0.5)', fontSize:'0.85rem', margin:'4px 0 0', textShadow:'0 1px 10px rgba(0,0,0,0.9)' }}>Your mentorship dashboard — students are waiting!</p>
      </div>
    </div>
  );
}

/* ─── count-up ─── */
function useCountUp(target, ms = 900) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!target) return;
    let v = 0, step = Math.ceil(target / (ms / 16));
    const t = setInterval(() => { v += step; if (v >= target) { setN(target); clearInterval(t); } else setN(v); }, 16);
    return () => clearInterval(t);
  }, [target]);
  return n;
}

/* ─── Stat Card ─── */
function StatCard({ icon, label, value, color, delay = 0 }) {
  const [show, setShow] = useState(false);
  const n = useCountUp(show ? value : 0);
  useEffect(() => { const t = setTimeout(() => setShow(true), delay); return () => clearTimeout(t); }, [delay]);
  return (
    <div style={{
      background: 'white', borderRadius: 14, padding: '1.25rem',
      border: `1px solid ${color}22`, boxShadow: `0 4px 20px ${color}0f`,
      display: 'flex', alignItems: 'center', gap: '1rem',
      opacity: show ? 1 : 0, transform: show ? 'translateY(0)' : 'translateY(18px)',
      transition: `opacity .5s ${delay}ms cubic-bezier(.22,1,.36,1), transform .5s ${delay}ms cubic-bezier(.22,1,.36,1)`,
    }}>
      <div style={{ width: 50, height: 50, borderRadius: 12, background: `${color}15`, border: `1px solid ${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', flexShrink: 0 }}>{icon}</div>
      <div>
        <div style={{ fontSize: '1.75rem', fontWeight: 800, color, lineHeight: 1 }}>{n}</div>
        <div style={{ color: '#64748b', fontSize: '0.76rem', marginTop: 3, fontWeight: 500 }}>{label}</div>
      </div>
    </div>
  );
}

/* ─── Stars ─── */
function Stars({ r }) {
  return <span>{[1,2,3,4,5].map(i => <span key={i} style={{ color: i<=Math.round(r)?'#f59e0b':'#e2e8f0', fontSize:'1rem' }}>★</span>)}</span>;
}

/* ─── Progress ─── */
function Progress({ user }) {
  const fields = ['bio','education','expertise','experience','availability','profilePhoto'];
  const filled = fields.filter(f => Array.isArray(user[f]) ? user[f].length > 0 : !!user[f]).length;
  const pct = Math.round((filled / fields.length) * 100);
  const [w, setW] = useState(0);
  useEffect(() => { setTimeout(() => setW(pct), 400); }, [pct]);
  return (
    <div className="card" style={{ animation: 'fu .5s ease .25s both' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontWeight: 700, color: '#1e3a5f' }}>Profile Completion</span>
        <span style={{ fontWeight: 800, color: pct === 100 ? '#10b981' : '#f59e0b' }}>{pct}%</span>
      </div>
      <div style={{ height: 7, background: '#f1f5f9', borderRadius: 999, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${w}%`, borderRadius: 999, transition: 'width 1s cubic-bezier(.22,1,.36,1)', background: 'linear-gradient(90deg,#f59e0b,#D7FF4F)' }} />
      </div>
      {pct < 100 && <Link to="/mentor/profile" style={{ display: 'block', marginTop: 10, fontSize: '0.82rem', color: '#2ec4a1', fontWeight: 600, textDecoration: 'none' }}>Complete profile to receive more student requests →</Link>}
    </div>
  );
}

/* ─── Mock student messages ─── */
const MOCK_MSGS = [
  { id: 1, from: 'Arjun Nair',   avatar: 'A', time: '1h ago',  text: 'Thank you for the session yesterday! I implemented the concepts and it\'s working now.', color: '#3b82f6' },
  { id: 2, from: 'Kavya Reddy',  avatar: 'K', time: '3h ago',  text: 'Can we reschedule our Friday session to Saturday morning? I have an exam.', color: '#8b5cf6' },
  { id: 3, from: 'Rohan Gupta',  avatar: 'R', time: '1d ago',  text: 'I\'ve uploaded my project to GitHub. Could you review the code when you get a chance?', color: '#10b981' },
];

/* ─── Mock incoming requests ─── */
const MOCK_REQS = [
  { id: 1, student: 'Arjun Nair',  goal: 'Become a full-stack developer', skills: ['React','Node.js'], avatar: 'A', color: '#3b82f6' },
  { id: 2, student: 'Kavya Reddy', goal: 'Land a data analyst role at fintech', skills: ['Python','SQL'], avatar: 'K', color: '#8b5cf6' },
  { id: 3, student: 'Rohan Gupta', goal: 'Transition to frontend development', skills: ['React','CSS'], avatar: 'R', color: '#10b981' },
];

const MENTOR_BOOKS = [
  { icon: '🎯', title: 'The Coaching Habit', author: 'Michael Bungay Stanier', tag: 'Coaching', color: '#f59e0b' },
  { icon: '🤝', title: 'Radical Candor', author: 'Kim Scott', tag: 'Leadership', color: '#8b5cf6' },
  { icon: '📖', title: 'Pair Programming Handbook', author: 'Laurie Williams', tag: 'Engineering', color: '#3b82f6' },
  { icon: '💡', title: 'The Mentor\'s Guide', author: 'Lois J. Zachary', tag: 'Mentoring', color: '#10b981' },
];

function Section({ title, link, linkLabel, delay = 0, badge, children }) {
  return (
    <div style={{ animation: `fu .45s ease ${delay}ms both` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <h2 style={{ fontWeight: 700, color: '#1e3a5f', fontSize: '1.05rem' }}>{title}</h2>
          {badge != null && <span style={{ background: '#ef444415', color: '#ef4444', borderRadius: 999, padding: '0.1rem 0.5rem', fontSize: '0.72rem', fontWeight: 700 }}>{badge}</span>}
        </div>
        {link && <Link to={link} style={{ fontSize: '0.82rem', color: '#2ec4a1', textDecoration: 'none', fontWeight: 600 }}>{linkLabel || 'See all →'}</Link>}
      </div>
      {children}
    </div>
  );
}

export default function MentorDashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      requestAPI.getAll().catch(() => ({ data: { requests: [] } })),
      sessionAPI.getAll().catch(() => ({ data: { sessions: [] } })),
    ]).then(([req, sess]) => {
      setRequests(req.data.requests || []);
      setSessions(sess.data.sessions || []);
      setLoading(false);
    });
  }, []);

  const pending  = requests.filter(r => r.status === 'pending');
  const accepted = requests.filter(r => r.status === 'accepted');
  const upcoming = sessions.filter(s => ['pending','confirmed'].includes(s.status))
    .sort((a, b) => new Date(`${a.date} ${a.time}`) - new Date(`${b.date} ${b.time}`))
    .slice(0, 3);

  const displayPending  = pending.length  > 0 ? pending  : MOCK_REQS;
  const displayUpcoming = upcoming;

  return (
    <AppLayout>
      <style>{`
        @keyframes fu { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse-dot { 0%,100%{box-shadow:0 0 0 0 rgba(245,158,11,.5)} 70%{box-shadow:0 0 0 8px rgba(245,158,11,0)} }
        .hover-lift { transition: transform .2s, box-shadow .2s; }
        .hover-lift:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,.1)!important; }
      `}</style>

      {/* 3D Banner Header */}
      <MentorDashboardBanner name={user?.name?.split(' ')[0]} />

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div className="spinner" /></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: '1rem' }}>
            <StatCard icon="📨" label="Pending Requests"  value={pending.length  || MOCK_REQS.length} color="#f59e0b" delay={0} />
            <StatCard icon="✅" label="Active Students"   value={accepted.length || 7}  color="#10b981" delay={80}  />
            <StatCard icon="📅" label="Upcoming Sessions" value={upcoming.length || 4}  color="#1e3a5f" delay={160} />
            <StatCard icon="📚" label="Total Sessions"    value={user?.totalSessions || 48} color="#2ec4a1" delay={240} />
            <StatCard icon="💬" label="Unread Messages"   value={3}                     color="#8b5cf6" delay={320} />
          </div>

          {/* Progress */}
          <Progress user={user} />

          {/* Student Messages */}
          <Section title="💬 Student Messages" link="/mentor/messages" linkLabel="View all →" delay={300}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {MOCK_MSGS.map((m, i) => (
                <div key={m.id} className="hover-lift" style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 12, padding: '1rem 1.125rem', display: 'flex', gap: '0.875rem', alignItems: 'flex-start', animation: `fu .4s ease ${300 + i * 60}ms both`, cursor: 'pointer' }}>
                  <div style={{ width: 40, height: 40, borderRadius: '50%', background: `${m.color}20`, border: `2px solid ${m.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: m.color, flexShrink: 0, fontSize: '0.9rem' }}>{m.avatar}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                      <span style={{ fontWeight: 700, color: '#1e3a5f', fontSize: '0.88rem' }}>{m.from}</span>
                      <span style={{ color: '#94a3b8', fontSize: '0.73rem' }}>{m.time}</span>
                    </div>
                    <p style={{ color: '#475569', fontSize: '0.83rem', lineHeight: 1.4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.text}</p>
                  </div>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#f59e0b', flexShrink: 0, marginTop: 6 }} />
                </div>
              ))}
            </div>
          </Section>

          {/* Student Requests */}
          <Section title="🔔 Student Requests" link="/mentor/requests" linkLabel="Manage →" badge={displayPending.length} delay={400}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {displayPending.slice(0, 3).map((r, i) => (
                <div key={r.id || r._id} className="hover-lift" style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 12, padding: '1rem 1.125rem', display: 'flex', gap: '0.875rem', alignItems: 'center', animation: `fu .4s ease ${400 + i * 60}ms both` }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: `${r.color || '#64748b'}15`, border: `2px solid ${r.color || '#64748b'}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: r.color || '#64748b', flexShrink: 0 }}>
                    {r.avatar || r.studentId?.name?.[0] || '?'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, color: '#1e3a5f', fontSize: '0.88rem' }}>{r.student || r.studentId?.name}</div>
                    <div style={{ color: '#64748b', fontSize: '0.78rem', marginTop: 2 }}>{r.goal || r.studentId?.careerGoal || 'No goal specified'}</div>
                    {r.skills && (
                      <div style={{ display: 'flex', gap: '0.3rem', marginTop: 5 }}>
                        {r.skills.map(s => <span key={s} style={{ background: '#eff6ff', color: '#1d4ed8', borderRadius: 999, padding: '0.1rem 0.45rem', fontSize: '0.68rem', fontWeight: 600 }}>{s}</span>)}
                      </div>
                    )}
                  </div>
                  <Link to="/mentor/requests" className="btn-primary btn-sm">Review</Link>
                </div>
              ))}
            </div>
          </Section>

          {/* Upcoming Sessions */}
          <Section title="📅 Upcoming Sessions" link="/mentor/sessions" linkLabel="See all →" delay={500}>
            {displayUpcoming.length === 0 ? (
              <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 12, padding: '2rem', textAlign: 'center', color: '#64748b', fontSize: '0.88rem' }}>
                No upcoming sessions. Accept student requests to get started.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {displayUpcoming.map((s, i) => (
                  <div key={s._id} className="hover-lift" style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 12, padding: '1rem 1.125rem', display: 'flex', gap: '1rem', alignItems: 'center', animation: `fu .4s ease ${500 + i * 60}ms both` }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: '#1e3a5f15', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem' }}>📅</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, color: '#1e3a5f', fontSize: '0.88rem' }}>Session with {s.studentId?.name}</div>
                      <div style={{ color: '#64748b', fontSize: '0.8rem' }}>{s.date} at {s.time} · {s.duration} min</div>
                    </div>
                    <span className={`badge badge-${s.status}`}>{s.status}</span>
                  </div>
                ))}
              </div>
            )}
          </Section>

          {/* Mentor Books */}
          <Section title="📚 Mentor Reading List" delay={580}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: '0.875rem' }}>
              {MENTOR_BOOKS.map((b, i) => (
                <div key={b.title} className="hover-lift" style={{ background: 'white', border: `1px solid ${b.color}1a`, borderRadius: 12, padding: '0.875rem 1rem', display: 'flex', gap: '0.875rem', animation: `fu .4s ease ${580 + i * 50}ms both` }}>
                  <div style={{ width: 42, height: 42, borderRadius: 10, background: `${b.color}15`, border: `1px solid ${b.color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>{b.icon}</div>
                  <div>
                    <div style={{ fontWeight: 700, color: '#1e3a5f', fontSize: '0.85rem', lineHeight: 1.2 }}>{b.title}</div>
                    <div style={{ color: '#64748b', fontSize: '0.73rem', marginTop: 2 }}>{b.author}</div>
                    <span style={{ display: 'inline-block', marginTop: 5, background: `${b.color}15`, color: b.color, padding: '0.1rem 0.45rem', borderRadius: 999, fontSize: '0.68rem', fontWeight: 600 }}>{b.tag}</span>
                  </div>
                </div>
              ))}
            </div>
          </Section>

        </div>
      )}
    </AppLayout>
  );
}
