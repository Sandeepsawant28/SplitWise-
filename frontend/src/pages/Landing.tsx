import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useScroll, useTransform, motion } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import { 
  ArrowRight,
  Users, 
  Split, 
  Zap, 
  Shield, 
  TrendingUp 
} from 'lucide-react';
import { FadeIn } from '../components/FadeIn';
import { AnimatedText } from '../components/AnimatedText';

// Reusable PrimaryButton component
interface PrimaryButtonProps {
  label: string;
  to?: string;
  onClick?: (e: React.MouseEvent) => void;
  size?: 'sm' | 'md' | 'lg';
}

export function PrimaryButton({ label, to, onClick, size = 'lg' }: PrimaryButtonProps) {
  const sizeClasses = {
    sm: 'px-10 py-4 text-xs sm:text-sm',
    md: 'px-12 py-4.5 text-sm sm:text-base',
    lg: 'px-15 py-5 sm:px-18 sm:py-6 md:px-20 md:py-7 text-xs sm:text-sm md:text-base'
  };

  const className = `inline-flex items-center justify-center gap-2.5 rounded-full font-extrabold uppercase tracking-wider btn-premium-gradient ${sizeClasses[size]} text-center cursor-pointer z-30 leading-none whitespace-nowrap`;

  if (to) {
    return (
      <Link to={to} className={className}>
        <span className="translate-y-[0.5px]">{label}</span>
        <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
      </Link>
    );
  }

  return (
    <button onClick={onClick} className={className}>
      <span className="translate-y-[0.5px]">{label}</span>
      <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
    </button>
  );
}

// Reusable GhostButton component
interface GhostButtonProps {
  label: string;
  to?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function GhostButton({ label, to, size = 'md' }: GhostButtonProps) {
  const sizeClasses = {
    sm: 'px-7 py-3 text-sm',
    md: 'px-10 py-4 sm:px-12 sm:py-4.5 text-sm sm:text-base',
    lg: 'px-12 py-5 sm:px-15 sm:py-5.5 text-base sm:text-lg'
  };
  
  const className = `inline-block rounded-full border-2 border-[#D7E2EA] text-[#D7E2EA] font-semibold uppercase tracking-widest hover:bg-[#D7E2EA]/10 active:scale-95 transition-all duration-200 ${sizeClasses[size]} cursor-pointer whitespace-nowrap text-center`;
  
  if (to) {
    return (
      <Link to={to} className={className}>
        {label}
      </Link>
    );
  }

  return (
    <button className={className}>
      {label}
    </button>
  );
}

// Stacking ShowcaseCard Component
interface ShowcaseData {
  id: string;
  number: string;
  category: string;
  title: string;
  stats: string;
  heroImage: string;
  accentColor: string;
}

interface ShowcaseCardProps {
  project: ShowcaseData;
  index: number;
  total: number;
}

export function ShowcaseCard({ project, index, total }: ShowcaseCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { token } = useAppStore();
  
  // Cards roll up from below and stack — offset: start end → end end
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end end"]
  });

  const targetScale = 1 - (total - 1 - index) * 0.04;
  const scale = useTransform(scrollYProgress, [0, 1], [0.88, targetScale]);
  const opacity = useTransform(scrollYProgress, [0, 0.35], [0, 1]);
  const y = useTransform(scrollYProgress, [0, 0.55], [120, 0]);

  return (
    <div 
      ref={containerRef} 
      className="w-full max-w-6xl mx-auto h-[80vh] flex flex-col justify-start relative px-4"
    >
      <motion.div
        className="sticky w-full rounded-[24px] sm:rounded-[32px] md:rounded-[40px] overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.7)] border border-white/5"
        style={{
          top: `calc(7rem + ${index * 24}px)`,
          scale,
          opacity,
          y,
          transformOrigin: 'top center',
          willChange: 'transform, opacity',
          height: 'clamp(380px, 58vh, 540px)'
        }}
      >
        {/* Image fills the ENTIRE card — fully visible */}
        <img
          src={project.heroImage}
          alt={project.title}
          className="absolute inset-0 w-full h-full object-cover object-center hover:scale-[1.03] transition-transform duration-700 ease-out"
          loading="lazy"
        />

        {/* Soft top gradient — just enough to read text */}
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/45 via-black/10 to-transparent pointer-events-none" />

        {/* Soft bottom gradient — just enough to read text */}
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/55 via-black/15 to-transparent pointer-events-none" />

        {/* Top-left: category + title */}
        <div className="absolute top-5 left-5 sm:top-7 sm:left-8 md:top-8 md:left-9 flex flex-col gap-1 z-10">
          <span
            className="text-[10px] sm:text-xs uppercase tracking-[0.2em] font-bold drop-shadow-md"
            style={{ color: project.accentColor }}
          >
            {project.category}
          </span>
          <h3 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black uppercase text-white drop-shadow-md font-display">
            {project.title}
          </h3>
        </div>

        {/* Top-right: Open group button */}
        <div className="absolute top-5 right-5 sm:top-7 sm:right-8 z-10">
          <Link
            to={token ? "/dashboard" : "/login"}
            className="inline-flex items-center gap-2 px-7 py-3 sm:px-8 sm:py-3.5 rounded-full font-semibold text-xs sm:text-sm uppercase tracking-widest border border-white/40 text-white bg-white/10 backdrop-blur-md hover:bg-white/20 active:scale-95 transition-all duration-200 cursor-pointer whitespace-nowrap"
          >
            Open group
          </Link>
        </div>

        {/* Bottom-left: number + stats */}
        <div className="absolute bottom-5 left-5 sm:bottom-7 sm:left-8 md:bottom-8 md:left-9 flex items-end gap-4 z-10">
          <span
            className="font-black leading-none select-none text-[12vw] sm:text-[8vw] md:text-[6vw] opacity-35 drop-shadow-md"
            style={{ color: project.accentColor, lineHeight: 1 }}
          >
            {project.number}
          </span>
          <div className="flex flex-col gap-0.5 pb-1 select-none">
            <span
              className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] font-bold drop-shadow-md"
              style={{ color: `${project.accentColor}dd` }}
            >
              Group Stats
            </span>
            <p className="text-sm sm:text-base md:text-lg font-bold text-white uppercase tracking-wide drop-shadow-md">
              {project.stats}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}




export default function Landing() {
  const { token } = useAppStore();
  const sectionRef = useRef<HTMLDivElement>(null);
  const row1Ref = useRef<HTMLDivElement>(null);
  const row2Ref = useRef<HTMLDivElement>(null);

  // Card items for Marquee
  const marqueeRow1Original = [
    { icon: Zap, color: "#7F77DD", title: "Instant Balances", desc: "No delays in settlement math" },
    { icon: Users, color: "#1D9E75", title: "Group Tracking", desc: "Keep everyone in sync easily" },
    { icon: Split, color: "#D85A30", title: "Fair Splitting", desc: "Split equally or choose weights" },
    { icon: Shield, color: "#D4537E", title: "Secure Ledgers", desc: "Full end-to-end data privacy" },
    { icon: TrendingUp, color: "#378ADD", title: "Expense Insights", desc: "Monitor where the money goes" },
    { icon: Zap, color: "#1D9E75", title: "Circular Settlement", desc: "Minimize payments automatically" },
    { icon: Users, color: "#D85A30", title: "Trip Planner", desc: "Perfect for roads or flights" },
    { icon: Split, color: "#D4537E", title: "Custom Weights", desc: "Split by percentage or shares" }
  ];

  const marqueeRow2Original = [
    { icon: Shield, color: "#378ADD", title: "Private Accounts", desc: "Only members view records" },
    { icon: TrendingUp, color: "#7F77DD", title: "Monthly Summary", desc: "Visual expense reports" },
    { icon: Zap, color: "#D4537E", title: "Automated Debt", desc: "Debts collapsed automatically" },
    { icon: Users, color: "#378ADD", title: "Roommate Bills", desc: "Calculate rent and utility bills" },
    { icon: Split, color: "#1D9E75", title: "Email Invites", desc: "Send simple quick join links" },
    { icon: Shield, color: "#D85A30", title: "Verified Offsets", desc: "Mark payments solved instantly" },
    { icon: TrendingUp, color: "#7F77DD", title: "Activity Logs", desc: "Track edits in real time" }
  ];

  const marqueeRow1 = [...marqueeRow1Original, ...marqueeRow1Original, ...marqueeRow1Original];
  const marqueeRow2 = [...marqueeRow2Original, ...marqueeRow2Original, ...marqueeRow2Original];

  // Features list
  const features = [
    {
      number: "01",
      name: "Expense tracking",
      description: "Log any shared cost in seconds and split it evenly or by custom amounts across the group."
    },
    {
      number: "02",
      name: "Debt simplification",
      description: "Our settlement engine collapses circular and overlapping debts into the minimum number of payments."
    },
    {
      number: "03",
      name: "Real-time sync",
      description: "Everyone in the group sees new expenses and balances update instantly, no refreshing required."
    },
    {
      number: "04",
      name: "Group management",
      description: "Create trip, roommate, or event groups and invite members by email in one click."
    },
    {
      number: "05",
      name: "Secure by default",
      description: "Passwords are hashed, every request is authorized, and your group data stays visible only to members."
    }
  ];

  // Showcase Cards — real themed Unsplash images (full-width hero)
  const showcaseGroups: ShowcaseData[] = [
    {
      id: "sc1",
      number: "01",
      category: "Travel group",
      title: "Kyoto trip 2026",
      stats: "6 members · $2,340 tracked",
      heroImage: "https://images.unsplash.com/photo-1624601573012-efb68931cc8f?w=1600&q=90&auto=format",
      accentColor: "#1D9E75"
    },
    {
      id: "sc2",
      number: "02",
      category: "Roommates",
      title: "Downtown loft",
      stats: "3 members · settled monthly",
      heroImage: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1600&q=90&auto=format",
      accentColor: "#7F77DD"
    },
    {
      id: "sc3",
      number: "03",
      category: "Event group",
      title: "Maya's wedding",
      stats: "12 members · $8,900 tracked",
      heroImage: "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=1600&q=90&auto=format",
      accentColor: "#D85A30"
    }
  ];

  // Passive horizontal scroll mapping for Marquee rows
  useEffect(() => {
    const handleScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const sectionTop = window.scrollY + rect.top;
      const offset = (window.scrollY - sectionTop + window.innerHeight) * 0.3;

      if (row1Ref.current) {
        row1Ref.current.style.transform = `translateX(${offset - 200}px)`;
      }
      if (row2Ref.current) {
        row2Ref.current.style.transform = `translateX(${-(offset - 200)}px)`;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <div className="relative bg-[#0C0C0C] text-[#FFFFFF] min-h-screen font-sans selection:bg-purple-500/30 selection:text-purple-300 overflow-x-clip">
      
      {/* 1. HERO SECTION */}
      <section className="relative h-screen flex flex-col justify-between overflow-hidden">
        
        {/* Navbar */}
        <FadeIn delay={0} y={-20} as="nav" className="w-full flex justify-between items-center px-6 md:px-10 pt-6 md:pt-8 z-50 flex-wrap gap-3">
          {/* Nav links */}
          <div className="flex gap-4 sm:gap-6 md:gap-10">
            <a href="#services" className="text-[#D7E2EA] font-medium uppercase tracking-wider text-sm md:text-lg lg:text-[1.4rem] hover:opacity-70 transition-opacity duration-200">Features</a>
            <a href="#about" className="text-[#D7E2EA] font-medium uppercase tracking-wider text-sm md:text-lg lg:text-[1.4rem] hover:opacity-70 transition-opacity duration-200">How it works</a>
            <a href="#projects" className="text-[#D7E2EA] font-medium uppercase tracking-wider text-sm md:text-lg lg:text-[1.4rem] hover:opacity-70 transition-opacity duration-200">Showcase</a>
          </div>

          {/* Auth Button */}
          <div className="flex items-center gap-3">
            {token ? (
              <Link 
                to="/dashboard"
                className="inline-flex items-center gap-1.5 px-10 py-4 rounded-full border border-[#D7E2EA]/30 text-[#D7E2EA] font-semibold text-sm tracking-wide uppercase hover:bg-[#D7E2EA]/10 active:scale-95 transition-all duration-200 cursor-pointer whitespace-nowrap"
              >
                Dashboard
              </Link>
            ) : (
              <Link 
                to="/login?mode=login"
                className="inline-flex items-center gap-2.5 px-10 py-4 rounded-full border border-white/20 text-[#D7E2EA] font-semibold text-sm tracking-wider uppercase hover:bg-white/5 hover:border-white/50 active:scale-95 transition-all duration-200 cursor-pointer shadow-md whitespace-nowrap"
              >
                Sign In
                <ArrowRight className="w-4 h-4 shrink-0 text-white/50 group-hover:text-white" />
              </Link>
            )}
          </div>
        </FadeIn>



        {/* Hero Heading */}
        <div className="overflow-hidden w-full select-none mt-12 sm:mt-16 md:mt-24 z-20">
          <FadeIn delay={0.15} y={40} className="w-full">
            <h1 className="hero-heading font-black uppercase tracking-tight leading-none whitespace-nowrap w-full text-center text-[13vw] sm:text-[13vw] md:text-[13.5vw] lg:text-[14.5vw]">
              split. settle. done.
            </h1>
          </FadeIn>
        </div>

        {/* Bottom Bar */}
        <div className="w-full px-6 md:px-10 pb-7 sm:pb-8 md:pb-10 flex justify-between items-end z-20">
          <FadeIn delay={0.35} y={20} className="max-w-[160px] sm:max-w-[220px] md:max-w-[280px] text-left">
            <p 
              className="font-light uppercase tracking-wide leading-snug text-[#D7E2EA]"
              style={{ fontSize: 'clamp(0.75rem, 1.4vw, 1.5rem)' }}
            >
              Track shared expenses and settle up in one clean payment
            </p>
          </FadeIn>
          
          <FadeIn delay={0.5} y={20}>
            <PrimaryButton label="Get started" to={token ? "/dashboard" : "/login?mode=register"} size="lg" />
          </FadeIn>
        </div>
      </section>

      {/* 2. MARQUEE SECTION */}
      <section ref={sectionRef} className="relative bg-[#0C0C0C] pt-24 sm:pt-32 md:pt-40 pb-10 overflow-hidden z-20">
        <div className="flex flex-col gap-3 w-full">
          {/* Row 1 (Moves Right) */}
          <div className="overflow-hidden w-full">
            <div 
              ref={row1Ref} 
              className="flex gap-3 whitespace-nowrap"
              style={{ willChange: 'transform' }}
            >
              {marqueeRow1.map((tile, i) => (
                <div 
                  key={i}
                  className="w-[260px] h-[170px] rounded-2xl bg-[#141517] flex flex-col items-center justify-center p-4 border flex-shrink-0"
                  style={{ borderColor: `${tile.color}33` }}
                >
                  <tile.icon size={40} style={{ color: tile.color }} className="mb-3" />
                  <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#D7E2EA]">{tile.title}</span>
                  <span className="text-[10px] sm:text-xs text-[#D7E2EA]/40 mt-1 text-center font-light leading-tight">{tile.desc}</span>
                </div>
              ))}
            </div>
          </div>
          {/* Row 2 (Moves Left) */}
          <div className="overflow-hidden w-full">
            <div 
              ref={row2Ref} 
              className="flex gap-3 whitespace-nowrap"
              style={{ willChange: 'transform' }}
            >
              {marqueeRow2.map((tile, i) => (
                <div 
                  key={i}
                  className="w-[260px] h-[170px] rounded-2xl bg-[#141517] flex flex-col items-center justify-center p-4 border flex-shrink-0"
                  style={{ borderColor: `${tile.color}33` }}
                >
                  <tile.icon size={40} style={{ color: tile.color }} className="mb-3" />
                  <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#D7E2EA]">{tile.title}</span>
                  <span className="text-[10px] sm:text-xs text-[#D7E2EA]/40 mt-1 text-center font-light leading-tight">{tile.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. ABOUT SECTION ("Why EquiSplit") */}
      <section id="about" className="relative min-h-screen flex items-center justify-center px-5 sm:px-8 md:px-10 py-20 overflow-hidden z-20">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[35rem] h-[35rem] rounded-full bg-purple-600/5 blur-[140px] pointer-events-none z-0" />

        {/* Corner Decorative 3D Images */}
        <div className="absolute top-[4%] left-[1%] sm:left-[2%] md:left-[4%] z-10 pointer-events-none">
          <FadeIn delay={0.1} x={-80} y={0} duration={0.9}>
            <img src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/moon_icon.11395d36.png" alt="" className="w-[120px] sm:w-[160px] md:w-[210px] h-auto object-contain" />
          </FadeIn>
        </div>
        <div className="absolute bottom-[8%] left-[3%] sm:left-[6%] md:left-[10%] z-10 pointer-events-none">
          <FadeIn delay={0.25} x={-80} y={0} duration={0.9}>
            <img src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/p59_1.4659672e.png" alt="" className="w-[100px] sm:w-[140px] md:w-[180px] h-auto object-contain" />
          </FadeIn>
        </div>
        <div className="absolute top-[4%] right-[1%] sm:right-[2%] md:right-[4%] z-10 pointer-events-none">
          <FadeIn delay={0.15} x={80} y={0} duration={0.9}>
            <img src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/lego_icon-1.703bb594.png" alt="" className="w-[120px] sm:w-[160px] md:w-[210px] h-auto object-contain" />
          </FadeIn>
        </div>
        <div className="absolute bottom-[8%] right-[3%] sm:right-[6%] md:right-[10%] z-10 pointer-events-none">
          <FadeIn delay={0.3} x={80} y={0} duration={0.9}>
            <img src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/Group_134-1.2e04f3ce.png" alt="" className="w-[130px] sm:w-[170px] md:w-[220px] h-auto object-contain" />
          </FadeIn>
        </div>

        {/* Centered Content */}
        <div className="flex flex-col items-center justify-center w-full max-w-4xl mx-auto z-20">
          <div className="mb-10 sm:mb-14 md:mb-16">
            <FadeIn delay={0} y={40}>
              <h2 className="hero-heading font-black uppercase leading-none tracking-tight text-[clamp(3rem,12vw,160px)] text-center">
                Why EquiSplit
              </h2>
            </FadeIn>
          </div>
          <div className="mb-16 sm:mb-20 md:mb-24 px-4 w-full">
            <AnimatedText 
              text="Groups fall apart over money math nobody wants to do. We track every expense, simplify tangled debts into the fewest possible payments, and tell you exactly who owes who, in real time, so you can get back to enjoying the trip."
              className="text-[#D7E2EA] font-medium text-center leading-relaxed max-w-[560px] text-[clamp(1.1rem,2vw,1.45rem)] mx-auto"
            />
          </div>
          <FadeIn delay={0.2} y={20}>
            <PrimaryButton label="See how it works" size="lg" onClick={() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })} />
          </FadeIn>
        </div>
      </section>

      {/* 4. FEATURES SECTION */}
      <section id="services" className="bg-white rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] px-5 sm:px-8 md:px-10 py-20 sm:py-24 md:py-32 relative z-25">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-[#0C0C0C] font-black uppercase leading-none tracking-tight text-[clamp(3rem,12vw,160px)] mb-16 sm:mb-20 md:mb-28">
            Features
          </h2>

          <div className="flex flex-col">
            {features.map((feature, index) => (
              <FadeIn 
                key={feature.number}
                delay={index * 0.1}
                y={30}
                className="flex flex-col sm:flex-row items-start sm:items-center gap-6 sm:gap-12 py-8 sm:py-10 md:py-12 border-b border-[#0C0C0C]/15 last:border-b-0"
              >
                <span className="font-black text-[#0C0C0C] leading-none text-left select-none sm:min-w-[160px]" style={{ fontSize: 'clamp(3rem, 10vw, 140px)' }}>
                  {feature.number}
                </span>
                <div className="flex flex-col text-left">
                  <h3 className="font-medium text-[#0C0C0C] uppercase mb-2" style={{ fontSize: 'clamp(1.2rem, 2.2vw, 2.1rem)' }}>
                    {feature.name}
                  </h3>
                  <p className="font-light text-[#0C0C0C]/60 leading-relaxed max-w-2xl" style={{ fontSize: 'clamp(0.85rem, 1.6vw, 1.25rem)' }}>
                    {feature.description}
                  </p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* 5. SHOWCASE SECTION — full-width, edge-to-edge stacking cards */}
      <section id="projects" className="bg-[#0C0C0C] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] -mt-10 sm:-mt-12 md:-mt-14 pt-20 pb-40 relative z-30 shadow-[0_-15px_30px_rgba(0,0,0,0.5)]">
        {/* Heading stays centered with padding */}
        <div className="px-5 sm:px-8 md:px-10 mb-10 md:mb-14">
          <FadeIn delay={0} y={40}>
            <h2 className="hero-heading font-black uppercase leading-none tracking-tight text-[clamp(3rem,12vw,160px)] text-center w-full">
              Showcase
            </h2>
          </FadeIn>
        </div>

        {/* Stacking Cards — full window width, 16px gap on each side only */}
        <div className="relative flex flex-col items-center w-full px-3 sm:px-4 md:px-5">
          {showcaseGroups.map((project, index) => (
            <ShowcaseCard 
              key={project.id} 
              project={project} 
              index={index} 
              total={showcaseGroups.length} 
            />
          ))}
        </div>
      </section>


      {/* 6. CTA SECTION */}
      <section id="contact" className="relative bg-[#0C0C0C] py-28 px-6 border-t border-[#D7E2EA]/10 flex flex-col items-center text-center z-35">
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-purple-500/10 blur-[100px]" />
        </div>

        <FadeIn delay={0} y={30} className="max-w-2xl mx-auto flex flex-col items-center z-10 gap-6">
          <h2 className="hero-heading text-5xl sm:text-7xl md:text-8xl font-black uppercase leading-tight select-none">
            split. settle. done.
          </h2>
          <p className="text-[#D7E2EA]/60 font-light text-lg max-w-md leading-relaxed">
            Create a secure account, connect your travel crew or flatmates, and keep everyone perfectly balanced in seconds.
          </p>
          <PrimaryButton label="Get Started Free" to={token ? "/dashboard" : "/login?mode=register"} size="lg" />
        </FadeIn>

        {/* Footer */}
        <footer className="w-full mt-28 border-t border-[#D7E2EA]/5 pt-8 text-[#D7E2EA]/30 text-xs flex flex-col sm:flex-row justify-between items-center gap-4 z-10">
          <p>&copy; {new Date().getFullYear()} EquiSplit Labs. Settle fair, live balanced.</p>
          <div className="flex gap-6 font-medium">
            <a href="#" className="hover:text-[#D7E2EA]/60 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-[#D7E2EA]/60 transition-colors">Terms of Service</a>
          </div>
        </footer>
      </section>

    </div>
  );
}
