import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import './VektisHero.css';

// 42 cards for the undulating 3D ribbon wave
const TOTAL_TILES = 42;

const tileGradients = [
  'linear-gradient(135deg, #a842a6 0%, #4c1d95 100%)',
  'linear-gradient(135deg, #818cf8 0%, #1e1b4b 100%)',
  'linear-gradient(135deg, #f43f5e 0%, #881337 100%)',
  'linear-gradient(135deg, #fb923c 0%, #7c2d12 100%)',
  'linear-gradient(135deg, #38bdf8 0%, #0c4a6e 100%)',
  'linear-gradient(135deg, #c026d3 0%, #581c87 100%)',
  'linear-gradient(135deg, #34d399 0%, #064e3b 100%)',
];

export function VektisHero() {
  const { token } = useAppStore();
  const [expenseCount, setExpenseCount] = useState(187941);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const animFrameId = useRef<number | null>(null);
  const timeRef = useRef<number>(0);

  // Live counter animation tick
  useEffect(() => {
    const timer = setInterval(() => {
      setExpenseCount((prev) => prev + Math.floor(Math.random() * 85 + 15));
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  // 60FPS 3D Undulating Wave Ribbon Animation Loop
  useEffect(() => {
    const animateWave = () => {
      timeRef.current += 0.015;
      const t = timeRef.current;

      cardRefs.current.forEach((el, index) => {
        if (!el) return;

        const norm = index / TOTAL_TILES;
        // Calculate 3D position along sine wave curve
        const waveX = norm * Math.PI * 2.8 - t * 1.6;
        
        // Dynamic horizontal layout with overlap
        const xPos = index * 34 - 80; 
        
        // 3D displacement
        const yPos = Math.sin(waveX) * 75 + Math.cos(waveX * 0.5) * 20;
        const zPos = Math.cos(waveX) * 120;
        
        // 3D rotation angles
        const rotZ = Math.sin(waveX * 0.8) * 32 + 22;
        const rotX = Math.cos(waveX * 0.6) * 36 - 18;
        const rotY = Math.sin(waveX) * 24;

        el.style.transform = `translate3d(${xPos}px, ${yPos}px, ${zPos}px) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`;
      });

      animFrameId.current = requestAnimationFrame(animateWave);
    };

    animFrameId.current = requestAnimationFrame(animateWave);

    return () => {
      if (animFrameId.current) {
        cancelAnimationFrame(animFrameId.current);
      }
    };
  }, []);

  return (
    <section className="vektis-hero-section">
      {/* 1. Navbar Header */}
      <nav className="vektis-nav">
        <div className="vektis-logo">EQUISPLIT LAB</div>

        <div className="vektis-nav-links">
          <a href="#services">Platform</a>
          <a href="#about">Outcomes</a>
          <a href="#projects">Research</a>
          <a href="#register">Deploy</a>
        </div>

        <div>
          {token ? (
            <Link to="/dashboard" className="vektis-demo-btn">
              Dashboard
            </Link>
          ) : (
            <Link to="/login?mode=login" className="vektis-demo-btn">
              Request demo
            </Link>
          )}
        </div>
      </nav>

      {/* 2. Main Hero Grid */}
      <div className="vektis-hero-grid">
        {/* Left Column Typography */}
        <div className="vektis-left-col">
          <h1 className="vektis-hero-title">
            Tracing <span className="vektis-symbol">®</span>
            <br />
            <span className="vektis-striped-text">the unseen</span>
          </h1>

          <p className="vektis-hero-desc">
            We distill fragmented data into sharp awareness, arming operators with live context to detect and neutralize with accuracy.
          </p>

          <Link
            to={token ? '/dashboard' : '/login?mode=register'}
            className="vektis-purple-btn"
          >
            REQUEST DEMO
          </Link>
        </div>

        {/* Right Column Counter Widget Box */}
        <div className="vektis-right-col">
          <div className="vektis-counter-box">
            <div className="vektis-counter-badge">
              <span>RISK SCORE:</span>
              <span className="text-emerald-400 font-bold">LOW / CRITICAL</span>
            </div>

            <div className="vektis-counter-label">CAPTURED EXPENSES:</div>

            <div className="vektis-counter-val">
              {expenseCount.toLocaleString()}
            </div>

            <div className="vektis-counter-sub">
              VERIFIED ANOMALY FLAGGED . /
            </div>
          </div>
        </div>
      </div>

      {/* 3. Moving 3D Ribbon Card Wave Animation */}
      <div className="vektis-ribbon-container">
        <div className="vektis-ribbon-viewport">
          {Array.from({ length: TOTAL_TILES }).map((_, i) => {
            const gradIndex = i % tileGradients.length;
            return (
              <div
                key={i}
                ref={(el) => { cardRefs.current[i] = el; }}
                className="vektis-card-tile"
                style={{
                  background: tileGradients[gradIndex],
                  left: '12%',
                  top: '40%',
                }}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
