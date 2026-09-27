import { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import { useAuth } from '../../context/AuthContext';
import { mentorAPI, requestAPI, sessionAPI } from '../../services/api';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial, Float, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';

/* ─── 3D Banner Components ──────────────────────────────────────────────── */
function BannerParticles() {
  const ref = useRef();
  const positions = useMemo(() => {
    const arr = new Float32Array(300 * 3);
    for (let i = 0; i < 300; i++) {
      arr[i*3] = (Math.random()-0.5)*14; arr[i*3+1] = (Math.random()-0.5)*5; arr[i*3+2] = (Math.random()-0.5)*6-2;
    }
    return arr;
  }, []);
  useFrame((s) => { ref.current.rotation.y = s.clock.elapsedTime * 0.018; });
  return (
    <Points ref={ref} positions={positions} frustumCulled={false}>
      <PointMaterial transparent color="#D7FF4F" size={0.018} sizeAttenuation opacity={0.5} depthWrite={false} />
    </Points>
  );
}

function BannerRing() {
  const r = useRef();
  useFrame((s) => {
    r.current.rotation.x = s.clock.elapsedTime * 0.3;
    r.current.rotation.y = s.clock.elapsedTime * 0.18;
  });
  return (
    <mesh ref={r} position={[3.5, 0.5, -2]}>
      <torusGeometry args={[1.0, 0.018, 16, 80]} />
      <meshStandardMaterial color="#D7FF4F" emissive="#D7FF4F" emissiveIntensity={1.0} transparent opacity={0.6} />
    </mesh>
  );
}

function BannerOrb() {
  const m = useRef();
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    if (m.current?.material) m.current.material.emissiveIntensity = 0.6 + Math.sin(t) * 0.35;
    if (m.current) m.current.scale.setScalar(1 + Math.sin(t * 1.3) * 0.06);
  });
  return (
    <Float speed={1.5} floatIntensity={0.5}>
      <mesh ref={m} position={[-3.5, 0, -2.5]}>
        <sphereGeometry args={[0.45, 32, 32]} />
        <MeshDistortMaterial color="#2ec4a1" emissive="#2ec4a1" emissiveIntensity={0.7} distort={0.4} speed={2} transparent opacity={0.22} />
      </mesh>
    </Float>
  );
}

function BannerGeo() {
  const m = useRef();
  useFrame((s) => {
    m.current.rotation.x = s.clock.elapsedTime * 0.25;
    m.current.rotation.y = s.clock.elapsedTime * 0.35;
  });
  return (
    <mesh ref={m} position={[0, -0.5, -3]}>
      <icosahedronGeometry args={[0.35, 0]} />
      <meshStandardMaterial color="#9FFFE0" emissive="#9FFFE0" emissiveIntensity={0.7} transparent opacity={0.45} wireframe />
    </mesh>
  );
}

function DashboardBanner3D({ name }) {
  return (
    <div style={{ position:'relative', width:'100%', height:160, borderRadius:14, overflow:'hidden', marginBottom:'1.5rem', background:'linear-gradient(135deg,#0a1a10 0%,#071210 60%,#0a0e07 100%)', border:'1px solid rgba(215,255,79,0.12)' }}>
      {/* 3D Canvas */}
      <div style={{ position:'absolute', inset:0 }}>
        <Canvas camera={{ position:[0,0,5], fov:60 }} dpr={[1,1.5]} gl={{ alpha:true, antialias:true }} style={{ background:'transparent' }}>
          <ambientLight intensity={0.05} />
          <pointLight position={[0,3,0]} color="#D7FF4F" intensity={1.0} />
          <pointLight position={[-4,-2,-2]} color="#2ec4a1" intensity={0.5} />
          <BannerParticles />
          <BannerRing />
          <BannerOrb />
          <BannerGeo />
        </Canvas>
      </div>
      {/* Text overlay */}
      <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', justifyContent:'center', padding:'0 2rem', pointerEvents:'none', background:'linear-gradient(90deg,rgba(7,8,7,0.7) 0%,transparent 70%)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6 }}>
          <span style={{ width:8, height:8, borderRadius:'50%', background:'#10b981', animation:'pulse-dot 2s infinite', flexShrink:0 }} />
          <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.65rem', color:'rgba(215,255,79,0.6)', letterSpacing:'0.15em', textTransform:'uppercase', fontWeight:600 }}>Student Dashboard</span>
        </div>
        <h1 style={{ fontWeight:800, color:'#F1F0E8', fontSize:'1.65rem', margin:0, textShadow:'0 2px 20px rgba(0,0,0,0.8)' }}>
          Hey, {name} 👋
        </h1>
        <p style={{ color:'rgba(241,240,232,0.5)', fontSize:'0.85rem', margin:'4px 0 0', textShadow:'0 1px 10px rgba(0,0,0,0.9)' }}>Here's your mentorship overview for today.</p>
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

/* ─── Progress bar ─── */
function Progress({ user }) {
  const fields = ['bio','education','skills','interests','careerGoal','profilePhoto'];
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
        <div style={{ height: '100%', width: `${w}%`, borderRadius: 999, transition: 'width 1s cubic-bezier(.22,1,.36,1)', background: 'linear-gradient(90deg,#1e3a5f,#D7FF4F)' }} />
      </div>
      {pct < 100 && <Link to="/student/profile" style={{ display: 'block', marginTop: 10, fontSize: '0.82rem', color: '#2ec4a1', fontWeight: 600, textDecoration: 'none' }}>Complete your profile for better matches →</Link>}
    </div>
  );
}

/* ─── Mock recent messages ─── */
const MOCK_MSGS = [
  { id: 1, from: 'Dr. Priya Sharma', avatar: 'P', time: '2h ago', text: 'Great progress on your Python assignment! Let\'s review it in our next session.', color: '#8b5cf6' },
  { id: 2, from: 'Rahul Mehta', avatar: 'R', time: '5h ago', text: 'I\'ve shared some resources on React hooks. Check them out before our call tomorrow.', color: '#3b82f6' },
  { id: 3, from: 'Ananya Krishnan', avatar: 'A', time: '1d ago', text: 'Your data science roadmap looks solid. Let\'s focus on SQL next week.', color: '#10b981' },
];

/* ─── Mock pending requests ─── */
const MOCK_REQS = [
  { id: 1, mentor: 'Vikram Singh', role: 'DevOps & Cloud Architect', tags: ['DevOps','Kubernetes','Docker'], avatar: 'V', status: 'pending', color: '#ef4444' },
  { id: 2, mentor: 'Sneha Patel', role: 'UX/UI Design Lead · Swiggy', tags: ['Figma','Design Systems'], avatar: 'S', status: 'accepted', color: '#10b981' },
];

/* ─── Books ─── */
const BOOKS = [
  { icon: '📘', title: 'Clean Code', author: 'Robert C. Martin', tag: 'Engineering', color: '#3b82f6' },
  { icon: '🧠', title: 'Cracking the Coding Interview', author: 'Gayle Laakmann McDowell', tag: 'DSA', color: '#8b5cf6' },
  { icon: '🌐', title: "You Don't Know JS", author: 'Kyle Simpson', tag: 'JavaScript', color: '#f59e0b' },
  { icon: '🤖', title: 'Hands-On Machine Learning', author: 'Aurélien Géron', tag: 'ML / AI', color: '#10b981' },
];

function Section({ title, link, linkLabel, delay = 0, children }) {
  return (
    <div style={{ animation: `fu .45s ease ${delay}ms both` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <h2 style={{ fontWeight: 700, color: '#1e3a5f', fontSize: '1.05rem' }}>{title}</h2>
        {link && <Link to={link} style={{ fontSize: '0.82rem', color: '#2ec4a1', textDecoration: 'none', fontWeight: 600 }}>{linkLabel || 'See all →'}</Link>}
      </div>
      {children}
    </div>
  );
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const [recommended, setRecommended] = useState([]);
  const [requests, setRequests] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      mentorAPI.getRecommended().catch(() => ({ data: { recommended: [] } })),
      requestAPI.getAll().catch(() => ({ data: { requests: [] } })),
      sessionAPI.getAll().catch(() => ({ data: { sessions: [] } })),
    ]).then(([r, req, sess]) => {
      setRecommended(r.data.recommended?.slice(0, 3) || []);
      setRequests(req.data.requests?.filter(r => r.status === 'pending') || []);
      setSessions(sess.data.sessions?.filter(s => ['pending','confirmed'].includes(s.status)) || []);
      setLoading(false);
    });
  }, []);

  const upcoming = sessions
    .sort((a, b) => new Date(`${a.date} ${a.time}`) - new Date(`${b.date} ${b.time}`))
    .slice(0, 3);

  return (
    <AppLayout>
      <style>{`
        @keyframes fu { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse-dot { 0%,100%{box-shadow:0 0 0 0 rgba(16,185,129,.5)} 70%{box-shadow:0 0 0 8px rgba(16,185,129,0)} }
        .hover-lift { transition: transform .2s, box-shadow .2s; }
        .hover-lift:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,.1)!important; }
      `}</style>

      {/* 3D Banner Header */}
      <DashboardBanner3D name={user?.name?.split(' ')[0]} />

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div className="spinner" /></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '1rem' }}>
            <StatCard icon="📨" label="Pending Requests"   value={requests.length || MOCK_REQS.filter(r=>r.status==='pending').length}  color="#f59e0b" delay={0} />
            <StatCard icon="📅" label="Upcoming Sessions"  value={upcoming.length  || 2}  color="#1e3a5f" delay={80}  />
            <StatCard icon="💬" label="Unread Messages"    value={3}                       color="#8b5cf6" delay={160} />
            <StatCard icon="👨‍🏫" label="Recommended Mentors" value={recommended.length || 5} color="#2ec4a1" delay={240} />
          </div>

          {/* Profile */}
          <Progress user={user} />

          {/* Recent Messages */}
          <Section title="💬 Recent Messages" link="/student/messages" linkLabel="View all →" delay={300}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {MOCK_MSGS.map((m, i) => (
                <div key={m.id} className="hover-lift" style={{
                  background: 'white', border: '1px solid #e2e8f0', borderRadius: 12,
                  padding: '1rem 1.125rem', display: 'flex', gap: '0.875rem', alignItems: 'flex-start',
                  animation: `fu .4s ease ${300 + i * 60}ms both`, cursor: 'pointer',
                }}>
                  <div style={{ width: 40, height: 40, borderRadius: '50%', background: `${m.color}20`, border: `2px solid ${m.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: m.color, flexShrink: 0, fontSize: '0.9rem' }}>{m.avatar}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                      <span style={{ fontWeight: 700, color: '#1e3a5f', fontSize: '0.88rem' }}>{m.from}</span>
                      <span style={{ color: '#94a3b8', fontSize: '0.73rem' }}>{m.time}</span>
                    </div>
                    <p style={{ color: '#475569', fontSize: '0.83rem', lineHeight: 1.4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.text}</p>
                  </div>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#3b82f6', flexShrink: 0, marginTop: 6 }} />
                </div>
              ))}
            </div>
          </Section>

          {/* My Requests */}
          <Section title="📨 My Mentor Requests" link="/student/requests" linkLabel="Manage →" delay={400}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {MOCK_REQS.map((r, i) => (
                <div key={r.id} className="hover-lift" style={{
                  background: 'white', border: '1px solid #e2e8f0', borderRadius: 12,
                  padding: '1rem 1.125rem', display: 'flex', gap: '0.875rem', alignItems: 'center',
                  animation: `fu .4s ease ${400 + i * 60}ms both`,
                }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: `${r.color}15`, border: `2px solid ${r.color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: r.color, flexShrink: 0 }}>{r.avatar}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, color: '#1e3a5f', fontSize: '0.88rem' }}>{r.mentor}</div>
                    <div style={{ color: '#64748b', fontSize: '0.78rem' }}>{r.role}</div>
                    <div style={{ display: 'flex', gap: '0.3rem', marginTop: 5, flexWrap: 'wrap' }}>
                      {r.tags.map(t => <span key={t} style={{ background: '#eff6ff', color: '#1d4ed8', borderRadius: 999, padding: '0.15rem 0.5rem', fontSize: '0.7rem', fontWeight: 600 }}>{t}</span>)}
                    </div>
                  </div>
                  <span style={{ background: r.status === 'accepted' ? '#d1fae5' : '#fef3c7', color: r.status === 'accepted' ? '#065f46' : '#92400e', borderRadius: 999, padding: '0.25rem 0.75rem', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{r.status}</span>
                </div>
              ))}
            </div>
          </Section>

          {/* Upcoming Sessions */}
          <Section title="📅 Upcoming Sessions" link="/student/sessions" linkLabel="See all →" delay={480}>
            {upcoming.length === 0 ? (
              <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 12, padding: '2rem', textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', marginBottom: 10 }}>📅</div>
                <p style={{ color: '#64748b', fontSize: '0.88rem' }}>No upcoming sessions yet.</p>
                <Link to="/student/mentors" className="btn-primary btn-sm" style={{ marginTop: '1rem', display: 'inline-block' }}>Browse Mentors</Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {upcoming.map((s, i) => (
                  <div key={s._id} className="hover-lift" style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 12, padding: '1rem 1.125rem', display: 'flex', gap: '1rem', alignItems: 'center', animation: `fu .4s ease ${480 + i * 60}ms both` }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: '#1e3a5f15', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem' }}>📅</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, color: '#1e3a5f', fontSize: '0.88rem' }}>Session with {s.mentorId?.name}</div>
                      <div style={{ color: '#64748b', fontSize: '0.8rem' }}>{s.date} at {s.time} · {s.duration} min</div>
                    </div>
                    <span className={`badge badge-${s.status}`}>{s.status}</span>
                  </div>
                ))}
              </div>
            )}
          </Section>

          {/* Recommended Mentors */}
          <Section title="⭐ Recommended for You" link="/student/mentors" linkLabel="See all →" delay={540}>
            {recommended.length === 0 ? (
              <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 12, padding: '2rem', textAlign: 'center', color: '#64748b', fontSize: '0.88rem' }}>
                Complete your profile to get personalised recommendations.<br />
                <Link to="/student/profile" className="btn-primary btn-sm" style={{ marginTop: '1rem', display: 'inline-block' }}>Complete Profile</Link>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(270px,1fr))', gap: '1rem' }}>
                {recommended.map(({ mentor, score }) => (
                  <div key={mentor._id} className="hover-lift" style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 12, padding: '1.125rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                      {mentor.profilePhoto
                        ? <img src={mentor.profilePhoto} alt="" style={{ width: 46, height: 46, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
                        : <div className="avatar" style={{ width: 46, height: 46 }}>{mentor.name[0]}</div>}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, color: '#1e3a5f', display: 'flex', justifyContent: 'space-between' }}>
                          <span>{mentor.name}</span>
                          {score > 0 && <span style={{ fontSize: '0.72rem', color: '#2ec4a1', fontWeight: 700, background: '#2ec4a110', padding: '0.15rem 0.45rem', borderRadius: 999 }}>{score}%</span>}
                        </div>
                        <div style={{ color: '#64748b', fontSize: '0.78rem', marginTop: 2 }}>{mentor.bio?.slice(0, 65)}...</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                      {mentor.expertise?.slice(0, 3).map(e => <span key={e} className="skill-tag">{e}</span>)}
                    </div>
                    <Link to={`/student/mentors/${mentor._id}`} className="btn-outline btn-sm" style={{ alignSelf: 'flex-start' }}>View Profile</Link>
                  </div>
                ))}
              </div>
            )}
          </Section>

          {/* Books */}
          <Section title="📚 Recommended Books" delay={600}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: '0.875rem' }}>
              {BOOKS.map((b, i) => (
                <div key={b.title} className="hover-lift" style={{ background: 'white', border: `1px solid ${b.color}1a`, borderRadius: 12, padding: '0.875rem 1rem', display: 'flex', gap: '0.875rem', animation: `fu .4s ease ${600 + i * 50}ms both` }}>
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
