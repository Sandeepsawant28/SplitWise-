import React, { useEffect, useRef } from 'react';
import './GroupPulse.css';

interface GroupPulseProps {
  userInitials?: string;
  liveGroupsCount?: number;
}

export const GroupPulse: React.FC<GroupPulseProps> = ({
  userInitials = 'SS',
  liveGroupsCount = 3,
}) => {
  const flow1Ref = useRef<SVGPathElement>(null);
  const flow2Ref = useRef<SVGPathElement>(null);

  const chip1Ref = useRef<HTMLDivElement>(null);
  const chip2Ref = useRef<HTMLDivElement>(null);
  const chip3Ref = useRef<HTMLDivElement>(null);

  // SVG edge dash offset animation
  useEffect(() => {
    let animId1: number;
    let animId2: number;

    const setupAndAnimate = (path: SVGPathElement | null, speed: number, setAnimId: (id: number) => void) => {
      if (!path) return;
      const len = path.getTotalLength();
      path.style.strokeDasharray = `${len * 0.35} ${len * 0.9}`;

      let currentOffset = 0;
      const step = () => {
        currentOffset -= speed;
        path.style.strokeDashoffset = currentOffset.toString();
        const id = requestAnimationFrame(step);
        setAnimId(id);
      };
      step();
    };

    if (flow1Ref.current) {
      setupAndAnimate(flow1Ref.current, 1.4, (id) => { animId1 = id; });
    }
    if (flow2Ref.current) {
      setupAndAnimate(flow2Ref.current, 1.4, (id) => { animId2 = id; });
    }

    return () => {
      if (animId1) cancelAnimationFrame(animId1);
      if (animId2) cancelAnimationFrame(animId2);
    };
  }, []);

  // Floating chip cycle animation
  useEffect(() => {
    const chips = [
      { el: chip1Ref.current, delay: 300 },
      { el: chip2Ref.current, delay: 1600 },
      { el: chip3Ref.current, delay: 2900 },
    ];

    const timeouts: ReturnType<typeof setTimeout>[] = [];

    chips.forEach(({ el, delay }) => {
      if (!el) return;

      const cycle = () => {
        if (!el) return;
        el.style.opacity = '1';
        el.style.transform = 'translateY(0) scale(1)';

        const t1 = setTimeout(() => {
          if (!el) return;
          el.style.opacity = '0';
          el.style.transform = 'translateY(-10px) scale(.94)';
          const t2 = setTimeout(cycle, 1400);
          timeouts.push(t2);
        }, 2400);

        timeouts.push(t1);
      };

      const tInit = setTimeout(cycle, delay);
      timeouts.push(tInit);
    });

    return () => {
      timeouts.forEach((t) => clearTimeout(t));
    };
  }, []);

  const activity = [
    { name: 'Priya', init: 'PR', grad: ['#EC4899', '#8B5CF6'], text: 'settled up in', group: 'Summer Trip', amt: '+$42', cls: 'mint' },
    { name: 'Kai', init: 'KA', grad: ['#8B5CF6', '#34D399'], text: 'added an expense in', group: 'roomates', amt: '-$18', cls: 'coral' },
    { name: 'Leo', init: 'LE', grad: ['#FB7185', '#EC4899'], text: 'paid you back in', group: 'tracking', amt: '+$26', cls: 'mint' },
  ];

  return (
    <div className="pulse-card">
      <div className="pulse-head">
        <div className="pulse-title">
          <span className="live-dot"></span> Group Pulse
        </div>
        <div className="pulse-sub">{liveGroupsCount} groups live</div>
      </div>

      <div className="pulse-stage">
        <svg viewBox="0 0 300 230" width="100%" height="100%">
          <defs>
            <linearGradient id="gradMint" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#34D399" stopOpacity="0" />
              <stop offset="50%" stopColor="#34D399" stopOpacity="1" />
              <stop offset="100%" stopColor="#34D399" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="gradCoral" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FB7185" stopOpacity="0" />
              <stop offset="50%" stopColor="#FB7185" stopOpacity="1" />
              <stop offset="100%" stopColor="#FB7185" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* static faint base edges */}
          <path d="M60,45 Q150,20 235,60" className="flow-line" stroke="rgba(255,255,255,.08)" />
          <path d="M235,60 Q260,130 200,185" className="flow-line" stroke="rgba(255,255,255,.08)" />
          <path d="M200,185 Q110,205 60,150" className="flow-line" stroke="rgba(255,255,255,.08)" />
          <path d="M60,150 Q30,95 60,45" className="flow-line" stroke="rgba(255,255,255,.08)" />

          {/* animated flowing overlays */}
          <path ref={flow1Ref} id="flow1" d="M60,45 Q150,20 235,60" className="flow-line" stroke="url(#gradMint)" />
          <path ref={flow2Ref} id="flow2" d="M200,185 Q110,205 60,150" className="flow-line" stroke="url(#gradCoral)" />

          {/* nodes */}
          <g>
            <circle cx="60" cy="45" r="16" fill="#171720" className="node-c" stroke="rgba(255,255,255,.12)" />
            <text x="60" y="49" textAnchor="middle" className="node-t">{userInitials}</text>
            <text x="60" y="70" textAnchor="middle" className="node-n">You</text>
          </g>
          <g>
            <circle cx="235" cy="60" r="16" fill="#171720" className="node-c" stroke="rgba(255,255,255,.12)" />
            <text x="235" y="64" textAnchor="middle" className="node-t">PR</text>
            <text x="235" y="85" textAnchor="middle" className="node-n">Priya</text>
          </g>
          <g>
            <circle cx="200" cy="185" r="16" fill="#171720" className="node-c" stroke="rgba(255,255,255,.12)" />
            <text x="200" y="189" textAnchor="middle" className="node-t">KA</text>
            <text x="200" y="210" textAnchor="middle" className="node-n">Kai</text>
          </g>
          <g>
            <circle cx="60" cy="150" r="16" fill="#171720" className="node-c" stroke="rgba(255,255,255,.12)" />
            <text x="60" y="154" textAnchor="middle" className="node-t">LE</text>
            <text x="60" y="175" textAnchor="middle" className="node-n">Leo</text>
          </g>
        </svg>

        <div ref={chip1Ref} className="chip mint" style={{ top: '2%', left: '34%' }}>
          Priya settled <span className="amt">+$42</span>
        </div>
        <div ref={chip2Ref} className="chip coral" style={{ top: '46%', left: '0%' }}>
          You owe Kai <span className="amt">$18</span>
        </div>
        <div ref={chip3Ref} className="chip mint" style={{ top: '74%', left: '40%' }}>
          Leo paid you <span className="amt">+$26</span>
        </div>
      </div>

      <div className="pulse-divider"></div>

      <div className="activity-list">
        {activity.map((a, i) => (
          <div key={i} className="activity-row" style={{ animationDelay: `${i * 0.15}s` }}>
            <div
              className="activity-avatar"
              style={{ background: `linear-gradient(135deg, ${a.grad[0]}, ${a.grad[1]})` }}
            >
              {a.init}
            </div>
            <div className="activity-text">
              <b>{a.name}</b> {a.text} <b>{a.group}</b>
            </div>
            <div
              className="activity-amt"
              style={{ color: a.cls === 'mint' ? '#34D399' : '#FB7185' }}
            >
              {a.amt}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GroupPulse;
