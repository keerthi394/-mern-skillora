/**
 * MentorLink Landing Page — Full 3D Animated (Enhanced)
 *
 * 3D System: @react-three/fiber + @react-three/drei + Three.js
 * Hero: Network graph + DNA helix + orbiting rings + floating geo + glow grid
 * Animations: Particles, shooting stars, morphing orb, parallax camera
 *
 * Palette: Obsidian #070807 | Ivory #F1F0E8 | Acid Lime #D7FF4F | Mint #9FFFE0
 * NO blue.
 */

import { useRef, useMemo, Suspense, useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Points, PointMaterial, Float, MeshDistortMaterial,
  MeshWobbleMaterial, Trail, Sparkles
} from "@react-three/drei";
import * as THREE from "three";
import "./LandingPage.css";

/* ═══════════════════════════════════════════════════════════════════════════
   3D COMPONENTS — Enhanced Scene
   ═══════════════════════════════════════════════════════════════════════════ */

/* ─── Mouse-tracking parallax camera ──────────────────────────────────── */
function CameraRig({ mouse }) {
  useFrame((state) => {
    state.camera.position.x += (mouse.current[0] * 0.8 - state.camera.position.x) * 0.04;
    state.camera.position.y += (mouse.current[1] * 0.4 - state.camera.position.y) * 0.04;
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

/* ─── Animated node sphere ─────────────────────────────────────────────── */
function NodeSphere({ position, color, size = 0.06, speed = 1, floatAmplitude = 0.15 }) {
  const mesh = useRef();
  const t = useRef(Math.random() * 100);

  useFrame((_, delta) => {
    t.current += delta * speed;
    mesh.current.position.y = position[1] + Math.sin(t.current) * floatAmplitude;
    mesh.current.rotation.x += delta * 0.3;
    mesh.current.rotation.z += delta * 0.2;
  });

  return (
    <mesh ref={mesh} position={position}>
      <sphereGeometry args={[size, 16, 16]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={1.4}
        transparent
        opacity={0.92}
      />
    </mesh>
  );
}

/* ─── Pulsing edge ─────────────────────────────────────────────────────── */
function Edge({ start, end, color }) {
  const ref = useRef();
  const t = useRef(Math.random() * 10);

  useFrame((_, delta) => {
    t.current += delta * 0.6;
    if (ref.current) {
      ref.current.material.opacity = 0.06 + Math.abs(Math.sin(t.current)) * 0.22;
    }
  });

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(...start),
      new THREE.Vector3(...end),
    ]);
    return geo;
  }, [start, end]);

  return (
    <line ref={ref} geometry={geometry}>
      <lineBasicMaterial color={color} transparent opacity={0.15} />
    </line>
  );
}

const NODE_POSITIONS = [
  [-3.5,  1.0,  -2.0],
  [-1.8,  2.2,  -1.5],
  [ 0.0,  1.5,  -1.0],
  [ 2.0,  2.5,  -2.5],
  [ 3.5,  0.8,  -1.5],
  [-2.5, -0.5,  -3.0],
  [ 0.5, -1.0,  -2.0],
  [ 2.8, -0.8,  -2.8],
  [-0.8,  3.2,  -3.5],
  [ 1.2, -2.0,  -3.0],
  [-3.0,  2.8,  -4.0],
  [ 3.8,  2.0,  -4.0],
];
const EDGES = [
  [0,1],[1,2],[2,3],[3,4],[1,5],[2,6],
  [6,7],[3,8],[6,9],[0,5],[4,7],[8,11],[5,9],[10,8],
];
const NODE_COLORS = [
  "#D7FF4F","#9FFFE0","#D7FF4F","#9FFFE0","#D7FF4F",
  "#9FFFE0","#D7FF4F","#9FFFE0","#D7FF4F","#9FFFE0",
  "#D7FF4F","#9FFFE0",
];

function NetworkGraph() {
  const group = useRef();
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    group.current.rotation.y = Math.sin(t * 0.07) * 0.3;
    group.current.rotation.x = Math.sin(t * 0.05) * 0.1;
  });
  return (
    <group ref={group}>
      {NODE_POSITIONS.map((pos, i) => (
        <NodeSphere key={i} position={pos} color={NODE_COLORS[i]}
          size={i % 3 === 0 ? 0.1 : 0.058}
          speed={0.4 + (i % 4) * 0.15}
          floatAmplitude={0.12 + (i % 3) * 0.08}
        />
      ))}
      {EDGES.map(([a, b], i) => (
        <Edge key={i} start={NODE_POSITIONS[a]} end={NODE_POSITIONS[b]}
          color={i % 2 === 0 ? "#D7FF4F" : "#9FFFE0"}
        />
      ))}
    </group>
  );
}

/* ─── Particle field ───────────────────────────────────────────────────── */
function ParticleField({ count = 550 }) {
  const ref = useRef();
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i*3]   = (Math.random() - 0.5) * 18;
      arr[i*3+1] = (Math.random() - 0.5) * 12;
      arr[i*3+2] = (Math.random() - 0.5) * 10 - 3;
    }
    return arr;
  }, [count]);
  useFrame((state) => {
    ref.current.rotation.y = state.clock.elapsedTime * 0.018;
    ref.current.rotation.x = state.clock.elapsedTime * 0.009;
  });
  return (
    <Points ref={ref} positions={positions} frustumCulled={false}>
      <PointMaterial transparent color="#D7FF4F" size={0.016}
        sizeAttenuation opacity={0.42} depthWrite={false} />
    </Points>
  );
}

/* ─── DNA Double Helix ─────────────────────────────────────────────────── */
function DNAHelix({ position = [5, 0, -4] }) {
  const group = useRef();
  const strandCount = 28;

  const strandA = useMemo(() => {
    const pts = [];
    for (let i = 0; i < strandCount; i++) {
      const t = (i / strandCount) * Math.PI * 4;
      pts.push([Math.cos(t) * 0.55, (i / strandCount) * 5 - 2.5, Math.sin(t) * 0.55]);
    }
    return pts;
  }, []);

  const strandB = useMemo(() => {
    const pts = [];
    for (let i = 0; i < strandCount; i++) {
      const t = (i / strandCount) * Math.PI * 4 + Math.PI;
      pts.push([Math.cos(t) * 0.55, (i / strandCount) * 5 - 2.5, Math.sin(t) * 0.55]);
    }
    return pts;
  }, []);

  useFrame((state) => {
    group.current.rotation.y = state.clock.elapsedTime * 0.25;
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.3;
  });

  return (
    <group ref={group} position={position}>
      {strandA.map((pos, i) => (
        <mesh key={`a${i}`} position={pos}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshStandardMaterial color="#D7FF4F" emissive="#D7FF4F" emissiveIntensity={1.5} />
        </mesh>
      ))}
      {strandB.map((pos, i) => (
        <mesh key={`b${i}`} position={pos}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshStandardMaterial color="#9FFFE0" emissive="#9FFFE0" emissiveIntensity={1.5} />
        </mesh>
      ))}
      {/* Rungs connecting strands */}
      {strandA.filter((_, i) => i % 4 === 0).map((posA, i) => {
        const posB = strandB[i * 4];
        if (!posB) return null;
        const pts = [new THREE.Vector3(...posA), new THREE.Vector3(...posB)];
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        return (
          <line key={`rung${i}`} geometry={geo}>
            <lineBasicMaterial color="rgba(159,255,224,0.35)" transparent opacity={0.35} />
          </line>
        );
      })}
    </group>
  );
}

/* ─── Orbiting Torus Rings ─────────────────────────────────────────────── */
function OrbitRings() {
  const r1 = useRef(), r2 = useRef(), r3 = useRef();
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    r1.current.rotation.x = t * 0.22;
    r1.current.rotation.y = t * 0.14;
    r2.current.rotation.y = -t * 0.18;
    r2.current.rotation.z = t * 0.12;
    r3.current.rotation.z = t * 0.16;
    r3.current.rotation.x = -t * 0.1;
  });
  return (
    <group position={[-4.5, 1.5, -5]}>
      <mesh ref={r1}>
        <torusGeometry args={[1.2, 0.018, 16, 80]} />
        <meshStandardMaterial color="#D7FF4F" emissive="#D7FF4F" emissiveIntensity={0.9} transparent opacity={0.55} />
      </mesh>
      <mesh ref={r2}>
        <torusGeometry args={[0.85, 0.014, 16, 80]} />
        <meshStandardMaterial color="#9FFFE0" emissive="#9FFFE0" emissiveIntensity={0.8} transparent opacity={0.5} />
      </mesh>
      <mesh ref={r3}>
        <torusGeometry args={[1.55, 0.01, 16, 80]} />
        <meshStandardMaterial color="#D7FF4F" emissive="#D7FF4F" emissiveIntensity={0.5} transparent opacity={0.3} />
      </mesh>
    </group>
  );
}

/* ─── Floating Geometric Shapes ────────────────────────────────────────── */
function FloatingGeo() {
  const iso = useRef(), oct = useRef(), dodec = useRef();
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    iso.current.rotation.x = t * 0.35;
    iso.current.rotation.y = t * 0.22;
    iso.current.position.y = 0.8 + Math.sin(t * 0.6) * 0.4;

    oct.current.rotation.y = -t * 0.28;
    oct.current.rotation.z = t * 0.18;
    oct.current.position.y = -0.5 + Math.sin(t * 0.5 + 1) * 0.35;

    dodec.current.rotation.x = t * 0.2;
    dodec.current.rotation.z = t * 0.3;
    dodec.current.position.y = 1.5 + Math.sin(t * 0.45 + 2) * 0.5;
  });
  return (
    <group position={[4.5, -0.5, -4.5]}>
      {/* Icosahedron */}
      <mesh ref={iso} position={[0, 0.8, 0]}>
        <icosahedronGeometry args={[0.38, 0]} />
        <MeshWobbleMaterial color="#D7FF4F" emissive="#D7FF4F" emissiveIntensity={0.6}
          factor={0.3} speed={2} transparent opacity={0.55} wireframe />
      </mesh>
      {/* Octahedron */}
      <mesh ref={oct} position={[-1.2, -0.5, 0.4]}>
        <octahedronGeometry args={[0.32, 0]} />
        <meshStandardMaterial color="#9FFFE0" emissive="#9FFFE0" emissiveIntensity={0.7}
          transparent opacity={0.6} wireframe />
      </mesh>
      {/* Dodecahedron */}
      <mesh ref={dodec} position={[0.8, 1.5, -0.3]}>
        <dodecahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial color="#D7FF4F" emissive="#D7FF4F" emissiveIntensity={0.5}
          transparent opacity={0.45} wireframe />
      </mesh>
    </group>
  );
}

/* ─── Shooting Stars ───────────────────────────────────────────────────── */
function ShootingStar({ index }) {
  const mesh = useRef();
  const start = useMemo(() => ({
    x: (Math.random() - 0.5) * 20,
    y: Math.random() * 6 + 1,
    z: -Math.random() * 6 - 2,
    delay: Math.random() * 8,
    speed: 4 + Math.random() * 4,
  }), [index]);
  const progress = useRef(start.delay);

  useFrame((_, delta) => {
    progress.current += delta;
    const t = ((progress.current - start.delay) % start.speed) / start.speed;
    if (t < 0) return;
    mesh.current.position.x = start.x + t * 14 - 3;
    mesh.current.position.y = start.y - t * 3;
    mesh.current.position.z = start.z;
    mesh.current.material.opacity = t < 0.1 ? t * 10 : t > 0.8 ? (1 - t) * 5 : 0.85;
  });

  return (
    <mesh ref={mesh} rotation={[0, 0, -0.4]}>
      <capsuleGeometry args={[0.012, 0.35, 4, 8]} />
      <meshStandardMaterial color="#D7FF4F" emissive="#D7FF4F" emissiveIntensity={2}
        transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

function ShootingStars() {
  return (
    <group>
      {Array.from({ length: 6 }).map((_, i) => (
        <ShootingStar key={i} index={i} />
      ))}
    </group>
  );
}

/* ─── Central Morphing Orb ─────────────────────────────────────────────── */
function GlowOrb() {
  const mesh = useRef();
  const inner = useRef();
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    mesh.current.scale.setScalar(1 + Math.sin(t * 1.4) * 0.06);
    if (mesh.current.material) {
      mesh.current.material.emissiveIntensity = 0.7 + Math.sin(t * 0.9) * 0.4;
    }
    inner.current.rotation.x += 0.008;
    inner.current.rotation.y += 0.012;
  });
  return (
    <Float speed={1.8} rotationIntensity={0.4} floatIntensity={0.7}>
      <group position={[0, 0, -1.5]}>
        {/* Outer distort sphere */}
        <mesh ref={mesh}>
          <sphereGeometry args={[0.5, 64, 64]} />
          <MeshDistortMaterial color="#D7FF4F" emissive="#D7FF4F" emissiveIntensity={0.9}
            distort={0.45} speed={2.5} transparent opacity={0.15} />
        </mesh>
        {/* Inner wireframe icosahedron */}
        <mesh ref={inner}>
          <icosahedronGeometry args={[0.32, 1]} />
          <meshStandardMaterial color="#9FFFE0" emissive="#9FFFE0" emissiveIntensity={1.2}
            transparent opacity={0.5} wireframe />
        </mesh>
        {/* Sparkle cloud */}
        <Sparkles count={40} scale={1.8} size={4} speed={0.4} color="#D7FF4F" opacity={0.7} />
      </group>
    </Float>
  );
}

/* ─── Glow Grid Floor ──────────────────────────────────────────────────── */
function GlowGrid() {
  const ref = useRef();
  useFrame((state) => {
    ref.current.material.opacity = 0.07 + Math.sin(state.clock.elapsedTime * 0.4) * 0.03;
  });
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.5, -3]}>
      <planeGeometry args={[28, 22, 28, 22]} />
      <meshStandardMaterial color="#D7FF4F" wireframe transparent opacity={0.07} />
    </mesh>
  );
}

/* ─── Full 3D Scene ────────────────────────────────────────────────────── */
function ThreeScene({ mouse }) {
  return (
    <>
      <CameraRig mouse={mouse} />
      <ambientLight intensity={0.08} />
      <pointLight position={[0, 6, 0]} color="#D7FF4F" intensity={1.2} />
      <pointLight position={[-6, -3, -2]} color="#9FFFE0" intensity={0.6} />
      <pointLight position={[6, 2, -4]} color="#D7FF4F" intensity={0.4} />
      <Suspense fallback={null}>
        <ParticleField count={600} />
        <NetworkGraph />
        <GlowOrb />
        <DNAHelix position={[5.5, 0, -5]} />
        <OrbitRings />
        <FloatingGeo />
        <ShootingStars />
        <GlowGrid />
      </Suspense>
    </>
  );
}

/* ─── Pill navbar ───────────────────────────────────────────────────────── */

function MentorLinkNav({ user }) {
  const nav = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className={`sk-nav ${scrolled ? "sk-nav--scrolled" : ""}`} aria-label="MentorLink main">
      <div className="sk-nav__pill">
        <i className="sk-cnr sk-cnr--tl" aria-hidden="true" />
        <i className="sk-cnr sk-cnr--tr" aria-hidden="true" />
        <i className="sk-cnr sk-cnr--bl" aria-hidden="true" />
        <i className="sk-cnr sk-cnr--br" aria-hidden="true" />

        {/* Logo — image only, no text */}
        <a className="sk-nav__logo" href="/" aria-label="MentorLink home">
          <img src="/logo.png" alt="MentorLink" className="sk-logo-img" />
        </a>

        <div className="sk-nav__center">
          <a href="#how-it-works" className="sk-nav__link sk-blink">How It Works</a>
          <a href="#capabilities" className="sk-nav__link sk-blink">Features</a>
          <a href="#cta" className="sk-nav__link sk-blink">Join</a>
        </div>

        <div className="sk-nav__right">
          {user && (
            <button
              className="sk-nav__cta sk-nav__cta--ghost"
              onClick={() =>
                nav(user.role === "mentor" ? "/mentor/dashboard" : "/student/mentors")
              }
            >
              Dashboard
            </button>
          )}
          <Link to="/login" className="sk-nav__cta sk-nav__cta--ghost">Log In</Link>
          <Link to="/register" className="sk-nav__cta sk-nav__cta--primary">Get Started</Link>
        </div>
      </div>
    </nav>
  );
}

/* ─── Hero ──────────────────────────────────────────────────────────────── */

function Hero({ user }) {
  const mouse = useRef([0, 0]);

  const handleMouseMove = useCallback((e) => {
    mouse.current = [
      (e.clientX / window.innerWidth - 0.5) * 2,
      -(e.clientY / window.innerHeight - 0.5) * 2,
    ];
  }, []);

  return (
    <section className="sk-hero" id="top" aria-label="MentorLink hero"
      onMouseMove={handleMouseMove}>
      {/* Three.js Canvas — fills the hero bg */}
      <div className="sk-three-canvas" aria-hidden="true">
        <Canvas
          camera={{ position: [0, 0, 5], fov: 65 }}
          dpr={[1, 1.5]}
          style={{ background: "transparent" }}
          gl={{ alpha: true, antialias: true }}
        >
          <ThreeScene mouse={mouse} />
        </Canvas>
      </div>

      {/* Hero content on top of canvas */}
      <div className="sk-hero__content">
        <div className="sk-hero__eyebrow sk-fade-in">
          <span className="sk-dot" aria-hidden="true" />
          <span>GOAL-BASED MENTOR MATCHING</span>
          <span className="sk-rule" aria-hidden="true" />
        </div>

        <h1 className="sk-hero__headline sk-fade-in sk-fade-in-d1">
          Find the right mentor.<br />
          Build the right skills.<br />
          <span className="sk-hero__headline--accent">Grow with guidance.</span>
        </h1>

        <p className="sk-hero__lede sk-fade-in sk-fade-in-d2">
          MentorLink connects driven learners with expert mentors — matched by
          goal, domain, and mentorship style. Real guidance. Real growth.
        </p>

        <div className="sk-hero__ctas sk-fade-in sk-fade-in-d3">
          {user ? (
            <Link
              to={user.role === "mentor" ? "/mentor/dashboard" : "/student/mentors"}
              className="sk-btn sk-btn--primary"
            >
              {user.role === "mentor" ? "Go to Dashboard" : "Find a Mentor"}
            </Link>
          ) : (
            <>
              <Link to="/register?role=student" className="sk-btn sk-btn--primary">
                Find a Mentor
              </Link>
              <Link to="/register?role=mentor" className="sk-btn sk-btn--outline">
                Become a Mentor
              </Link>
            </>
          )}
        </div>

        <div className="sk-hero__hint sk-fade-in sk-fade-in-d3" aria-hidden="true">
          <span className="sk-hint-line" />
          <span className="sk-scroll-text">SCROLL TO EXPLORE</span>
          <span className="sk-hint-line" />
        </div>
      </div>
    </section>
  );
}

/* ─── How It Works ──────────────────────────────────────────────────────── */

const STEPS = [
  {
    id: "01",
    icon: "⬡",
    title: "Create Your Profile",
    desc: "Tell us your goals, skills, and learning style. Students share what they want to achieve. Mentors share their expertise and availability.",
  },
  {
    id: "02",
    icon: "⬢",
    title: "Smart Mentor Match",
    desc: "Our goal-based algorithm surfaces mentors whose expertise aligns precisely with where you want to go — not just what you already know.",
  },
  {
    id: "03",
    icon: "⬡",
    title: "Book & Connect",
    desc: "Schedule 1-on-1 sessions, chat in real time, and track progress together. Every session is a step toward your goal.",
  },
];

function HowItWorks() {
  return (
    <section id="how-it-works" className="sk-section sk-section--dark" aria-label="How MentorLink works">
      <div className="sk-container">
        <header className="sk-section__header">
          <p className="sk-section__eyebrow">PROCESS</p>
          <h2 className="sk-section__title">How the process works</h2>
          <p className="sk-section__sub">
            From goal to growth in a platform built for mentorship that matters.
          </p>
        </header>

        <div className="sk-steps">
          {STEPS.map((s, i) => (
            <article key={s.id} className="sk-step sk-step--animated" style={{ animationDelay: `${i * 0.12}s` }}>
              <div className="sk-step__number">{s.id}</div>
              <div className="sk-step__icon" aria-hidden="true">{s.icon}</div>
              <h3 className="sk-step__title">{s.title}</h3>
              <p className="sk-step__desc">{s.desc}</p>
              <div className="sk-step__bar" aria-hidden="true" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Capabilities ──────────────────────────────────────────────────────── */

const CAPS = [
  {
    icon: "◈",
    label: "Goal-Based Matching",
    desc: "Matched by destination, not just résumé. Mentors are surfaced by what you want to become.",
    tags: ["Weighted Scoring", "Goal Tags", "Domain Filter"],
  },
  {
    icon: "◉",
    label: "Real-Time Messaging",
    desc: "Persistent chat between mentors and students. Ask questions, share resources, keep momentum.",
    tags: ["Socket.IO", "Persistent History", "File Share"],
  },
  {
    icon: "⬡",
    label: "Session Booking",
    desc: "Flexible scheduling with session tracking. Book, cancel, and review sessions at any time.",
    tags: ["Calendar View", "1-on-1 Sessions", "Session Notes"],
  },
  {
    icon: "◆",
    label: "Mentor Profiles",
    desc: "Detailed profiles with expertise tags, ratings, and student reviews to help you decide.",
    tags: ["Star Ratings", "Verified Mentors", "Review System"],
  },
  {
    icon: "◎",
    label: "Student Dashboard",
    desc: "Track your goals, active mentors, session history, and notifications in one place.",
    tags: ["Progress View", "Mentor List", "Notifications"],
  },
  {
    icon: "◇",
    label: "Mentor Dashboard",
    desc: "Manage your student roster, session requests, and mentorship availability effortlessly.",
    tags: ["Booking Mgmt", "Student CRM", "Availability"],
  },
];

function Capabilities() {
  return (
    <section id="capabilities" className="sk-section sk-section--mid" aria-label="MentorLink capabilities">
      <div className="sk-container">
        <header className="sk-section__header">
          <p className="sk-section__eyebrow">CAPABILITIES</p>
          <h2 className="sk-section__title">Everything you need to succeed</h2>
        </header>

        <div className="sk-caps-grid">
          {CAPS.map((c, i) => (
            <article key={c.label} className="sk-cap" style={{ animationDelay: `${i * 0.08}s` }}>
              <div className="sk-cap__icon" aria-hidden="true">{c.icon}</div>
              <h3 className="sk-cap__title">{c.label}</h3>
              <p className="sk-cap__desc">{c.desc}</p>
              <div className="sk-cap__tags">
                {c.tags.map((t) => (
                  <span key={t} className="sk-tag">{t}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Social proof ──────────────────────────────────────────────────────── */

const PROOFS = [
  { metric: "Goal-Driven", detail: "Every match is based on where you want to go, not just where you've been." },
  { metric: "Expert Mentors", detail: "Vetted professionals from top companies across engineering, design, and business." },
  { metric: "Real-Time", detail: "Socket-powered instant messaging keeps learning momentum alive between sessions." },
  { metric: "Secure", detail: "JWT-authenticated accounts. Private conversations. Your data stays yours." },
];

function SocialProof() {
  return (
    <section className="sk-section sk-section--dark" aria-label="Why MentorLink">
      <div className="sk-container">
        <header className="sk-section__header">
          <p className="sk-section__eyebrow">WHY MENTORLINK</p>
          <h2 className="sk-section__title">Built for mentorship that matters</h2>
        </header>

        <div className="sk-proof-grid">
          {PROOFS.map((p) => (
            <article key={p.metric} className="sk-proof-card">
              <h3 className="sk-proof-card__metric">{p.metric}</h3>
              <p className="sk-proof-card__detail">{p.detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── CTA ───────────────────────────────────────────────────────────────── */

function CtaSection({ user }) {
  return (
    <section id="cta" className="sk-section sk-section--cta" aria-label="Join MentorLink">
      <div className="sk-container sk-container--narrow">
        <p className="sk-section__eyebrow">GET STARTED</p>
        <h2 className="sk-cta__headline">
          Ready to move forward?<br />Start with the right guide.
        </h2>
        <p className="sk-cta__sub">
          Join students and mentors already building something real together.
        </p>

        {user ? (
          <Link
            to={user.role === "mentor" ? "/mentor/dashboard" : "/student/mentors"}
            className="sk-btn sk-btn--primary sk-btn--lg"
          >
            {user.role === "mentor" ? "View Your Dashboard" : "Find Your Mentor"}
          </Link>
        ) : (
          <div className="sk-cta__actions">
            <Link to="/register" className="sk-btn sk-btn--ember sk-btn--lg">
              Create Free Account
            </Link>
            <Link to="/login" className="sk-btn sk-btn--ghost sk-btn--lg">
              Sign In
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

/* ─── Footer ────────────────────────────────────────────────────────────── */

function Footer() {
  return (
    <footer className="sk-footer" aria-label="MentorLink footer">
      <div className="sk-container">
        <div className="sk-footer__mark">
          {/* Logo image only */}
          <img src="/logo.png" alt="MentorLink" className="sk-footer__logo" />
          <p className="sk-footer__tagline">Find the right mentor. Build the right skills.</p>
        </div>

        <nav className="sk-footer__links" aria-label="Footer navigation">
          <Link to="/login" className="sk-footer__link">Log In</Link>
          <Link to="/register" className="sk-footer__link">Register</Link>
          <Link to="/register?role=mentor" className="sk-footer__link">Become a Mentor</Link>
        </nav>

        <p className="sk-footer__copy">
          © {new Date().getFullYear()} MentorLink — Goal-based mentorship for the next generation.
        </p>
      </div>
    </footer>
  );
}

/* ─── Page root ─────────────────────────────────────────────────────────── */

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="sk-root">
      <div className="sk-content">
        <div className="sk-hero-wrapper">
          <MentorLinkNav user={user} />
          <Hero user={user} />
        </div>

        <main className="sk-main" id="main-content">
          <HowItWorks />
          <Capabilities />
          <SocialProof />
          <CtaSection user={user} />
          <Footer />
        </main>
      </div>
    </div>
  );
}
