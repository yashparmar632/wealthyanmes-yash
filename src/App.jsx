import { useState, useEffect, useRef, useCallback } from "react";

// ── Scroll animation hook ──────────────────────────────────────────────────
function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setInView(true); },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

// ── Animated counter ──────────────────────────────────────────────────────
function Counter({ end, suffix = "", duration = 2000 }) {
  const [count, setCount] = useState(0);
  const [ref, inView] = useInView(0.5);
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = end / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, end, duration]);
  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

// ── Particle Canvas ───────────────────────────────────────────────────────
function ParticleCanvas() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let raf;
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener("resize", resize);

    const particles = Array.from({ length: 80 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.5 + 0.3,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      alpha: Math.random() * 0.5 + 0.2,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(201,168,76,${p.alpha})`;
        ctx.fill();
      });
      // Draw connecting lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(201,168,76,${0.08 * (1 - dist / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.7 }} />;
}

// ── Animated Section Wrapper ──────────────────────────────────────────────
function Reveal({ children, delay = 0, direction = "up", className = "" }) {
  const [ref, inView] = useInView();
  const transforms = { up: "translateY(50px)", left: "translateX(-50px)", right: "translateX(50px)", none: "none" };
  return (
    <div ref={ref} className={className} style={{
      opacity: inView ? 1 : 0,
      transform: inView ? "none" : transforms[direction],
      transition: `opacity 0.8s ease ${delay}s, transform 0.8s cubic-bezier(0.16,1,0.3,1) ${delay}s`,
    }}>
      {children}
    </div>
  );
}

// ── Domain data ───────────────────────────────────────────────────────────
const DOMAINS = [
  { name: "Venture.ai", price: "$125,000", tld: ".AI", cat: "Tech", hot: true, score: 98 },
  { name: "NeoBank.com", price: "$88,000", tld: ".COM", cat: "Finance", featured: true, score: 95 },
  { name: "HealthFlow.io", price: "$32,000", tld: ".IO", cat: "Health", score: 89 },
  { name: "MetaLand.com", price: "$210,000", tld: ".COM", cat: "Real Estate", hot: true, score: 97 },
  { name: "SwiftPay.co", price: "$47,500", tld: ".CO", cat: "Finance", featured: true, score: 91 },
  { name: "Cognify.ai", price: "$56,000", tld: ".AI", cat: "AI", score: 93 },
  { name: "LuxVilla.com", price: "$145,000", tld: ".COM", cat: "Real Estate", score: 92 },
  { name: "TradeMind.com", price: "$63,000", tld: ".COM", cat: "Finance", featured: true, score: 88 },
];

const CATEGORIES = [
  { name: "Tech & Software", icon: "⬡", gradient: "linear-gradient(135deg,#0f2744,#1a3a5c)" },
  { name: "Finance & Crypto", icon: "◈", gradient: "linear-gradient(135deg,#1a2a0f,#2a4a1a)" },
  { name: "Health & Wellness", icon: "◉", gradient: "linear-gradient(135deg,#1a0f2a,#2a1a3a)" },
  { name: "Real Estate", icon: "▲", gradient: "linear-gradient(135deg,#2a1a0f,#4a2a1a)" },
  { name: "AI & Automation", icon: "⬡", gradient: "linear-gradient(135deg,#0f1a2a,#1a2a3a)" },
  { name: "E-Commerce", icon: "◈", gradient: "linear-gradient(135deg,#2a0f1a,#3a1a2a)" },
  { name: "Travel", icon: "◎", gradient: "linear-gradient(135deg,#0f2a1a,#1a3a2a)" },
  { name: "Legal & Pro", icon: "◇", gradient: "linear-gradient(135deg,#1a1a0f,#2a2a1a)" },
];

const TESTIMONIALS = [
  { name: "James Whitfield", role: "Founder, NovaTech Labs", text: "Acquired our dream domain in 48 hours. The process was seamless and the team was incredibly professional. WealthyNames is in a league of its own." },
  { name: "Sarah Chen", role: "Brand Strategist", text: "I've used every major marketplace. Nothing compares to the curation and buying experience here. My clients are always impressed." },
  { name: "Alejandro Ruiz", role: "Serial Entrepreneur", text: "Sold three domains in under 30 days. The verified buyer pool is real, and the escrow process gave me total peace of mind." },
];

const BLOG_POSTS = [
  { title: "Why Short .COM Domains Are Still Worth Millions in 2026", date: "May 20, 2026", excerpt: "Despite the explosion of new gTLDs, the premium .com remains the undisputed king of digital real estate." },
  { title: "How to Value a Domain Name: A Complete 2026 Guide", date: "May 12, 2026", excerpt: "Understanding domain valuation is part science, part art. We break down every factor that affects price." },
  { title: "Top 10 Domain Sales of All Time and What They Teach Us", date: "May 5, 2026", excerpt: "From Voice.com at $30M to Insurance.com at $35.6M — the deals that defined the industry." },
];

// ── Domain Card ───────────────────────────────────────────────────────────
function DomainCard({ domain, delay = 0 }) {
  const [ref, inView] = useInView();
  const [hovered, setHovered] = useState(false);
  return (
    <div ref={ref} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? (hovered ? "translateY(-8px) scale(1.02)" : "translateY(0)") : "translateY(30px)",
        transition: `opacity 0.7s ease ${delay}s, transform 0.5s cubic-bezier(0.16,1,0.3,1) ${inView ? 0 : delay}s`,
        background: hovered ? "rgba(201,168,76,0.06)" : "rgba(255,255,255,0.03)",
        backdropFilter: "blur(12px)",
        border: `1px solid ${hovered ? "rgba(201,168,76,0.5)" : "rgba(201,168,76,0.15)"}`,
        borderRadius: 16,
        padding: "24px 24px 20px",
        cursor: "pointer",
        position: "relative",
        overflow: "hidden",
        boxShadow: hovered ? "0 20px 60px rgba(201,168,76,0.12), 0 0 0 1px rgba(201,168,76,0.3)" : "0 4px 24px rgba(0,0,0,0.3)",
      }}>
      {domain.hot && (
        <span style={{ position: "absolute", top: 14, right: 14, background: "linear-gradient(135deg,#C9A84C,#e8c56b)", color: "#0D1B2A", fontSize: 10, fontWeight: 800, padding: "3px 8px", borderRadius: 20, letterSpacing: "0.08em", textTransform: "uppercase" }}>🔥 Hot</span>
      )}
      {domain.featured && !domain.hot && (
        <span style={{ position: "absolute", top: 14, right: 14, background: "rgba(201,168,76,0.15)", color: "#C9A84C", fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 20, border: "1px solid rgba(201,168,76,0.3)", letterSpacing: "0.08em" }}>Featured</span>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
        <span style={{ background: "rgba(201,168,76,0.1)", color: "#C9A84C", fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 6, border: "1px solid rgba(201,168,76,0.2)" }}>{domain.tld}</span>
        <span style={{ background: "rgba(255,255,255,0.05)", color: "#6B7280", fontSize: 11, padding: "2px 8px", borderRadius: 6 }}>{domain.cat}</span>
      </div>
      <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 22, fontWeight: 700, color: "#fff", letterSpacing: "-0.01em", marginBottom: 6 }}>{domain.name}</div>
      <div style={{ color: "#C9A84C", fontSize: 22, fontWeight: 700, fontFamily: "'DM Sans', sans-serif", marginBottom: 12 }}>{domain.price}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
        <div style={{ flex: 1, height: 3, background: "rgba(255,255,255,0.07)", borderRadius: 2, overflow: "hidden" }}>
          <div style={{ width: `${domain.score}%`, height: "100%", background: "linear-gradient(90deg,#C9A84C,#e8c56b)", borderRadius: 2 }} />
        </div>
        <span style={{ color: "#C9A84C", fontSize: 11, fontWeight: 600 }}>Score {domain.score}</span>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button style={{ flex: 1, padding: "9px 0", background: "transparent", border: "1px solid rgba(201,168,76,0.4)", color: "#C9A84C", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s" }}>Make Offer</button>
        <button style={{ flex: 1, padding: "9px 0", background: "linear-gradient(135deg,#C9A84C,#a8882e)", color: "#0D1B2A", borderRadius: 8, fontSize: 12, fontWeight: 700, border: "none", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s" }}>Buy Now</button>
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────
export default function WealthyNames() {
  const [scrollY, setScrollY] = useState(0);
  const [navSolid, setNavSolid] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [tickerIdx, setTickerIdx] = useState(0);
  const [appraisalEmail, setAppraisalEmail] = useState("");
  const [appraisalDomain, setAppraisalDomain] = useState("");

  const tickers = [
    "🔥 quantum.ai just sold for $148,000",
    "🔥 nexabank.com just sold for $95,500",
    "🔥 vaultify.io just sold for $41,200",
    "🔥 medcore.com just sold for $210,000",
  ];

  useEffect(() => {
    const onScroll = () => { setScrollY(window.scrollY); setNavSolid(window.scrollY > 60); };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setActiveTestimonial(i => (i + 1) % TESTIMONIALS.length), 4500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setTickerIdx(i => (i + 1) % tickers.length), 3000);
    return () => clearInterval(t);
  }, []);

  const filtered = DOMAINS.filter(d => d.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div style={{ fontFamily: "'DM Sans', 'Inter', sans-serif", background: "#0D1B2A", color: "#fff", minHeight: "100vh", overflowX: "hidden" }}>

      {/* Google Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #0D1B2A; } ::-webkit-scrollbar-thumb { background: #C9A84C; border-radius: 2px; }
        @keyframes ticker-slide { 0% { transform: translateY(100%); opacity: 0; } 10% { transform: translateY(0); opacity: 1; } 90% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(-100%); opacity: 0; } }
        @keyframes float { 0%,100% { transform: translateY(0px) rotate(0deg); } 50% { transform: translateY(-18px) rotate(2deg); } }
        @keyframes float2 { 0%,100% { transform: translateY(0px) rotate(0deg); } 50% { transform: translateY(-12px) rotate(-2deg); } }
        @keyframes pulse-gold { 0%,100% { box-shadow: 0 0 20px rgba(201,168,76,0.3); } 50% { box-shadow: 0 0 40px rgba(201,168,76,0.6); } }
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        @keyframes gradient-shift { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
        .nav-link { color: rgba(255,255,255,0.75); text-decoration: none; font-size: 14px; font-weight: 500; letter-spacing: 0.02em; transition: color 0.2s; position: relative; }
        .nav-link:hover { color: #C9A84C; }
        .nav-link::after { content: ''; position: absolute; bottom: -4px; left: 0; width: 0; height: 1px; background: #C9A84C; transition: width 0.25s; }
        .nav-link:hover::after { width: 100%; }
        .gold-btn { background: linear-gradient(135deg,#C9A84C,#a8882e); color: #0D1B2A; border: none; border-radius: 8px; padding: 11px 24px; font-weight: 700; font-size: 14px; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: transform 0.2s, box-shadow 0.2s; animation: pulse-gold 3s infinite; }
        .gold-btn:hover { transform: translateY(-1px); box-shadow: 0 8px 30px rgba(201,168,76,0.4); }
        .ghost-btn { background: transparent; color: #C9A84C; border: 1px solid rgba(201,168,76,0.5); border-radius: 8px; padding: 11px 24px; font-weight: 600; font-size: 14px; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.2s; }
        .ghost-btn:hover { background: rgba(201,168,76,0.1); border-color: #C9A84C; }
        .search-input { background: rgba(255,255,255,0.05); border: 1px solid rgba(201,168,76,0.2); border-radius: 12px; color: #fff; font-size: 15px; font-family: 'DM Sans', sans-serif; outline: none; transition: border-color 0.2s, box-shadow 0.2s; }
        .search-input:focus { border-color: rgba(201,168,76,0.6); box-shadow: 0 0 0 3px rgba(201,168,76,0.1); }
        .search-input::placeholder { color: rgba(255,255,255,0.3); }
        input::placeholder { color: rgba(255,255,255,0.35) !important; }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        padding: "0 40px", height: 68,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        backdropFilter: navSolid ? "blur(20px)" : "none",
        background: navSolid ? "rgba(13,27,42,0.92)" : "transparent",
        borderBottom: navSolid ? "1px solid rgba(201,168,76,0.1)" : "none",
        transition: "all 0.4s ease",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 700, color: "#C9A84C", letterSpacing: "0.02em" }}>WealthyNames</span>
          <span style={{ color: "rgba(201,168,76,0.5)", fontSize: 20, fontWeight: 300, marginTop: -2 }}>.com</span>
        </div>
        <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
          {["Browse Domains", "Sell a Domain", "Appraisal", "Blog", "About"].map(item => (
            <a key={item} href="#" className="nav-link">{item}</a>
          ))}
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <a href="#" className="nav-link">Login</a>
          <button className="gold-btn" style={{ animation: "none" }}>Get Started</button>
        </div>
      </nav>

      {/* ── HERO SECTION ── */}
      <section style={{ position: "relative", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", overflow: "hidden", paddingTop: 68 }}>
        <ParticleCanvas />

        {/* Mesh gradient orbs */}
        <div style={{ position: "absolute", top: "15%", left: "8%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(201,168,76,0.12) 0%, transparent 70%)", animation: "float 8s ease-in-out infinite", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: "20%", right: "10%", width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(201,168,76,0.08) 0%, transparent 70%)", animation: "float2 10s ease-in-out infinite", pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 700, height: 700, borderRadius: "50%", background: "radial-gradient(circle, rgba(13,40,80,0.4) 0%, transparent 60%)", pointerEvents: "none" }} />

        {/* Ticker */}
        <div style={{ position: "absolute", top: 86, width: "100%", display: "flex", justifyContent: "center" }}>
          <div style={{ background: "rgba(201,168,76,0.08)", border: "1px solid rgba(201,168,76,0.2)", borderRadius: 20, padding: "5px 18px", overflow: "hidden", height: 28, minWidth: 280, position: "relative" }}>
            <div key={tickerIdx} style={{ fontSize: 12, color: "#C9A84C", fontWeight: 600, animation: "ticker-slide 3s ease-in-out" }}>{tickers[tickerIdx]}</div>
          </div>
        </div>

        {/* Hero content */}
        <div style={{ position: "relative", zIndex: 2, textAlign: "center", maxWidth: 820, padding: "0 24px" }}>
          <div style={{ opacity: 1, transform: "none", transition: "all 1s" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(201,168,76,0.08)", border: "1px solid rgba(201,168,76,0.2)", borderRadius: 20, padding: "6px 16px", marginBottom: 28, fontSize: 12, color: "#C9A84C", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase" }}>
              ◈ The World's Most Exclusive Domain Marketplace
            </div>

            <h1 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(48px,7vw,88px)", fontWeight: 700, lineHeight: 1.1, letterSpacing: "-0.02em", marginBottom: 24, color: "#fff" }}>
              Own the Name.<br />
              <span style={{ background: "linear-gradient(135deg,#C9A84C,#e8d48a,#C9A84C)", backgroundSize: "200% auto", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", animation: "gradient-shift 4s linear infinite" }}>Own the Future.</span>
            </h1>

            <p style={{ fontSize: 18, color: "rgba(255,255,255,0.6)", lineHeight: 1.7, marginBottom: 36, maxWidth: 560, margin: "0 auto 36px" }}>
              10,000+ premium domains. Trusted by founders, investors, and enterprises worldwide. Curated for those who understand that the right name is everything.
            </p>

            <div style={{ display: "flex", gap: 14, justifyContent: "center", marginBottom: 44 }}>
              <button className="gold-btn" style={{ fontSize: 16, padding: "14px 32px", borderRadius: 12 }}>Browse Premium Domains</button>
              <button className="ghost-btn" style={{ fontSize: 16, padding: "14px 32px", borderRadius: 12 }}>Get Free Appraisal</button>
            </div>

            {/* Search bar */}
            <div style={{ display: "flex", gap: 0, maxWidth: 580, margin: "0 auto", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(201,168,76,0.25)", borderRadius: 14, padding: "6px 6px 6px 18px", alignItems: "center", backdropFilter: "blur(10px)" }}>
              <span style={{ color: "rgba(255,255,255,0.35)", fontSize: 18, marginRight: 10 }}>⌕</span>
              <input className="search-input" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search premium domains..." style={{ flex: 1, border: "none", background: "transparent", padding: "8px 0", fontSize: 15 }} />
              <select style={{ background: "rgba(201,168,76,0.12)", border: "1px solid rgba(201,168,76,0.2)", color: "#C9A84C", borderRadius: 8, padding: "8px 12px", fontSize: 13, fontFamily: "'DM Sans', sans-serif", cursor: "pointer", marginRight: 6 }}>
                <option>All TLDs</option>
                <option>.COM</option>
                <option>.AI</option>
                <option>.IO</option>
                <option>.CO</option>
              </select>
              <button className="gold-btn" style={{ animation: "none", borderRadius: 9, padding: "10px 22px", fontSize: 14 }}>Search</button>
            </div>
          </div>

          {/* Trust stats */}
          <div style={{ display: "flex", gap: 0, justifyContent: "center", marginTop: 60, padding: "24px 32px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(201,168,76,0.1)", borderRadius: 16, backdropFilter: "blur(10px)", flexWrap: "wrap" }}>
            {[
              { label: "Domains Listed", val: 10000, suffix: "+" },
              { label: "In Sales Completed", val: 50, suffix: "M+" },
              { label: "Happy Buyers", val: 5000, suffix: "+" },
              { label: "Success Rate", val: 98, suffix: "%" },
            ].map((stat, i) => (
              <div key={i} style={{ flex: 1, minWidth: 140, textAlign: "center", padding: "8px 24px", borderRight: i < 3 ? "1px solid rgba(201,168,76,0.1)" : "none" }}>
                <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 700, color: "#C9A84C" }}>
                  {stat.label === "In Sales Completed" && "$"}<Counter end={stat.val} suffix={stat.suffix} />
                </div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", marginTop: 4, letterSpacing: "0.05em", textTransform: "uppercase" }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={{ position: "absolute", bottom: 32, left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, opacity: 0.5 }}>
          <span style={{ fontSize: 11, letterSpacing: "0.15em", textTransform: "uppercase", color: "#C9A84C" }}>Scroll</span>
          <div style={{ width: 1, height: 40, background: "linear-gradient(to bottom, #C9A84C, transparent)" }} />
        </div>
      </section>

      {/* ── MARQUEE LOGOS ── */}
      <div style={{ padding: "20px 0", borderTop: "1px solid rgba(201,168,76,0.08)", borderBottom: "1px solid rgba(201,168,76,0.08)", overflow: "hidden", background: "rgba(255,255,255,0.01)" }}>
        <div style={{ display: "flex", animation: "marquee 25s linear infinite", width: "max-content", gap: 60, alignItems: "center" }}>
          {["As seen in", "TechCrunch", "Forbes", "Bloomberg", "The Verge", "Wired", "Domain Investor", "DNjournal", "As seen in", "TechCrunch", "Forbes", "Bloomberg", "The Verge", "Wired", "Domain Investor", "DNjournal"].map((t, i) => (
            <span key={i} style={{ fontSize: t === "As seen in" ? 11 : 15, color: t === "As seen in" ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.18)", fontWeight: t === "As seen in" ? 400 : 600, letterSpacing: "0.08em", textTransform: "uppercase", whiteSpace: "nowrap" }}>{t}</span>
          ))}
        </div>
      </div>

      {/* ── FEATURED DOMAINS ── */}
      <section style={{ padding: "100px 40px", maxWidth: 1200, margin: "0 auto" }}>
        <Reveal>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 52 }}>
            <div>
              <span style={{ fontSize: 12, color: "#C9A84C", fontWeight: 600, letterSpacing: "0.15em", textTransform: "uppercase" }}>◈ Curated Selection</span>
              <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(32px,4vw,52px)", fontWeight: 700, marginTop: 8, lineHeight: 1.2 }}>Hand-Picked Premium Domains</h2>
            </div>
            <button className="ghost-btn">View All Domains →</button>
          </div>
        </Reveal>

        {/* Search filter pill */}
        {searchQuery && (
          <Reveal>
            <div style={{ marginBottom: 24, fontSize: 14, color: "rgba(255,255,255,0.5)" }}>
              Showing results for "<span style={{ color: "#C9A84C" }}>{searchQuery}</span>" — {filtered.length} domains found
            </div>
          </Reveal>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(270px,1fr))", gap: 20 }}>
          {(searchQuery ? filtered : DOMAINS).map((d, i) => <DomainCard key={d.name} domain={d} delay={i * 0.07} />)}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{ padding: "100px 40px", background: "rgba(255,255,255,0.015)", borderTop: "1px solid rgba(201,168,76,0.06)", borderBottom: "1px solid rgba(201,168,76,0.06)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <Reveal>
            <div style={{ textAlign: "center", marginBottom: 70 }}>
              <span style={{ fontSize: 12, color: "#C9A84C", fontWeight: 600, letterSpacing: "0.15em", textTransform: "uppercase" }}>◈ Simple Process</span>
              <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(28px,4vw,48px)", fontWeight: 700, marginTop: 8 }}>How WealthyNames Works</h2>
            </div>
          </Reveal>

          <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 40, alignItems: "start" }}>
            {/* Buyers */}
            <div>
              <Reveal direction="left">
                <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 700, color: "#C9A84C", marginBottom: 32 }}>For Buyers</h3>
              </Reveal>
              {["Search & Discover", "Make an Offer or Buy Now", "Pay Securely via Escrow", "Instant Domain Transfer"].map((step, i) => (
                <Reveal key={step} delay={i * 0.1} direction="left">
                  <div style={{ display: "flex", gap: 16, marginBottom: 28 }}>
                    <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg,#C9A84C,#a8882e)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 800, color: "#0D1B2A", flexShrink: 0, marginTop: 2 }}>{i + 1}</div>
                    <div>
                      <div style={{ fontWeight: 600, marginBottom: 4 }}>{step}</div>
                      <div style={{ fontSize: 14, color: "rgba(255,255,255,0.5)", lineHeight: 1.6 }}>Browse our curated selection, submit offers, and complete your acquisition with full escrow protection.</div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            {/* Divider */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 60 }}>
              <div style={{ width: 1, flex: 1, background: "linear-gradient(to bottom, transparent, rgba(201,168,76,0.3), transparent)" }} />
              <div style={{ width: 40, height: 40, borderRadius: "50%", border: "1px solid rgba(201,168,76,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, color: "#C9A84C", margin: "12px 0" }}>◈</div>
              <div style={{ width: 1, flex: 1, background: "linear-gradient(to bottom, transparent, rgba(201,168,76,0.3), transparent)" }} />
            </div>

            {/* Sellers */}
            <div>
              <Reveal direction="right">
                <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 700, color: "#C9A84C", marginBottom: 32 }}>For Sellers</h3>
              </Reveal>
              {["Submit Your Domain", "Expert Listing Review", "Receive & Negotiate Offers", "Get Paid Promptly"].map((step, i) => (
                <Reveal key={step} delay={i * 0.1} direction="right">
                  <div style={{ display: "flex", gap: 16, marginBottom: 28 }}>
                    <div style={{ width: 36, height: 36, borderRadius: "50%", background: "rgba(201,168,76,0.1)", border: "1px solid rgba(201,168,76,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 800, color: "#C9A84C", flexShrink: 0, marginTop: 2 }}>{i + 1}</div>
                    <div>
                      <div style={{ fontWeight: 600, marginBottom: 4 }}>{step}</div>
                      <div style={{ fontSize: 14, color: "rgba(255,255,255,0.5)", lineHeight: 1.6 }}>Our team reviews every submission to maintain marketplace quality, then handles buyer outreach on your behalf.</div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CATEGORIES ── */}
      <section style={{ padding: "100px 40px", maxWidth: 1200, margin: "0 auto" }}>
        <Reveal>
          <div style={{ textAlign: "center", marginBottom: 60 }}>
            <span style={{ fontSize: 12, color: "#C9A84C", fontWeight: 600, letterSpacing: "0.15em", textTransform: "uppercase" }}>◈ Domain Categories</span>
            <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(28px,4vw,48px)", fontWeight: 700, marginTop: 8 }}>Browse by Industry</h2>
          </div>
        </Reveal>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 16 }}>
          {CATEGORIES.map((cat, i) => {
            const [ref, inView] = useInView();
            const [hov, setHov] = useState(false);
            return (
              <div key={cat.name} ref={ref} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
                style={{
                  opacity: inView ? 1 : 0,
                  transform: inView ? (hov ? "translateY(-6px)" : "none") : "translateY(30px)",
                  transition: `opacity 0.6s ease ${i * 0.06}s, transform 0.4s ease`,
                  background: hov ? "rgba(201,168,76,0.08)" : "rgba(255,255,255,0.02)",
                  border: `1px solid ${hov ? "rgba(201,168,76,0.4)" : "rgba(255,255,255,0.06)"}`,
                  borderRadius: 14, padding: "28px 24px", cursor: "pointer",
                  transition: `all 0.4s cubic-bezier(0.16,1,0.3,1) ${i * 0.05}s`,
                }}>
                <div style={{ fontSize: 28, marginBottom: 12, color: "#C9A84C" }}>{cat.icon}</div>
                <div style={{ fontWeight: 600, marginBottom: 6 }}>{cat.name}</div>
                <div style={{ fontSize: 13, color: "rgba(255,255,255,0.4)" }}>Browse collection →</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── SOCIAL PROOF & TESTIMONIALS ── */}
      <section style={{ padding: "100px 40px", background: "linear-gradient(135deg, rgba(201,168,76,0.04) 0%, rgba(13,27,42,0) 50%, rgba(201,168,76,0.04) 100%)", borderTop: "1px solid rgba(201,168,76,0.06)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <Reveal>
            <div style={{ textAlign: "center", marginBottom: 60 }}>
              <span style={{ fontSize: 12, color: "#C9A84C", fontWeight: 600, letterSpacing: "0.15em", textTransform: "uppercase" }}>◈ Trusted Worldwide</span>
              <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(28px,4vw,48px)", fontWeight: 700, marginTop: 8 }}>What Our Clients Say</h2>
            </div>
          </Reveal>

          {/* Testimonial */}
          <div style={{ position: "relative", minHeight: 200 }}>
            {TESTIMONIALS.map((t, i) => (
              <div key={i} style={{
                position: i === 0 ? "relative" : "absolute", top: 0, left: 0, right: 0,
                opacity: i === activeTestimonial ? 1 : 0,
                transform: i === activeTestimonial ? "translateY(0)" : "translateY(20px)",
                transition: "all 0.6s ease",
                textAlign: "center", pointerEvents: i === activeTestimonial ? "auto" : "none",
              }}>
                <div style={{ fontSize: 48, color: "rgba(201,168,76,0.2)", fontFamily: "Georgia", lineHeight: 1, marginBottom: 16 }}>"</div>
                <p style={{ fontSize: 20, lineHeight: 1.7, color: "rgba(255,255,255,0.8)", fontStyle: "italic", fontFamily: "'Cormorant Garamond', serif", marginBottom: 24, maxWidth: 700, margin: "0 auto 24px" }}>{t.text}</p>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>{t.name}</div>
                <div style={{ fontSize: 13, color: "rgba(201,168,76,0.7)" }}>{t.role}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 40 }}>
            {TESTIMONIALS.map((_, i) => (
              <button key={i} onClick={() => setActiveTestimonial(i)} style={{ width: i === activeTestimonial ? 24 : 8, height: 8, borderRadius: 4, background: i === activeTestimonial ? "#C9A84C" : "rgba(201,168,76,0.2)", border: "none", cursor: "pointer", transition: "all 0.3s" }} />
            ))}
          </div>

          {/* Trust badges */}
          <Reveal>
            <div style={{ display: "flex", gap: 16, justifyContent: "center", marginTop: 60, flexWrap: "wrap" }}>
              {["SSL Secured", "Escrow Protected", "Verified Listings", "5-Star Rated"].map(badge => (
                <div key={badge} style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(201,168,76,0.15)", borderRadius: 20, padding: "8px 18px", fontSize: 13, color: "rgba(255,255,255,0.7)" }}>
                  <span style={{ color: "#10B981" }}>✓</span> {badge}
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── FREE APPRAISAL CTA ── */}
      <section style={{ padding: "100px 40px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, rgba(201,168,76,0.08) 0%, transparent 70%)" }} />
        <div style={{ maxWidth: 680, margin: "0 auto", textAlign: "center", position: "relative" }}>
          <Reveal>
            <span style={{ fontSize: 12, color: "#C9A84C", fontWeight: 600, letterSpacing: "0.15em", textTransform: "uppercase" }}>◈ Free Tool</span>
            <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(32px,4vw,56px)", fontWeight: 700, marginTop: 8, marginBottom: 16, color: "#C9A84C" }}>What Is Your Domain Worth?</h2>
            <p style={{ fontSize: 17, color: "rgba(255,255,255,0.55)", marginBottom: 36, lineHeight: 1.7 }}>Get a free AI-powered domain valuation in seconds. No sign-up required for your first appraisal.</p>
            <div style={{ display: "flex", gap: 12, maxWidth: 560, margin: "0 auto", flexWrap: "wrap" }}>
              <input className="search-input" value={appraisalDomain} onChange={e => setAppraisalDomain(e.target.value)} placeholder="yourdomain.com" style={{ flex: 2, minWidth: 160, padding: "13px 16px", borderRadius: 10 }} />
              <input className="search-input" value={appraisalEmail} onChange={e => setAppraisalEmail(e.target.value)} placeholder="Your email" style={{ flex: 2, minWidth: 160, padding: "13px 16px", borderRadius: 10 }} />
              <button className="gold-btn" style={{ flex: 1, minWidth: 120, borderRadius: 10, padding: "13px 20px", fontSize: 14 }}>Get Valuation →</button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── BLOG ── */}
      <section style={{ padding: "80px 40px 100px", background: "rgba(255,255,255,0.015)", borderTop: "1px solid rgba(201,168,76,0.06)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <Reveal>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 50 }}>
              <div>
                <span style={{ fontSize: 12, color: "#C9A84C", fontWeight: 600, letterSpacing: "0.15em", textTransform: "uppercase" }}>◈ Knowledge Base</span>
                <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(26px,3vw,42px)", fontWeight: 700, marginTop: 8 }}>Latest from the Blog</h2>
              </div>
              <button className="ghost-btn">Read All Articles →</button>
            </div>
          </Reveal>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 24 }}>
            {BLOG_POSTS.map((post, i) => {
              const [ref, inView] = useInView();
              return (
                <div key={i} ref={ref} style={{ opacity: inView ? 1 : 0, transform: inView ? "none" : "translateY(30px)", transition: `all 0.7s ease ${i * 0.1}s`, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, overflow: "hidden", cursor: "pointer" }}>
                  <div style={{ height: 140, background: `linear-gradient(135deg, rgba(201,168,76,0.${8 + i * 2}), rgba(13,27,42,0.9))`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36 }}>
                    {["◈", "◉", "▲"][i]}
                  </div>
                  <div style={{ padding: 24 }}>
                    <div style={{ fontSize: 12, color: "rgba(201,168,76,0.6)", marginBottom: 10 }}>{post.date}</div>
                    <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 19, fontWeight: 700, marginBottom: 10, lineHeight: 1.4 }}>{post.title}</h3>
                    <p style={{ fontSize: 14, color: "rgba(255,255,255,0.5)", lineHeight: 1.6 }}>{post.excerpt}</p>
                    <div style={{ marginTop: 16, color: "#C9A84C", fontSize: 13, fontWeight: 600 }}>Read More →</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ padding: "60px 40px 32px", borderTop: "1px solid rgba(201,168,76,0.12)", background: "rgba(0,0,0,0.3)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 48, marginBottom: 48 }}>
            <div>
              <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 700, color: "#C9A84C", marginBottom: 12 }}>WealthyNames<span style={{ color: "rgba(201,168,76,0.5)" }}>.com</span></div>
              <p style={{ fontSize: 14, color: "rgba(255,255,255,0.4)", lineHeight: 1.7, maxWidth: 260, marginBottom: 20 }}>The world's most exclusive domain marketplace. Premium domains for visionary founders and savvy investors.</p>
              <div style={{ display: "flex", gap: 12 }}>
                {["in", "𝕏", "ig"].map(s => (
                  <a key={s} href="#" style={{ width: 36, height: 36, borderRadius: 8, border: "1px solid rgba(201,168,76,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#C9A84C", textDecoration: "none", transition: "all 0.2s" }}>{s}</a>
                ))}
              </div>
            </div>
            {[
              { title: "Marketplace", links: ["Browse Domains", "Premium .COM", "AI Domains", "Short Names", "New gTLDs"] },
              { title: "Services", links: ["Sell a Domain", "Free Appraisal", "Broker Service", "Domain Auctions", "Portfolio Review"] },
              { title: "Company", links: ["About Us", "How It Works", "Blog & Guides", "Contact Us", "Privacy Policy"] },
            ].map(col => (
              <div key={col.title}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#C9A84C", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 16 }}>{col.title}</div>
                {col.links.map(l => <div key={l} style={{ fontSize: 14, color: "rgba(255,255,255,0.45)", marginBottom: 10, cursor: "pointer", transition: "color 0.2s" }}>{l}</div>)}
              </div>
            ))}
          </div>

          {/* Newsletter */}
          <div style={{ borderTop: "1px solid rgba(201,168,76,0.08)", borderBottom: "1px solid rgba(201,168,76,0.08)", padding: "28px 0", marginBottom: 28, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
            <div>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>Get domain deal alerts in your inbox</div>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,0.4)" }}>Premium drops, price reductions, and market insights — weekly.</div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <input className="search-input" placeholder="Your email address" style={{ padding: "10px 16px", borderRadius: 9, minWidth: 220 }} />
              <button className="gold-btn" style={{ animation: "none", borderRadius: 9 }}>Subscribe</button>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.3)" }}>© 2026 WealthyNames.com — All rights reserved.</div>
            <div style={{ display: "flex", gap: 24 }}>
              {["Privacy Policy", "Terms of Service", "Cookie Settings"].map(l => (
                <a key={l} href="#" style={{ fontSize: 13, color: "rgba(255,255,255,0.3)", textDecoration: "none" }}>{l}</a>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(13,27,42,0.98)", display: "flex", flexDirection: "column", padding: 40, backdropFilter: "blur(20px)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 48 }}>
            <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, color: "#C9A84C" }}>WealthyNames.com</span>
            <button onClick={() => setMobileOpen(false)} style={{ background: "none", border: "none", color: "#fff", fontSize: 24, cursor: "pointer" }}>✕</button>
          </div>
          {["Browse Domains", "Sell a Domain", "Appraisal", "Blog", "About", "Login"].map(item => (
            <a key={item} href="#" className="nav-link" style={{ fontSize: 28, marginBottom: 24, color: "#fff", fontFamily: "'Cormorant Garamond', serif", fontWeight: 600 }} onClick={() => setMobileOpen(false)}>{item}</a>
          ))}
          <button className="gold-btn" style={{ marginTop: "auto", padding: "16px", fontSize: 16, borderRadius: 12, animation: "none" }}>Get Started Free</button>
        </div>
      )}
    </div>
  );
}