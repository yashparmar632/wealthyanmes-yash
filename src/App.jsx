import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Lenis from '@studio-freight/lenis';

// ── THEME TOKENS ────────────────────────────────────────────────────────────
const DARK = {
  bg:           "#0D1B2A",
  bg2:          "#162333",
  bg3:          "#1a2d40",
  bg4:          "#1E1E2E",
  text:         "#FFFFFF",
  text2:        "#F8F5EF",
  muted:        "#9CA3AF",
  muted2:       "#6B7280",
  gold:         "#C9A84C",
  goldLight:    "#E8C96A",
  goldTint:     "rgba(201,168,76,0.15)",
  goldDim:      "rgba(201,168,76,0.10)",
  goldBorder:   "rgba(201,168,76,0.30)",
  cardBg:       "rgba(255,255,255,0.03)",
  cardBorder:   "rgba(255,255,255,0.08)",
  sectionBorder:"rgba(255,255,255,0.05)",
  pillBg:       "rgba(201,168,76,0.10)",
  inputBg:      "rgba(255,255,255,0.05)",
  trustBg:      "rgba(255,255,255,0.03)",
  trustBorder:  "rgba(255,255,255,0.07)",
  tickerBg:     "rgba(201,168,76,0.07)",
  divider:      "rgba(255,255,255,0.07)",
  footerBg:     "#1E1E2E",
  modalBg:      "#1a2d40",
  hiwMidBg:     "rgba(201,168,76,0.06)",
  hiwColBorder: "rgba(255,255,255,0.06)",
  tagCatBg:     "rgba(255,255,255,0.06)",
  tagCatColor:  "#9CA3AF",
  navBg:        "rgba(13,27,42,0.92)",
  shadowCard:   "0 8px 32px rgba(0,0,0,0.4)",
  catBg:        "#1a2d40",
  green:        "#10B981",
};

const LIGHT = {
  bg:           "#F5EFE4",
  bg2:          "#F8F5EF",
  bg3:          "#EDE5D8",
  bg4:          "#DDD4C2",
  text:         "#0D1B2A",
  text2:        "#1a2d40",
  muted:        "#5A4E3A",
  muted2:       "#7A6E5A",
  gold:         "#A8831E",
  goldLight:    "#C9A84C",
  goldTint:     "#F5E6C0",
  goldDim:      "rgba(168,131,30,0.10)",
  goldBorder:   "rgba(168,131,30,0.30)",
  cardBg:       "#FFFFFF",
  cardBorder:   "rgba(168,131,30,0.35)",
  sectionBorder:"rgba(0,0,0,0.06)",
  pillBg:       "rgba(168,131,30,0.10)",
  inputBg:      "rgba(255,255,255,0.80)",
  trustBg:      "#FFFFFF",
  trustBorder:  "rgba(168,131,30,0.20)",
  tickerBg:     "rgba(168,131,30,0.08)",
  divider:      "rgba(0,0,0,0.08)",
  footerBg:     "#DDD4C2",
  modalBg:      "#F0E8D8",
  hiwMidBg:     "#F5E6C0",
  hiwColBorder: "rgba(0,0,0,0.07)",
  tagCatBg:     "#F5E6C0",
  tagCatColor:  "#7A5B0A",
  navBg:        "rgba(245,239,228,0.94)",
  shadowCard:   "0 4px 20px rgba(0,0,0,0.10), 0 1px 4px rgba(0,0,0,0.08)",
  catBg:        "#FFFFFF",
  green:        "#10B981",
};

// ── STATIC DATA ──────────────────────────────────────────────────────────────
const domains = [
  { name: "Forge.ai",       price: "$48,000",  tld: ".AI",  category: "AI & Tech",  hot: true,  featured: false, searches: "22K/mo" },
  { name: "VaultX.io",      price: "$31,500",  tld: ".IO",  category: "Finance",    hot: false, featured: true,  searches: "18K/mo" },
  { name: "Nexara.com",     price: "$75,000",  tld: ".COM", category: "Brandable",  hot: false, featured: false, searches: "9K/mo"  },
  { name: "CryptoEdge.com", price: "$120,000", tld: ".COM", category: "Crypto",     hot: false, featured: true,  searches: "41K/mo" },
  { name: "HealthAxis.co",  price: "$22,000",  tld: ".CO",  category: "Health",     hot: false, featured: false, searches: "14K/mo" },
  { name: "Lumio.io",       price: "$19,800",  tld: ".IO",  category: "Brandable",  hot: true,  featured: false, searches: "7K/mo"  },
];

const CatIcon = ({ type, size = 24, color = "currentColor" }) => {
  const s = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" };
  const icons = {
    ai:      <svg {...s}><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h3a3 3 0 0 1 3 3v1h1a2 2 0 0 1 0 4h-1v1a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3v-1H5a2 2 0 0 1 0-4h1v-1a3 3 0 0 1 3-3h3V5.73A2 2 0 0 1 10 4a2 2 0 0 1 2-2z"/><circle cx="9.5" cy="12.5" r="1"/><circle cx="14.5" cy="12.5" r="1"/></svg>,
    finance: <svg {...s}><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
    tech:    <svg {...s}><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>,
    health:  <svg {...s}><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>,
    estate:  <svg {...s}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
    ecom:    <svg {...s}><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>,
    travel:  <svg {...s}><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>,
    legal:   <svg {...s}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  };
  return icons[type] || null;
};

const categories = [
  { name: "AI & Automation",  icon: "ai",     count: 312 },
  { name: "Finance & Crypto", icon: "finance", count: 487 },
  { name: "Tech & Software",  icon: "tech",    count: 634 },
  { name: "Health & Wellness",icon: "health",  count: 218 },
  { name: "Real Estate",      icon: "estate",  count: 156 },
  { name: "E-Commerce",       icon: "ecom",    count: 293 },
  { name: "Travel & Luxury",  icon: "travel",  count: 174 },
  { name: "Legal & Pro",      icon: "legal",   count: 98  },
];

const testimonials = [
  { quote: "Found our brand name in under 10 minutes. The domain WealthyNames had was perfect — Forge.ai. Worth every penny.", name: "Marcus Chen",  role: "Founder, Forge AI"   },
  { quote: "As a domain investor, this is the most serious marketplace I've used. The curation is exceptional and the process is seamless.", name: "Priya Nair",   role: "Domain Investor"    },
  { quote: "We acquired CryptoEdge.com through WealthyNames. The escrow process was smooth and the team was incredibly professional.", name: "James O'Brien", role: "CEO, CryptoEdge"   },
];

const sales = [
  "🔥 Nexara.com — $75,000", "⚡ AIForge.io — $42,000",
  "💎 CryptoVault.com — $210,000", "🔥 Lumio.io — $19,800",
  "⚡ HealthAxis.co — $22,000",  "💎 TradeSphere.com — $88,000",
];

// ── COMPONENT ────────────────────────────────────────────────────────────────
export default function WealthyNamesDemo() {
  const [isDark,         setIsDark]         = useState(true);
  const [activeNav,      setActiveNav]      = useState("Browse Domains");
  const [search,         setSearch]         = useState("");
  const [scrolled,       setScrolled]       = useState(false);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [offerDomain,    setOfferDomain]    = useState(null);
  const [knobBounce,     setKnobBounce]     = useState(false);

  const T = isDark ? DARK : LIGHT;
  const ff = {
    heading: "'Playfair Display', Georgia, serif",
    body:    "'DM Sans', sans-serif",
  };

  // ── EFFECTS ────────────────────────────────────────────────────────────────
  useEffect(() => {
    // 1. Initialize Lenis for Smooth Inertial Scrolling (Spaceship-style)
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Fonts & Global CSS
    const link = document.createElement("link");
    link.rel  = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,900;1,400&family=DM+Sans:wght@300;400;500;600&display=swap";
    document.head.appendChild(link);

    const style = document.createElement("style");
    style.textContent = `
      @keyframes goldPulse   { 0%,100%{box-shadow:0 0 0 0 rgba(201,168,76,0)} 50%{box-shadow:0 0 18px 6px rgba(201,168,76,0.28)} }
      @keyframes goldPulseL  { 0%,100%{box-shadow:0 0 0 0 rgba(168,131,30,0)} 50%{box-shadow:0 0 18px 6px rgba(168,131,30,0.22)} }
      @keyframes ticker      { from{transform:translateX(0)} to{transform:translateX(-50%)} }
      @keyframes knobBounce  { 0%{transform:scale(1)} 40%{transform:scale(1.3)} 70%{transform:scale(0.9)} 100%{transform:scale(1)} }
      @keyframes meshDrift   { 0%{transform:translate(0,0) scale(1)} 33%{transform:translate(40px,-30px) scale(1.08)} 66%{transform:translate(-30px,20px) scale(0.95)} 100%{transform:translate(0,0) scale(1)} }
      @keyframes meshDrift2  { 0%{transform:translate(0,0) scale(1)} 33%{transform:translate(-50px,40px) scale(1.06)} 66%{transform:translate(30px,-20px) scale(0.97)} 100%{transform:translate(0,0) scale(1)} }
      @keyframes meshDrift3  { 0%{transform:translate(0,0)} 50%{transform:translate(20px,30px)} 100%{transform:translate(0,0)} }
      
      /* Spaceship interactive glow effects */
      .spaceship-card {
        transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.4s ease;
      }
      .spaceship-card:hover {
        transform: translateY(-8px) scale(1.02);
      }
      .spaceship-card-dark:hover  { box-shadow: 0 12px 40px rgba(0,0,0,0.6), 0 0 25px 5px rgba(201,168,76,0.15) !important; border-color: rgba(201,168,76,0.4) !important; }
      .spaceship-card-light:hover { box-shadow: 0 12px 40px rgba(0,0,0,0.1), 0 0 25px 5px rgba(168,131,30,0.15) !important; border-color: rgba(168,131,30,0.4) !important; }
      
      .knob-bounce  { animation: knobBounce 0.4s cubic-bezier(0.34,1.56,0.64,1); }
      .btn-pulse-dark  { animation: goldPulse  3s ease infinite; }
      .btn-pulse-light { animation: goldPulseL 3s ease infinite; }
    `;
    document.head.appendChild(style);

    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    const iv = setInterval(() => setTestimonialIdx(i => (i + 1) % testimonials.length), 4200);

    return () => { 
      window.removeEventListener("scroll", onScroll); 
      clearInterval(iv); 
      lenis.destroy();
    };
  }, []);

  const toggleTheme = () => {
    setIsDark(d => !d);
    setKnobBounce(true);
    setTimeout(() => setKnobBounce(false), 420);
  };

  const filtered = domains.filter(d =>
    !search ||
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.category.toLowerCase().includes(search.toLowerCase())
  );

  const btnGold = (extra = {}) => ({
    background: T.gold, color: "#0D1B2A", border: "none", borderRadius: 7,
    fontFamily: ff.body, fontWeight: 700, cursor: "pointer",
    transition: "all 0.2s", ...extra,
  });
  const btnGhost = (extra = {}) => ({
    background: "transparent", color: T.gold,
    border: `1.5px solid ${T.goldBorder}`, borderRadius: 7,
    fontFamily: ff.body, fontWeight: 500, cursor: "pointer",
    transition: "all 0.2s", ...extra,
  });
  const inputStyle = (extra = {}) => ({
    background: T.inputBg, border: `1px solid ${T.goldBorder}`,
    borderRadius: 8, color: T.text, fontFamily: ff.body, outline: "none", ...extra,
  });

  // Framer Motion Animation Variants for Staggered Reveal
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: "spring", stiffness: 100, damping: 20 }
    }
  };

  return (
    <div style={{ fontFamily: ff.body, background: T.bg, color: T.text, minHeight: "100vh",
                  overflowX: "hidden", transition: "background 0.4s, color 0.4s" }}>

      {/* ── NAVBAR ── */}
      <nav style={{
        position: "sticky", top: 0, zIndex: 100,
        background: scrolled ? T.navBg : (isDark ? "rgba(13,27,42,0.7)" : "rgba(245,239,228,0.80)"),
        backdropFilter: "blur(18px)",
        borderBottom: `1px solid ${scrolled ? T.goldBorder : "transparent"}`,
        transition: "all 0.35s ease",
        padding: "0 2rem",
      }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex",
                      alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <div style={{ fontFamily: ff.heading, fontSize: 20, fontWeight: 700, color: T.gold }}>
            WealthyNames<span style={{ color: T.muted2, fontWeight: 300 }}>.com</span>
          </div>
          <div style={{ display: "flex", gap: 26, alignItems: "center" }}>
            {["Browse Domains", "Sell", "Appraisal", "Blog"].map(item => (
              <span key={item} onClick={() => setActiveNav(item)} style={{
                fontSize: 13.5, fontWeight: 500, cursor: "pointer", letterSpacing: "0.2px",
                color: activeNav === item ? T.gold : T.muted,
                transition: "color 0.2s",
              }}>{item}</span>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <button onClick={toggleTheme} title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"} style={{
              display: "flex", alignItems: "center", gap: 8, background: T.bg3, border: `1.5px solid ${T.goldBorder}`,
              borderRadius: 30, padding: "5px 14px 5px 7px", cursor: "pointer", transition: "all 0.35s ease", fontFamily: ff.body,
            }}>
              <span className={knobBounce ? "knob-bounce" : ""} style={{
                width: 26, height: 26, borderRadius: "50%", background: T.gold, display: "flex", alignItems: "center",
                justifyContent: "center", fontSize: 14, flexShrink: 0, transition: "background 0.3s",
              }}>
                {isDark ? "🌙" : "☀️"}
              </span>
              <span style={{ fontSize: 11, fontWeight: 700, color: T.gold, letterSpacing: "0.8px" }}>
                {isDark ? "DARK" : "LIGHT"}
              </span>
            </button>
            <span style={{ fontSize: 13, color: T.muted, cursor: "pointer" }}>Login</span>
            <button style={btnGold({ padding: "8px 18px", fontSize: 13 })}>Get Started</button>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section style={{
        minHeight: "92vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        textAlign: "center", padding: "4rem 2rem 3rem", position: "relative", overflow: "hidden", background: T.bg, transition: "background 0.4s",
      }}>
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
          <div style={{
            position: "absolute", top: "-10%", left: "-5%", width: 600, height: 600, borderRadius: "50%",
            background: isDark ? "radial-gradient(circle, rgba(201,168,76,0.13) 0%, transparent 65%)" : "radial-gradient(circle, rgba(168,131,30,0.14) 0%, transparent 65%)",
            animation: "meshDrift 18s ease-in-out infinite",
          }} />
          <div style={{
            position: "absolute", bottom: "-15%", right: "-8%", width: 500, height: 500, borderRadius: "50%",
            background: isDark ? "radial-gradient(circle, rgba(201,168,76,0.09) 0%, transparent 65%)" : "radial-gradient(circle, rgba(168,131,30,0.10) 0%, transparent 65%)",
            animation: "meshDrift2 22s ease-in-out infinite",
          }} />
          <div style={{
            position: "absolute", inset: 0, opacity: isDark ? 0.04 : 0.06,
            backgroundImage: `linear-gradient(${isDark ? "rgba(201,168,76,1)" : "rgba(168,131,30,0.5)"} 1px, transparent 1px),
                              linear-gradient(90deg, ${isDark ? "rgba(201,168,76,1)" : "rgba(168,131,30,0.5)"} 1px, transparent 1px)`,
            backgroundSize: "55px 55px", transition: "opacity 0.4s",
          }} />
        </div>

        {/* Framer Motion for Hero Fade-in */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
          style={{ position: "relative", maxWidth: 820 }}
        >
          <div style={{ display: "inline-flex", alignItems: "center", gap: 7, background: T.pillBg, border: `1px solid ${T.goldBorder}`, borderRadius: 20, padding: "5px 14px", marginBottom: 24 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#10B981", boxShadow: "0 0 6px #10B981", flexShrink: 0 }} />
            <span style={{ fontSize: 11, color: T.gold, fontWeight: 700, letterSpacing: "1px" }}>THE WORLD'S MOST EXCLUSIVE DOMAIN MARKETPLACE</span>
          </div>
          <h1 style={{ fontFamily: ff.heading, fontSize: "clamp(36px,6vw,68px)", fontWeight: 900, lineHeight: 1.1, letterSpacing: "-1.5px", marginBottom: 18, color: T.text }}>
            Own the Name.<br />
            <span style={{ color: T.gold, fontStyle: "italic" }}>Own the Future.</span>
          </h1>
          <p style={{ fontSize: 16, color: T.muted, lineHeight: 1.7, maxWidth: 490, margin: "0 auto 30px" }}>
            10,000+ premium domains curated for founders, investors, and enterprises who know the right name changes everything.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", marginBottom: 36, flexWrap: "wrap" }}>
            <button style={{ ...btnGold({ padding: "14px 28px", fontSize: 15, borderRadius: 9 }), animation: "goldPulse 3s ease infinite" }}>Browse Premium Domains →</button>
            <button style={btnGhost({ padding: "14px 22px", fontSize: 15 })}>Get Free Appraisal</button>
          </div>
          
          <div style={{ display: "flex", alignItems: "center", background: T.inputBg, border: `1px solid ${T.goldBorder}`, borderRadius: 10, padding: "4px 4px 4px 16px", maxWidth: 520, margin: "0 auto 42px", backdropFilter: "blur(8px)", transition: "background 0.4s" }}>
            <span style={{ display: "flex", alignItems: "center", marginRight: 8, opacity: 0.45 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            </span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search domains — try 'forge', 'crypto', 'ai'…" style={{ flex: 1, background: "none", border: "none", outline: "none", color: T.text, fontSize: 13.5, fontFamily: ff.body, padding: "9px 0" }} />
            <button style={btnGold({ padding: "10px 20px", fontSize: 13, borderRadius: 7 })}>Search</button>
          </div>
        </motion.div>
      </section>

      {/* ── SALES TICKER ── */}
      <div style={{ background: T.tickerBg, borderTop: `1px solid ${T.goldBorder}`, borderBottom: `1px solid ${T.goldBorder}`, padding: "11px 0", overflow: "hidden", transition: "background 0.4s" }}>
        <div style={{ display: "flex", animation: "ticker 28s linear infinite", width: "max-content" }}>
          {[...sales, ...sales].map((s, i) => (
            <span key={i} style={{ whiteSpace: "nowrap", fontSize: 12.5, color: T.gold, fontWeight: 500, padding: "0 36px" }}>{s}</span>
          ))}
        </div>
      </div>

      {/* ── FEATURED DOMAINS (WITH STAGGERED REVEALS) ── */}
      <section style={{ padding: "80px 2rem", maxWidth: 1100, margin: "0 auto" }}>
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 30 }}>
          <div>
            <p style={{ fontSize: 11, letterSpacing: "2px", color: T.gold, fontWeight: 700, marginBottom: 6, textTransform: "uppercase" }}>Curated Selection</p>
            <h2 style={{ fontFamily: ff.heading, fontSize: 32, fontWeight: 700, color: T.text, margin: 0 }}>Hand-Picked Premium Domains</h2>
          </div>
          <button style={btnGhost({ padding: "9px 18px", fontSize: 13 })}>View All Domains →</button>
        </motion.div>

        {/* The "Spaceship" layout animation for the grid */}
        <motion.div 
          variants={containerVariants} 
          initial="hidden" 
          whileInView="visible" 
          viewport={{ once: true, margin: "-100px" }}
          style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 18 }}
        >
          <AnimatePresence>
            {filtered.map((d) => (
              <motion.div 
                layout
                variants={itemVariants}
                key={d.name} 
                className={`spaceship-card ${isDark ? "spaceship-card-dark" : "spaceship-card-light"}`}
                style={{
                  background: T.cardBg, backdropFilter: "blur(12px)",
                  border: `1px solid ${d.featured ? T.goldBorder : T.cardBorder}`,
                  borderRadius: 14, padding: "22px 20px", cursor: "pointer",
                  position: "relative", overflow: "hidden",
                  boxShadow: isDark ? (d.featured ? `0 0 0 1px ${T.goldBorder}, ${T.shadowCard}` : T.shadowCard) : (d.featured ? `0 0 0 1px ${T.goldBorder}, ${T.shadowCard}` : T.shadowCard),
                }}>
                {d.hot && <span style={{ position: "absolute", top: 12, right: 12, background: "#EF4444", color: "#fff", fontSize: 9, fontWeight: 700, padding: "3px 9px", borderRadius: 4, letterSpacing: "0.5px" }}>HOT</span>}
                {d.featured && <span style={{ position: "absolute", top: 12, right: 12, background: T.gold, color: "#0D1B2A", fontSize: 9, fontWeight: 700, padding: "3px 9px", borderRadius: 4, letterSpacing: "0.5px" }}>FEATURED</span>}
                <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
                  <span style={{ background: T.goldDim, border: `1px solid ${T.goldBorder}`, borderRadius: 4, padding: "2px 8px", fontSize: 10, fontWeight: 700, color: T.gold, letterSpacing: "0.5px" }}>{d.tld}</span>
                  <span style={{ background: T.tagCatBg, borderRadius: 4, padding: "2px 8px", fontSize: 10, color: T.tagCatColor }}>{d.category}</span>
                </div>
                <div style={{ fontFamily: ff.heading, fontSize: 24, fontWeight: 700, marginBottom: 5, color: T.text }}>{d.name}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11.5, color: T.muted2, marginBottom: 14 }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                  {d.searches} avg searches/mo
                </div>
                <div style={{ fontFamily: ff.heading, fontSize: 20, fontWeight: 700, color: T.gold, marginBottom: 16 }}>{d.price}</div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => setOfferDomain(d)} style={btnGhost({ flex: 1, padding: "9px 0", fontSize: 12 })}>Make Offer</button>
                  <button style={btnGold({ flex: 1, padding: "9px 0", fontSize: 12 })}>Buy Now</button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* ── CATEGORIES ── */}
      <section style={{ padding: "80px 2rem", maxWidth: 1100, margin: "0 auto" }}>
        <p style={{ fontSize: 11, letterSpacing: "2px", color: T.gold, fontWeight: 700, marginBottom: 6, textTransform: "uppercase" }}>Browse by Niche</p>
        <h2 style={{ fontFamily: ff.heading, fontSize: 32, fontWeight: 700, color: T.text, marginBottom: 30 }}>Domain Categories</h2>
        
        <motion.div 
          variants={containerVariants} 
          initial="hidden" 
          whileInView="visible" 
          viewport={{ once: true, margin: "-50px" }}
          style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }}
        >
          {categories.map((cat) => (
            <motion.div 
              variants={itemVariants}
              key={cat.name} 
              className={`spaceship-card ${isDark ? "spaceship-card-dark" : "spaceship-card-light"}`}
              style={{
                background: T.catBg, border: `1px solid ${T.cardBorder}`,
                borderRadius: 12, padding: "20px 18px", cursor: "pointer",
                boxShadow: isDark ? "none" : T.shadowCard,
              }}>
              <div style={{ color: T.gold, marginBottom: 10 }}><CatIcon type={cat.icon} size={24} color={T.gold} /></div>
              <div style={{ fontSize: 14, fontWeight: 600, color: T.text, marginBottom: 3 }}>{cat.name}</div>
              <div style={{ fontSize: 11.5, color: T.muted2 }}>{cat.count} domains</div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── MAKE OFFER MODAL (WITH SPRING PHYSICS) ── */}
      <AnimatePresence>
        {offerDomain && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.70)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center" }} 
            onClick={() => setOfferDomain(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 30, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              style={{ background: T.modalBg, border: `1px solid ${T.goldBorder}`, borderRadius: 16, padding: "32px", width: 400, maxWidth: "90vw" }} 
              onClick={e => e.stopPropagation()}
            >
              <h3 style={{ fontFamily: ff.heading, fontSize: 21, fontWeight: 700, marginBottom: 4, color: T.text }}>Make an Offer</h3>
              <div style={{ fontFamily: ff.heading, fontSize: 26, fontWeight: 700, color: T.gold, marginBottom: 16 }}>{offerDomain.name}</div>
              <p style={{ fontSize: 13, color: T.muted2, marginBottom: 18 }}>
                Listed at <strong style={{ color: T.text }}>{offerDomain.price}</strong>. Enter your offer below.
              </p>
              <input placeholder="Your offer (e.g. $35,000)" style={inputStyle({ width: "100%", padding: "11px 14px", fontSize: 14, marginBottom: 12, boxSizing: "border-box" })} />
              <input placeholder="Your email address" style={inputStyle({ width: "100%", padding: "11px 14px", fontSize: 14, marginBottom: 20, boxSizing: "border-box", border: `1px solid ${T.sectionBorder}` })} />
              <button style={btnGold({ width: "100%", padding: "13px", fontSize: 14, borderRadius: 8 })}>Submit Offer</button>
              <button onClick={() => setOfferDomain(null)} style={{ width: "100%", background: "transparent", color: T.muted2, border: "none", padding: "10px", fontSize: 13, cursor: "pointer", fontFamily: ff.body, marginTop: 4 }}>
                Cancel
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}