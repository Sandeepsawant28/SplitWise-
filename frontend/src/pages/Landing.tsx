import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useScroll, useTransform, motion } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import { ArrowRight, Users, Split, Zap, Shield, TrendingUp } from 'lucide-react';
import { FadeIn } from '../components/FadeIn';
import { AnimatedText } from '../components/AnimatedText';
import { FeaturesSection } from '../components/FeaturesSection';
import { RegisterSection } from '../components/RegisterSection';

// Custom LogoIcon component (stylized interlocking mark)
export function LogoIcon({ className = "w-7 h-7 text-white" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 256 256"
      fill="currentColor"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M 128.005 191.173 C 128.448 156.208 156.93 128 192 128 L 192 64 L 128 64 C 128 99.346 99.346 128 64 128 L 64 192 L 128 192 Z M 192 256 L 64 256 C 28.654 256 0 227.346 0 192 L 0 64 L 64 64 L 64 0 L 192 0 C 227.346 0 256 28.654 256 64 L 256 192 L 192 192 Z" />
    </svg>
  );
}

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

// Stacking ShowcaseCard Component for Showcase section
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

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const targetScale = 1 - (total - 1 - index) * 0.03;
  const scale = useTransform(scrollYProgress, [0.1, 0.4], [0.95, targetScale]);

  return (
    <div
      ref={containerRef}
      className="w-full max-w-6xl mx-auto min-h-[80vh] flex flex-col justify-start relative px-4 sm:px-6 mb-16 last:mb-0"
    >
      <motion.div
        className="sticky w-full rounded-[24px] sm:rounded-[32px] md:rounded-[40px] overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.8)] border border-white/10"
        style={{
          top: `calc(5.5rem + ${index * 20}px)`,
          scale,
          transformOrigin: 'top center',
          willChange: 'transform',
          height: 'clamp(420px, 64vh, 620px)',
        }}
      >
        <img
          src={project.heroImage}
          alt={project.title}
          className="absolute inset-0 w-full h-full object-cover object-center hover:scale-[1.02] transition-transform duration-700 ease-out"
          loading="eager"
        />
        <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/60 via-black/20 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/70 via-black/25 to-transparent pointer-events-none" />

        <div className="absolute top-5 left-5 sm:top-7 sm:left-8 md:top-8 md:left-9 flex flex-col gap-1 z-10">
          <span
            className="text-[10px] sm:text-xs uppercase tracking-[0.2em] font-bold drop-shadow-md"
            style={{ color: project.accentColor }}
          >
            {project.category}
          </span>
          <h3 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black uppercase text-white drop-shadow-md">
            {project.title}
          </h3>
        </div>

        <div className="absolute top-5 right-5 sm:top-7 sm:right-8 z-10">
          <Link
            to={token ? '/dashboard' : '/login'}
            className="inline-flex items-center gap-2 px-7 py-3 sm:px-8 sm:py-3.5 rounded-full font-semibold text-xs sm:text-sm uppercase tracking-widest border border-white/40 text-white bg-white/10 backdrop-blur-md hover:bg-white/20 active:scale-95 transition-all duration-200 cursor-pointer whitespace-nowrap"
          >
            Open group
          </Link>
        </div>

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

  const brandLogos = [
    { name: 'Stripe', style: { fontFamily: 'Georgia, serif', fontWeight: 700, letterSpacing: '-0.02em', fontSize: '15px' } },
    { name: 'Coinbase', style: { fontFamily: 'Arial, sans-serif', fontWeight: 900, letterSpacing: '0.08em', fontSize: '13px', textTransform: 'uppercase' as const } },
    { name: 'Uniswap', style: { fontFamily: 'Trebuchet MS, sans-serif', fontWeight: 600, letterSpacing: '0.01em', fontSize: '15px', fontStyle: 'italic' } },
    { name: 'Aave', style: { fontFamily: 'Courier New, monospace', fontWeight: 700, letterSpacing: '0.12em', fontSize: '13px', textTransform: 'uppercase' as const } },
    { name: 'Compound', style: { fontFamily: 'Palatino, Book Antiqua, serif', fontWeight: 400, letterSpacing: '-0.01em', fontSize: '16px' } },
    { name: 'MakerDAO', style: { fontFamily: 'Impact, Arial Narrow, sans-serif', fontWeight: 400, letterSpacing: '0.04em', fontSize: '14px' } },
    { name: 'Chainlink', style: { fontFamily: 'Verdana, sans-serif', fontWeight: 700, letterSpacing: '-0.03em', fontSize: '13px' } },
  ];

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

  const showcaseGroups: ShowcaseData[] = [
    {
      id: 'sc1',
      number: '01',
      category: 'Travel group',
      title: 'Kyoto trip 2026',
      stats: '6 members · $2,340 tracked',
      heroImage:
        'https://images.unsplash.com/photo-1624601573012-efb68931cc8f?w=1600&q=90&auto=format',
      accentColor: '#1D9E75',
    },
    {
      id: 'sc2',
      number: '02',
      category: 'Roommates',
      title: 'Downtown loft',
      stats: '3 members · settled monthly',
      heroImage:
        'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1600&q=90&auto=format',
      accentColor: '#7F77DD',
    },
    {
      id: 'sc3',
      number: '03',
      category: 'Event group',
      title: "Maya's wedding",
      stats: '12 members · $8,900 tracked',
      heroImage:
        'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=1600&q=90&auto=format',
      accentColor: '#D85A30',
    },
  ];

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
    <div className="flex flex-col bg-[#0A0A0A] min-h-screen text-white selection:bg-amber-500/30 selection:text-amber-300">
      {/* ========================================================================= */}
      {/* NAVBAR + HERO SECTION (Exact Spec Math & Unclipped Layout)                */}
      {/* ========================================================================= */}
      <div className="h-screen flex flex-col overflow-hidden container max-w-[88rem] mx-auto relative bg-[#0A0A0A]">
        {/* 1. Navbar (absolute, transparent over hero) */}
        <nav className="absolute top-0 left-0 right-0 z-20 px-6 py-5">
          <div className="flex items-center justify-between max-w-[88rem] mx-auto">
            {/* Left: LogoIcon + Wordmark */}
            <Link to="/" className="flex items-center gap-3 group">
              <LogoIcon className="w-7 h-7 text-white transition-transform group-hover:scale-105 duration-200" />
              <span className="text-2xl font-medium tracking-tight text-white">
                EquiSplit Lab
              </span>
            </Link>

            {/* Center Links (hidden below md) */}
            <div className="hidden md:flex items-center gap-8 text-base text-gray-400 font-medium">
              <a href="#services" className="hover:text-white transition-colors duration-200">
                Features
              </a>
              <a href="#about" className="hover:text-white transition-colors duration-200">
                How It Works
              </a>
              <a href="#projects" className="hover:text-white transition-colors duration-200">
                Showcase
              </a>
            </div>

            {/* Right: Pill button "Dashboard" */}
            <div>
              <Link
                to={token ? '/dashboard' : '/login'}
                className="inline-block bg-white text-black text-base font-medium px-7 py-2.5 rounded-full hover:bg-gray-200 transition-colors duration-200 cursor-pointer shadow-md"
              >
                Dashboard
              </Link>
            </div>
          </div>
        </nav>

        {/* 2. Hero Section */}
        <div className="flex-1 px-6 pt-24 pb-6 flex items-end">
          <div
            className="relative w-full rounded-2xl overflow-hidden bg-black flex flex-col justify-between"
            style={{ height: 'calc(100vh - 108px)' }}
          >
            {/* Background Video / Visual Animation */}
            <video
              autoPlay
              muted
              loop
              playsInline
              className="object-cover absolute inset-0 w-full h-full opacity-60"
            >
              <source
                src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260423_161253_c72b1869-400f-45ed-ac0c-52f68c2ed5bd.mp4"
                type="video/mp4"
              />
            </video>

            {/* Backdrop overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/20 pointer-events-none" />

            {/* Hero Overlay Content */}
            <div className="relative z-10 flex flex-col items-start justify-start h-full p-8 md:p-12 pt-20 md:pt-24">
              <h1
                className="text-white text-5xl md:text-6xl lg:text-7xl font-medium leading-tight max-w-xl mb-4"
                style={{ letterSpacing: '-0.04em' }}
              >
                Split. Settle.
                <br />
                Done.
              </h1>

              <p className="text-gray-300 text-base md:text-lg max-w-md mb-8 leading-relaxed font-sans">
                An automated, intelligent expense ledger built for native group splitting and effortless debt simplification.
              </p>

              {/* Pill button "Request Demo" */}
              <Link
                to={token ? '/dashboard' : '/login?mode=register'}
                className="inline-flex items-center gap-3 bg-[#f59e0b] text-black text-base md:text-lg font-bold pl-8 pr-2 py-2 rounded-full hover:bg-[#d97706] transition-colors duration-200 group cursor-pointer shadow-lg shadow-amber-500/20 mb-8"
              >
                <span>Request Demo</span>
                <div className="bg-black rounded-full p-2 group-hover:bg-zinc-900 transition-colors">
                  <ArrowRight className="w-5 h-5 text-white" />
                </div>
              </Link>

              {/* Brand Marquee (inside hero, below button) */}
              <div className="mt-auto w-full max-w-md overflow-hidden pb-2">
                <div className="marquee-track flex w-max">
                  {[...brandLogos, ...brandLogos].map((brand, i) => (
                    <span
                      key={i}
                      className="mx-7 shrink-0 text-gray-300 whitespace-nowrap font-medium inline-block"
                      style={brand.style}
                    >
                      {brand.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* REST OF THE WEBSITE (Dark EquiSplit Theme)                                */}
      {/* ========================================================================= */}
      <div className="bg-[#0C0C0C] text-white">
        {/* Marquee Section */}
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

        {/* Why EquiSplit Section */}
        <section id="about" className="relative min-h-screen flex items-center justify-center px-5 sm:px-8 md:px-10 py-24 sm:py-32 overflow-hidden z-20 bg-[#0A0A0C]">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[42rem] h-[42rem] rounded-full bg-purple-600/8 blur-[160px] pointer-events-none z-0" />

          <div className="flex flex-col items-center justify-center w-full max-w-4xl mx-auto z-20">
            {/* Monospace Eyebrow matching Image 2 */}
            <div className="mb-4 sm:mb-6">
              <FadeIn delay={0} y={20}>
                <span className="font-mono text-xs sm:text-sm uppercase tracking-[0.25em] text-[#84869A] font-medium text-center block">
                  WHY EQUISPLIT
                </span>
              </FadeIn>
            </div>

            {/* Elegant Headline matching Image 2 */}
            <div className="mb-10 sm:mb-12 md:mb-14 px-4">
              <FadeIn delay={0.1} y={30}>
                <h2 className="font-serif text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-normal leading-[1.12] text-center text-white select-none tracking-tight">
                  Fewer payments.
                  <br />
                  <span className="italic font-serif text-[#e5d8a6]">Zero</span> awkward math.
                </h2>
              </FadeIn>
            </div>

            {/* Paragraph Text with Dark-to-White Letter Illumination Animation */}
            <div className="mb-12 sm:mb-16 md:mb-20 px-4 w-full">
              <AnimatedText 
                text="Splitting a bill five ways is easy. Untangling six months of shared rent, dinners, and trips isn't — until the ledger does it for you."
                className="font-sans font-normal text-center leading-relaxed max-w-[640px] text-[clamp(1.05rem,2vw,1.4rem)] mx-auto"
                baseColor="rgba(255, 255, 255, 0.16)"
                activeColor="#ffffff"
              />
            </div>
          </div>
        </section>

        {/* Features Section */}
        <FeaturesSection />

        {/* Showcase Section */}
        <section id="projects" className="bg-[#0C0C0C] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] -mt-10 sm:-mt-12 md:-mt-14 pt-20 pb-40 relative z-30 shadow-[0_-15px_30px_rgba(0,0,0,0.5)]">
          <div className="px-5 sm:px-8 md:px-10 mb-10 md:mb-14">
            <FadeIn delay={0} y={40}>
              <h2 className="hero-heading font-black uppercase leading-none tracking-tight text-[clamp(3rem,12vw,160px)] text-center w-full">
                Showcase
              </h2>
            </FadeIn>
          </div>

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

        {/* Register Section */}
        <RegisterSection />

        {/* CTA Section */}
        <section id="contact" className="relative bg-[#0C0C0C] py-28 px-6 border-t border-[#D7E2EA]/10 flex flex-col items-center text-center z-20">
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

          <footer className="w-full mt-28 border-t border-[#D7E2EA]/5 pt-8 text-[#D7E2EA]/30 text-xs flex flex-col sm:flex-row justify-between items-center gap-4 z-10">
            <p>&copy; {new Date().getFullYear()} EquiSplit Labs. Settle fair, live balanced.</p>
            <div className="flex gap-6 font-medium">
              <a href="#" className="hover:text-[#D7E2EA]/60 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-[#D7E2EA]/60 transition-colors">Terms of Service</a>
            </div>
          </footer>
        </section>
      </div>
    </div>
  );
}
