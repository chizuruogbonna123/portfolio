const { useState, useEffect, useRef, useCallback } = React;

// â”€â”€â”€ Particle Field â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function ParticleField() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let W = (canvas.width = window.innerWidth);
    let H = (canvas.height = window.innerHeight);
    const N = 120;
    const particles = Array.from({ length: N }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.5 + 0.3,
      a: Math.random() * 0.6 + 0.1,
    }));
    let frame;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = W;
        if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H;
        if (p.y > H) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(100,200,255,${p.a})`;
        ctx.fill();
      });
      // Connect nearby
      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(100,200,255,${0.08 * (1 - dist / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      frame = requestAnimationFrame(draw);
    };
    draw();
    const resize = () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);
  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
        opacity: 0.5,
      }}
    />
  );
}

// â”€â”€â”€ Custom Cursor â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const pos = useRef({ x: 0, y: 0 });
  const ring = useRef({ x: 0, y: 0 });
  const cursorMode = useRef("default");
  useEffect(() => {
    const isTouchLike = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 900;
    if (isTouchLike) {
      if (dotRef.current) dotRef.current.style.display = "none";
      if (ringRef.current) ringRef.current.style.display = "none";
      return;
    }
    const move = (e) => {
      pos.current = { x: e.clientX, y: e.clientY };
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
      }
    };
    const handleHover = (e) => {
      const target = e.target.closest("[data-cursor]");
      cursorMode.current = target?.dataset.cursor || "default";
    };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseover", handleHover);
    let raf;
    const lerp = (a, b, t) => a + (b - a) * t;
    const animate = () => {
      ring.current.x = lerp(ring.current.x, pos.current.x, 0.1);
      ring.current.y = lerp(ring.current.y, pos.current.y, 0.1);
      if (ringRef.current) {
        const mode = cursorMode.current;
        const scale = mode === "view" ? 1.6 : mode === "press" ? 0.8 : 1;
        ringRef.current.style.transform = `translate(${ring.current.x}px,${ring.current.y}px) scale(${scale})`;
        ringRef.current.style.borderColor = mode === "view" ? "rgba(126,224,214,0.85)" : "rgba(100,200,255,0.5)";
        ringRef.current.style.boxShadow = mode === "view" ? "0 0 28px rgba(126,224,214,0.18)" : "none";
      }
      raf = requestAnimationFrame(animate);
    };
    animate();
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", handleHover);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <>
      <div
        ref={dotRef}
        style={{
          position: "fixed",
          width: 8,
          height: 8,
          background: "#64C8FF",
          borderRadius: "50%",
          pointerEvents: "none",
          zIndex: 9999,
          marginLeft: -4,
          marginTop: -4,
          top: 0,
          left: 0,
          boxShadow: "0 0 10px #64C8FF",
        }}
      />
      <div
        ref={ringRef}
        style={{
          position: "fixed",
          width: 36,
          height: 36,
          border: "1px solid rgba(100,200,255,0.5)",
          borderRadius: "50%",
          pointerEvents: "none",
          zIndex: 9998,
          marginLeft: -18,
          marginTop: -18,
          top: 0,
          left: 0,
        }}
      />
    </>
  );
}

// â”€â”€â”€ Glitch Text â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function GlitchText({ children, style = {} }) {
  return (
    <span
      className="glitch-text"
      data-text={children}
      style={{ position: "relative", display: "inline-block", ...style }}
    >
      {children}
    </span>
  );
}

// â”€â”€â”€ Typewriter â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function Typewriter({ words, speed = 80 }) {
  const [display, setDisplay] = useState("");
  const [wi, setWi] = useState(0);
  const [ci, setCi] = useState(0);
  const [del, setDel] = useState(false);
  useEffect(() => {
    const word = words[wi];
    if (!del && ci <= word.length) {
      const t = setTimeout(() => {
        setDisplay(word.slice(0, ci));
        setCi((c) => c + 1);
      }, speed);
      return () => clearTimeout(t);
    }
    if (!del && ci > word.length) {
      const t = setTimeout(() => setDel(true), 1800);
      return () => clearTimeout(t);
    }
    if (del && ci > 0) {
      const t = setTimeout(() => {
        setDisplay(word.slice(0, ci - 1));
        setCi((c) => c - 1);
      }, speed / 2);
      return () => clearTimeout(t);
    }
    if (del && ci === 0) {
      setDel(false);
      setWi((w) => (w + 1) % words.length);
    }
  }, [ci, del, wi, words, speed]);
  return (
    <span>
      {display}
      <span
        style={{
          display: "inline-block",
          width: 2,
          height: "1em",
          background: "#64C8FF",
          marginLeft: 2,
          verticalAlign: "middle",
          animation: "blink 1s step-end infinite",
        }}
      />
    </span>
  );
}

// â”€â”€â”€ Scroll Reveal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function Reveal({ children, delay = 0, style = {} }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.15 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      style={{
        transition: `opacity 0.9s ease ${delay}ms, transform 0.9s ease ${delay}ms`,
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(40px)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// â”€â”€â”€ Nav â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function Nav({ active = "" }) {
  const { isMobile } = useViewport();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);
  const links = ["Home", "Story", "Services", "Work", "Skills", "Lab", "Contact"];
  return (
    <nav
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: isMobile ? "16px 18px" : "20px 48px",
        background: scrolled
          ? "rgba(2,4,12,0.85)"
          : "transparent",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(100,200,255,0.08)" : "none",
        transition: "all 0.5s ease",
      }}
    >
      <div
        style={{
          fontFamily: "'Orbitron', sans-serif",
          fontSize: 18,
          letterSpacing: 4,
          color: "#64C8FF",
          textTransform: "uppercase",
          fontWeight: 700,
        }}
      >
        CH<span style={{ color: "#fff", opacity: 0.3 }}>/</span>DEV
      </div>
      <div style={{ display: "flex", gap: isMobile ? 14 : 36, flexWrap: "wrap", justifyContent: "flex-end" }}>
        {links.map((l) => (
          <a
            key={l}
            href={`#${l.toLowerCase()}`}
            data-cursor="view"
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontSize: isMobile ? 9 : 11,
              letterSpacing: isMobile ? 2 : 3,
              textTransform: "uppercase",
              color: active === l.toLowerCase() ? "#64C8FF" : "rgba(255,255,255,0.5)",
              textDecoration: "none",
              transition: "color 0.3s",
            }}
          >
            {l}
          </a>
        ))}
        <a
          href="#contact"
          data-cursor="view"
          style={{
            fontFamily: "'Orbitron', sans-serif",
            fontSize: isMobile ? 9 : 11,
            letterSpacing: isMobile ? 2 : 3,
            textTransform: "uppercase",
            color: "#7EE0D6",
            textDecoration: "none",
            transition: "all 0.3s",
            padding: isMobile ? "10px 12px" : "12px 18px",
            border: "1px solid rgba(126,224,214,0.32)",
            background: "rgba(126,224,214,0.08)",
            boxShadow: "0 0 24px rgba(126,224,214,0.08)",
          }}
        >
          Hire Me
        </a>
      </div>
    </nav>
  );
}

// â”€â”€â”€ Hero â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function Hero() {
  const { isMobile } = useViewport();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const h = (e) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      });
    };
    window.addEventListener("mousemove", h);
    return () => window.removeEventListener("mousemove", h);
  }, []);

  return (
    <section
      id="home"
      style={{
        position: "relative",
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {/* Radial glow bg */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 60% 60% at ${50 + mousePos.x * 0.5}% ${50 + mousePos.y * 0.5}%, rgba(30,60,120,0.4) 0%, transparent 70%)`,
          transition: "background 0.1s",
          pointerEvents: "none",
        }}
      />
      {/* Grid overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(100,200,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(100,200,255,0.03) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          pointerEvents: "none",
        }}
      />
      {/* Horizon line */}
      <div
        style={{
          position: "absolute",
          bottom: "28%",
          left: 0,
          right: 0,
          height: 1,
          background:
            "linear-gradient(90deg, transparent, rgba(100,200,255,0.3), transparent)",
        }}
      />
      {/* Main content */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          textAlign: "center",
          transform: `translate(${mousePos.x * 0.3}px, ${mousePos.y * 0.3}px)`,
          transition: "transform 0.1s",
        }}
      >
        <div
          className="hero-label"
          style={{
            fontFamily: "'Orbitron', sans-serif",
            fontSize: 11,
            letterSpacing: 8,
            color: "#64C8FF",
            textTransform: "uppercase",
            marginBottom: 28,
            animation: "fadeSlideUp 1s ease 0.3s both",
          }}
        >
          ? &nbsp; Front-End Architect &nbsp; ?
        </div>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 14px",
            border: "1px solid rgba(126,224,214,0.22)",
            background: "rgba(126,224,214,0.05)",
            marginBottom: 22,
          }}
        >
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#7EE0D6", boxShadow: "0 0 16px rgba(126,224,214,0.65)" }} />
          <span style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 9, letterSpacing: 3, textTransform: "uppercase", color: "#7EE0D6" }}>
            Available for freelance and creative frontend projects
          </span>
        </div>
        <h1
          style={{
            fontFamily: "'Clash Display', 'Syne', sans-serif",
            fontSize: "clamp(52px, 9vw, 130px)",
            fontWeight: 800,
            lineHeight: 0.95,
            letterSpacing: -3,
            margin: "0 0 12px",
            animation: "fadeSlideUp 1s ease 0.5s both",
          }}
        >
          <GlitchText>CHIZURU</GlitchText>
          <br />
          <span
            style={{
              WebkitTextStroke: "1px rgba(100,200,255,0.6)",
              color: "transparent",
            }}
          >
            OGBONNA
          </span>
        </h1>
        <div
          style={{
            fontFamily: "'Orbitron', sans-serif",
            fontSize: "clamp(14px, 2vw, 22px)",
            color: "rgba(255,255,255,0.4)",
            marginTop: 20,
            marginBottom: 48,
            animation: "fadeSlideUp 1s ease 0.7s both",
          }}
          >
          <div style={{ marginBottom: 14, color: "rgba(255,255,255,0.68)", fontSize: "clamp(13px, 1.3vw, 16px)", letterSpacing: 1 }}>
            Available for freelance and creative frontend projects.
          </div>
          <Typewriter
            words={[
              "Crafting Digital Experiences",
              "Interactive Storytelling",
              "Motion & 3D Interfaces",
              "Awwwards-Level Design",
            ]}
          />
        </div>
        <div
          style={{
            display: "flex",
            gap: isMobile ? 12 : 20,
            flexWrap: "wrap",
            justifyContent: "center",
            animation: "fadeSlideUp 1s ease 0.9s both",
          }}
        >
          <a
            href="#contact"
            className="btn-primary"
            data-cursor="view"
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontSize: 11,
              letterSpacing: 4,
              textTransform: "uppercase",
              padding: "16px 36px",
              border: "1px solid rgba(100,200,255,0.4)",
              color: "#64C8FF",
              textDecoration: "none",
              background: "rgba(100,200,255,0.05)",
              backdropFilter: "blur(10px)",
              transition: "all 0.3s",
              display: "inline-block",
              cursor: "none",
            }}
          >
            Hire Me
          </a>
          <a
            href="#work"
            data-cursor="view"
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontSize: 11,
              letterSpacing: 4,
              textTransform: "uppercase",
              padding: "16px 36px",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "rgba(255,255,255,0.5)",
              textDecoration: "none",
              background: "transparent",
              transition: "all 0.3s",
              display: "inline-block",
              cursor: "none",
            }}
          >
            View Work
          </a>
          <a
            href="#contact"
            data-cursor="view"
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontSize: 11,
              letterSpacing: 4,
              textTransform: "uppercase",
              padding: "16px 36px",
              border: "1px solid rgba(126,224,214,0.25)",
              color: "#7EE0D6",
              textDecoration: "none",
              background: "rgba(126,224,214,0.04)",
              transition: "all 0.3s",
              display: "inline-block",
              cursor: "none",
            }}
          >
            Let's Work Together
          </a>
        </div>
      </div>
      {/* Scroll indicator */}
      <div
        style={{
          position: "absolute",
          bottom: 40,
          left: "50%",
          transform: "translateX(-50%)",
          display: isMobile ? "none" : "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          animation: "fadeSlideUp 1s ease 1.2s both",
        }}
      >
        <span
          style={{
            fontFamily: "'Orbitron', sans-serif",
            fontSize: 9,
            letterSpacing: 4,
            color: "rgba(255,255,255,0.2)",
            textTransform: "uppercase",
          }}
        >
          Scroll
        </span>
        <div
          style={{
            width: 1,
            height: 50,
            background: "linear-gradient(to bottom, rgba(100,200,255,0.4), transparent)",
            animation: "scrollPulse 2s ease infinite",
          }}
        />
      </div>
      {/* Corner decorations */}
      {["topLeft", "topRight", "bottomLeft", "bottomRight"].map((c) => (
        <div
          key={c}
          style={{
            position: "absolute",
            width: 40,
            height: 40,
            ...(c.includes("top") ? { top: 80 } : { bottom: 30 }),
            ...(c.includes("Left") ? { left: 30 } : { right: 30 }),
            borderTop: c.includes("top") ? "1px solid rgba(100,200,255,0.3)" : "none",
            borderBottom: c.includes("bottom") ? "1px solid rgba(100,200,255,0.3)" : "none",
            borderLeft: c.includes("Left") ? "1px solid rgba(100,200,255,0.3)" : "none",
            borderRight: c.includes("Right") ? "1px solid rgba(100,200,255,0.3)" : "none",
          }}
        />
      ))}
    </section>
  );
}

// â”€â”€â”€ Story / About â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function Story() {
  const { isMobile } = useViewport();
  const milestones = [
    { year: "2020", title: "Origin Point", desc: "Started building for the web with a focus on clean interfaces and visual clarity.", icon: "?" },
    { year: "2021", title: "Design Awakening", desc: "Discovered motion, interaction design, and the power of thoughtful front-end storytelling.", icon: "?" },
    { year: "2023", title: "Deep Dive", desc: "Pushed deeper into cinematic UI, polished interactions, and immersive digital experience building.", icon: "?" },
    { year: "2026", title: "Present Day", desc: "Designing and developing premium digital experiences with stronger craft and confidence.", icon: "â—‰" },
  ];

  return (
    <section
      id="story"
      style={{
        position: "relative",
        minHeight: "100vh",
        padding: "140px 48px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      <div style={{ maxWidth: 1200, margin: "0 auto", width: "100%" }}>
        <Reveal>
          <div
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontSize: 10,
              letterSpacing: 8,
              color: "#64C8FF",
              textTransform: "uppercase",
              marginBottom: 20,
            }}
          >
            ? &nbsp; Chapter 01 &nbsp; — &nbsp; Origin Story
          </div>
          <h2
            style={{
              fontFamily: "'Clash Display', 'Syne', sans-serif",
              fontSize: "clamp(40px, 6vw, 88px)",
              fontWeight: 800,
              lineHeight: 1,
              letterSpacing: -2,
              marginBottom: 80,
            }}
          >
            Not a dev.
            <br />
            <span style={{ WebkitTextStroke: "1px rgba(255,255,255,0.2)", color: "transparent" }}>
              A world builder.
            </span>
          </h2>
        </Reveal>

        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: isMobile ? 48 : 80, alignItems: "start" }}>
          <Reveal delay={200}>
            <p
              style={{
                fontFamily: "'DM Serif Display', Georgia, serif",
                fontSize: "clamp(18px, 2vw, 24px)",
                lineHeight: 1.7,
                color: "rgba(255,255,255,0.6)",
                marginBottom: 32,
              }}
            >
              I don't build websites. I craft portals — immersive realms where
              technology dissolves and pure experience remains. Every pixel
              carries intent. Every animation tells a story.
            </p>
            <p
              style={{
                fontFamily: "'DM Serif Display', Georgia, serif",
                fontSize: 16,
                lineHeight: 1.8,
                color: "rgba(255,255,255,0.35)",
              }}
            >
              Based at the intersection of design and engineering, I specialise
              in WebGL, motion systems, and cinematic UI that makes visitors
              forget they're looking at a screen.
            </p>
            <div style={{ display: "flex", gap: isMobile ? 22 : 40, marginTop: 48, flexWrap: "wrap" }}>
              {[["47+", "Projects"], ["6", "Awards"], ["6 years", "Experience"]].map(([n, l]) => (
                <div key={l}>
                  <div
                    style={{
                      fontFamily: "'Orbitron', sans-serif",
                      fontSize: 32,
                      fontWeight: 700,
                      color: "#64C8FF",
                      lineHeight: 1,
                    }}
                  >
                    {n}
                  </div>
                  <div
                    style={{
                      fontFamily: "'Orbitron', sans-serif",
                      fontSize: 9,
                      letterSpacing: 4,
                      color: "rgba(255,255,255,0.3)",
                      textTransform: "uppercase",
                      marginTop: 6,
                    }}
                  >
                    {l}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <div style={{ position: "relative" }}>
            {milestones.map((m, i) => (
              <Reveal key={m.year} delay={i * 100}>
                <div
                  style={{
                    display: "flex",
                    gap: 24,
                    marginBottom: 32,
                    position: "relative",
                    paddingLeft: 24,
                    borderLeft: i === milestones.length - 1
                      ? "1px solid rgba(100,200,255,0.4)"
                      : "1px solid rgba(100,200,255,0.15)",
                  }}
                >
                  <div style={{ position: "absolute", left: -5, top: 4, fontSize: 10, color: "#64C8FF" }}>
                    {m.icon}
                  </div>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
                      <span
                        style={{
                          fontFamily: "'Orbitron', sans-serif",
                          fontSize: 10,
                          letterSpacing: 3,
                          color: "#64C8FF",
                        }}
                      >
                        {m.year}
                      </span>
                      <span style={{ fontSize: 10, color: "rgba(255,255,255,0.15)" }}>â”€</span>
                      <span
                        style={{
                          fontFamily: "'Orbitron', sans-serif",
                          fontSize: 11,
                          letterSpacing: 2,
                          color: "rgba(255,255,255,0.7)",
                          textTransform: "uppercase",
                        }}
                      >
                        {m.title}
                      </span>
                    </div>
                    <p style={{ fontFamily: "Georgia, serif", fontSize: 14, color: "rgba(255,255,255,0.35)", margin: 0 }}>
                      {m.desc}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const SERVICES = [
  {
    title: "Brand Websites",
    description: "Polished brand-led websites designed to communicate identity with clarity, confidence, and a premium digital presence.",
    bullets: ["Editorial visual direction", "Responsive multi-page builds", "Trust-building presentation"],
    color: "#F47FA1",
  },
  {
    title: "Online Store",
    description: "Modern storefront experiences that balance product storytelling, usability, and conversion-friendly front-end structure.",
    bullets: ["Product-focused layouts", "Elegant shopping flow", "Premium e-commerce presentation"],
    color: "#64FFB4",
  },
  {
    title: "Premium Landing Pages",
    description: "High-conversion, visually elevated pages built for strong first impressions and polished user flow.",
    bullets: ["Strategic page structure", "Responsive front-end execution", "Motion-led presentation"],
    color: "#64C8FF",
  },
  {
    title: "Dashboards & Systems",
    description: "Business-facing interfaces designed for clarity, usability, and operational confidence.",
    bullets: ["Admin panels and dashboards", "Scalable UI systems", "Data clarity and workflow thinking"],
    color: "#7EE0D6",
  },
  {
    title: "Creative Front-End Direction",
    description: "Experimental and cinematic experiences that help brands feel more distinctive and memorable online.",
    bullets: ["Storytelling layouts", "Interaction design", "Brand-forward interface concepts"],
    color: "#D4AF37",
  },
];

function Services() {
  return (
    <section id="services" style={{ position: "relative", padding: "140px 48px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <Reveal>
          <div style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 10, letterSpacing: 8, color: "#64C8FF", textTransform: "uppercase", marginBottom: 20 }}>
            Chapter 01A - Services
          </div>
          <h2 style={{ fontFamily: "'Clash Display', 'Syne', sans-serif", fontSize: "clamp(40px, 6vw, 88px)", fontWeight: 800, lineHeight: 1, letterSpacing: -2, marginBottom: 28 }}>
            What I help
            <br />
            <span style={{ WebkitTextStroke: "1px rgba(255,255,255,0.2)", color: "transparent" }}>brands build.</span>
          </h2>
          <p style={{ maxWidth: 700, fontFamily: "Georgia, serif", fontSize: 17, lineHeight: 1.8, color: "rgba(255,255,255,0.4)", marginBottom: 60 }}>
            I design and develop modern digital experiences that balance visual polish, front-end precision, and clear business intent.
          </p>
        </Reveal>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 2 }}>
          {SERVICES.map((service, index) => (
            <Reveal key={service.title} delay={index * 90}>
              <div
                data-cursor="view"
                style={{
                  padding: "36px 32px",
                  border: "1px solid rgba(255,255,255,0.06)",
                  background: "rgba(255,255,255,0.02)",
                  minHeight: 320,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 9, letterSpacing: 3, color: service.color, textTransform: "uppercase", marginBottom: 18 }}>
                    Service 0{index + 1}
                  </div>
                  <h3 style={{ fontFamily: "'Clash Display', 'Syne', sans-serif", fontSize: 32, lineHeight: 1.05, letterSpacing: -1, marginBottom: 16 }}>
                    {service.title}
                  </h3>
                  <p style={{ fontFamily: "Georgia, serif", fontSize: 14, lineHeight: 1.8, color: "rgba(255,255,255,0.42)", marginBottom: 24 }}>
                    {service.description}
                  </p>
                </div>
                <div style={{ display: "grid", gap: 10 }}>
                  {service.bullets.map((item) => (
                    <div key={item} style={{ display: "flex", gap: 10, alignItems: "flex-start", color: "rgba(255,255,255,0.5)", fontFamily: "Georgia, serif", fontSize: 13 }}>
                      <span style={{ color: service.color }}>+</span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// â”€â”€â”€ Projects â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const PROJECTS = [
  {
    id: "01",
    title: "Company Management System",
    sub: "Operations dashboard and admin workflow platform",
    category: "Systems & Dashboards",
    featured: true,
    color: "#64C8FF",
    year: "2025",
    bg: "radial-gradient(circle at 28% 30%, rgba(40,110,210,0.35) 0%, rgba(2,4,12,0.94) 72%)",
    description:
      "A modern management system built to bring company operations into one clear, efficient interface. The product focuses on admin usability, structured workflows, and decision-friendly dashboard views.",
    problem:
      "Business operations were spread across disconnected manual processes, making it harder to monitor activity, manage teams, and keep everyday admin work consistent.",
    features: [
      "Dashboard UI for operational visibility and status tracking",
      "Admin flows for managing records, users, and internal processes",
      "Structured information architecture for faster navigation",
      "Responsive layouts that keep the system usable across devices",
    ],
    tools: ["React", "JavaScript", "HTML", "CSS", "Tailwind"],
    role: "Frontend Developer / UI Designer",
    impact:
      "Delivered a cleaner operational workflow, stronger admin clarity, and a more professional digital foundation for company-wide management tasks.",
  },
  {
    id: "02",
    title: "Front-End Web Development Collection",
    sub: "Custom websites, landing pages, and polished brand experiences",
    category: "Web Development",
    featured: true,
    color: "#D4AF37",
    year: "2025",
    bg: "radial-gradient(circle at 70% 34%, rgba(155,110,25,0.34) 0%, rgba(2,4,12,0.94) 72%)",
    description:
      "A curated body of front-end builds designed for brands that need modern, high-conversion digital presence. These projects balance strong visual direction with responsive engineering and clean user journeys.",
    problem:
      "Many businesses need websites that feel premium and current, but also communicate clearly, perform well, and adapt smoothly across screen sizes.",
    features: [
      "Modern landing pages with strong hierarchy and conversion-focused sections",
      "Responsive multi-section websites with refined interaction states",
      "UI/UX-led layouts built for clarity, pacing, and visual trust",
      "Custom front-end implementation tailored to each brand direction",
    ],
    tools: ["HTML", "CSS", "JavaScript", "React", "Tailwind"],
    role: "Frontend Developer / Designer",
    impact:
      "Created polished web experiences that help brands present themselves with more authority, stronger usability, and a more memorable visual identity.",
  },
  {
    id: "03",
    title: "Luxury and Fashion Website Concepts",
    sub: "Editorial front-end concepts for premium product storytelling",
    category: "Web Development",
    featured: false,
    color: "#F47FA1",
    year: "2024",
    bg: "radial-gradient(circle at 64% 28%, rgba(180,70,120,0.28) 0%, rgba(2,4,12,0.95) 70%)",
    description:
      "Concept-driven websites developed to explore how luxury brands can feel more cinematic online through spacing, typography, motion, and immersive product presentation.",
    problem:
      "Premium brands often struggle with websites that look generic and fail to translate product quality into a convincing digital experience.",
    features: [
      "High-end hero sections and editorial content flow",
      "Responsive page systems for campaigns, collections, and showcases",
      "Subtle motion design that elevates rather than distracts",
      "Visual storytelling layouts designed around product perception",
    ],
    tools: ["HTML", "CSS", "JavaScript", "React"],
    role: "Frontend Developer / Designer",
    impact:
      "Demonstrated how stronger front-end art direction can make digital products feel more valuable, intentional, and market-ready.",
  },
  {
    id: "04",
    title: "Modern Landing Page Systems",
    sub: "Conversion-aware marketing pages with sharp UI execution",
    category: "Web Development",
    featured: false,
    color: "#64FFB4",
    year: "2024",
    bg: "radial-gradient(circle at 42% 58%, rgba(40,165,110,0.26) 0%, rgba(2,4,12,0.95) 70%)",
    description:
      "A set of marketing-led front-end builds focused on clarity, responsiveness, and clean storytelling. Each page is structured to guide attention and support business goals without sacrificing visual polish.",
    problem:
      "Brands need landing pages that communicate quickly, feel credible, and convert visitors without relying on cluttered layouts or weak UX patterns.",
    features: [
      "Clear section hierarchy for offers, benefits, and calls to action",
      "Responsive UI patterns optimized for desktop and mobile browsing",
      "Interactive touches that improve engagement and page flow",
      "Scalable front-end structure for future content expansion",
    ],
    tools: ["HTML", "CSS", "JavaScript", "Tailwind"],
    role: "Frontend Developer",
    impact:
      "Helped shape cleaner digital journeys that support stronger first impressions, clearer messaging, and more confident brand presentation.",
  },
  {
    id: "05",
    title: "Cinematic Interface Experiments",
    sub: "Animation-led concepts exploring atmosphere, motion, and depth",
    category: "Creative Experiments",
    featured: false,
    color: "#9C7CFF",
    year: "2025",
    bg: "radial-gradient(circle at 35% 34%, rgba(90,70,200,0.3) 0%, rgba(2,4,12,0.95) 72%)",
    description:
      "A collection of creative front-end experiments that push beyond standard website patterns into more cinematic, interactive digital experiences.",
    problem:
      "Not every interface should feel flat or templated. These projects explore how motion, rhythm, and visual atmosphere can create stronger emotional engagement online.",
    features: [
      "Animation-driven transitions and layered scene composition",
      "Interactive concepts that respond to scroll, hover, and pacing",
      "Cinematic UI framing influenced by storytelling and motion design",
      "Creative prototyping for distinctive brand or portfolio experiences",
    ],
    tools: ["HTML", "CSS", "JavaScript", "React", "GSAP"],
    role: "Frontend Developer / Creative Designer",
    impact:
      "Showcases a distinctive creative range and the ability to build experiences that feel immersive, memorable, and visually advanced.",
  },
  {
    id: "06",
    title: "Diary Project",
    sub: "A calm journaling experience shaped through cinematic UI restraint",
    category: "Creative Experiments",
    featured: true,
    color: "#7EE0D6",
    year: "2025",
    bg: "radial-gradient(circle at 68% 22%, rgba(70,170,165,0.26) 0%, rgba(2,4,12,0.95) 72%)",
    description:
      "An experimental front-end diary experience designed around quiet interaction, emotional clarity, and thoughtful pacing. The interface explores how journaling can feel more reflective, immersive, and visually composed without losing usability.",
    problem:
      "Most journaling tools feel either overly functional or visually generic. Diary Project rethinks the experience with a calmer interface language that supports reflection, mood awareness, and elegant note organization.",
    features: [
      "Beautiful journaling UI with focused writing states and spacious rhythm",
      "Mood tracking moments designed to feel subtle, personal, and intuitive",
      "Elegant note organization for browsing reflections without clutter",
      "Responsive layouts and thoughtful interaction cues across screen sizes",
    ],
    tools: ["HTML", "CSS", "JavaScript", "React", "Tailwind"],
    role: "Frontend Developer / Designer",
    impact:
      "Turns a simple diary concept into a portfolio-worthy product vision that demonstrates UI sensitivity, polished front-end execution, and a strong eye for emotionally resonant digital experiences.",
    ctaLabel: "Explore Case Study",
    preview: {
      eyebrow: "Preview",
      title: "A minimal interface for private thought.",
      description:
        "Layered panels, soft gradients, and focused content framing create a journaling space that feels calming on entry and precise in use.",
      stats: [
        ["Mood Tracking", "Gentle daily reflection cues"],
        ["Note Flow", "Clean archival browsing"],
        ["Interaction", "Soft hover and focus states"],
      ],
    },
    showcase: [
      {
        title: "Concept",
        body:
          "Diary Project is built around the idea that personal tools should feel emotionally intelligent. Instead of loud productivity patterns, it leans into softness, pacing, and intentional composition.",
      },
      {
        title: "Design Highlights",
        body:
          "The visual language balances minimal structure with cinematic atmosphere, using depth, whitespace, and typography to keep journaling intimate while still feeling premium.",
      },
      {
        title: "Interaction Details",
        body:
          "Micro-interactions are kept light and deliberate: hover reveals, gentle transitions, and framed content states that make the interface feel alive without becoming distracting.",
      },
      {
        title: "What Makes It Experimental",
        body:
          "It treats journaling as an experience rather than a utility, exploring how frontend motion, emotional UI tone, and calmer UX patterns can reshape a familiar product category.",
      },
    ],
  },
];

const PROJECT_CATEGORY_ORDER = [
  "Web Development",
  "Systems & Dashboards",
  "Creative Experiments",
];

function FeaturedProjectCard({ p, index, onOpen }) {
  const { isMobile } = useViewport();
  const [hovered, setHovered] = useState(false);
  return (
    <Reveal delay={index * 150}>
      <div
        data-cursor="view"
        onClick={() => onOpen?.(p)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          position: "relative",
          background: p.bg,
          border: `1px solid ${hovered ? p.color + "40" : "rgba(255,255,255,0.06)"}`,
          padding: "48px",
          cursor: "none",
          transition: "all 0.5s ease",
          transform: hovered ? "translateY(-4px)" : "translateY(0)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 24,
            right: 32,
            fontFamily: "'Orbitron', sans-serif",
            fontSize: 64,
            fontWeight: 800,
            color: "rgba(255,255,255,0.04)",
            lineHeight: 1,
          }}
        >
          {p.id}
        </div>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(circle at 50% 100%, ${p.color}10 0%, transparent 60%)`,
            opacity: hovered ? 1 : 0,
            transition: "opacity 0.5s",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            fontFamily: "'Orbitron', sans-serif",
            fontSize: 10,
            letterSpacing: 4,
            color: p.color,
            textTransform: "uppercase",
            marginBottom: 20,
          }}
        >
          Featured Project
        </div>
        <h3
          style={{
            fontFamily: "'Clash Display', 'Syne', sans-serif",
            fontSize: "clamp(28px, 3.5vw, 48px)",
            fontWeight: 800,
            letterSpacing: -1,
            lineHeight: 1,
            marginBottom: 8,
          }}
        >
          {p.title}
        </h3>
        <div
          style={{
            fontFamily: "Georgia, serif",
            fontSize: 13,
            color: "rgba(255,255,255,0.3)",
            marginBottom: 20,
            letterSpacing: 1,
          }}
        >
          {p.sub}
        </div>
        <p
          style={{
            fontFamily: "Georgia, serif",
            fontSize: 16,
            lineHeight: 1.7,
            color: "rgba(255,255,255,0.55)",
            maxWidth: 620,
          }}
        >
          {p.description}
        </p>
        {p.preview && (
          <div
            style={{
              marginTop: 32,
              padding: "28px",
              border: "1px solid rgba(255,255,255,0.08)",
              background: "linear-gradient(180deg, rgba(255,255,255,0.045), rgba(255,255,255,0.02))",
              display: "grid",
              gridTemplateColumns: isMobile ? "1fr" : "1.2fr 0.8fr",
              gap: 24,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `radial-gradient(circle at 85% 20%, ${p.color}12 0%, transparent 45%)`,
                pointerEvents: "none",
              }}
            />
            <div style={{ position: "relative", zIndex: 1 }}>
              <div
                style={{
                  fontFamily: "'Orbitron', sans-serif",
                  fontSize: 8,
                  letterSpacing: 4,
                  color: p.color,
                  textTransform: "uppercase",
                  marginBottom: 12,
                }}
              >
                {p.preview.eyebrow}
              </div>
              <div
                style={{
                  fontFamily: "'Clash Display', 'Syne', sans-serif",
                  fontSize: "clamp(24px, 2.5vw, 34px)",
                  lineHeight: 1.05,
                  letterSpacing: -1,
                  marginBottom: 14,
                  maxWidth: 360,
                }}
              >
                {p.preview.title}
              </div>
              <p
                style={{
                  fontFamily: "Georgia, serif",
                  fontSize: 14,
                  lineHeight: 1.8,
                  color: "rgba(255,255,255,0.42)",
                  maxWidth: 420,
                }}
              >
                {p.preview.description}
              </p>
            </div>
            <div
              style={{
                position: "relative",
                zIndex: 1,
                minHeight: 240,
                border: "1px solid rgba(255,255,255,0.08)",
                background:
                  "linear-gradient(160deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02) 45%, rgba(2,4,12,0.2))",
                padding: "22px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 20,
                }}
              >
                <span
                  style={{
                    fontFamily: "'Orbitron', sans-serif",
                    fontSize: 8,
                    letterSpacing: 3,
                    color: "rgba(255,255,255,0.22)",
                    textTransform: "uppercase",
                  }}
                >
                  Diary Session
                </span>
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: p.color,
                    boxShadow: `0 0 18px ${p.color}`,
                  }}
                />
              </div>
              <div
                style={{
                  border: "1px solid rgba(255,255,255,0.07)",
                  background: "rgba(255,255,255,0.03)",
                  padding: "18px 18px 22px",
                  marginBottom: 16,
                }}
              >
                <div
                  style={{
                    fontFamily: "'Orbitron', sans-serif",
                    fontSize: 8,
                    letterSpacing: 3,
                    color: p.color,
                    textTransform: "uppercase",
                    marginBottom: 10,
                  }}
                >
                  Evening Reflection
                </div>
                <div
                  style={{
                    fontFamily: "'DM Serif Display', Georgia, serif",
                    fontSize: 20,
                    lineHeight: 1.35,
                    color: "rgba(255,255,255,0.82)",
                  }}
                >
                  "Today felt softer than yesterday."
                </div>
              </div>
              <div style={{ display: "grid", gap: 10 }}>
                {p.preview.stats.map(([label, value]) => (
                  <div
                    key={label}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 16,
                      paddingTop: 10,
                      borderTop: "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "'Orbitron', sans-serif",
                        fontSize: 8,
                        letterSpacing: 2,
                        color: "rgba(255,255,255,0.22)",
                        textTransform: "uppercase",
                      }}
                    >
                      {label}
                    </span>
                    <span
                      style={{
                        fontFamily: "Georgia, serif",
                        fontSize: 12,
                        color: "rgba(255,255,255,0.56)",
                        textAlign: "right",
                      }}
                    >
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isMobile ? "1fr" : "repeat(2, minmax(0, 1fr))",
            gap: 24,
            marginTop: 28,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: "'Orbitron', sans-serif",
                fontSize: 9,
                letterSpacing: 3,
                color: p.color,
                textTransform: "uppercase",
                marginBottom: 10,
              }}
            >
              Problem Solved
            </div>
            <p
              style={{
                fontFamily: "Georgia, serif",
                fontSize: 14,
                lineHeight: 1.7,
                color: "rgba(255,255,255,0.42)",
              }}
            >
              {p.problem}
            </p>
          </div>
          <div>
            <div
              style={{
                fontFamily: "'Orbitron', sans-serif",
                fontSize: 9,
                letterSpacing: 3,
                color: p.color,
                textTransform: "uppercase",
                marginBottom: 10,
              }}
            >
              Value Delivered
            </div>
            <p
              style={{
                fontFamily: "Georgia, serif",
                fontSize: 14,
                lineHeight: 1.7,
                color: "rgba(255,255,255,0.42)",
              }}
            >
              {p.impact}
            </p>
          </div>
        </div>
        {p.showcase && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: isMobile ? "1fr" : "repeat(2, minmax(0, 1fr))",
              gap: 18,
              marginTop: 28,
            }}
          >
            {p.showcase.map((item) => (
              <div
                key={item.title}
                style={{
                  padding: "20px 22px",
                  border: "1px solid rgba(255,255,255,0.07)",
                  background: "rgba(255,255,255,0.025)",
                  transition: "transform 0.4s ease, border-color 0.4s ease",
                  transform: hovered ? "translateY(-2px)" : "translateY(0)",
                }}
              >
                <div
                  style={{
                    fontFamily: "'Orbitron', sans-serif",
                    fontSize: 8,
                    letterSpacing: 3,
                    color: p.color,
                    textTransform: "uppercase",
                    marginBottom: 10,
                  }}
                >
                  {item.title}
                </div>
                <p
                  style={{
                    fontFamily: "Georgia, serif",
                    fontSize: 13,
                    lineHeight: 1.8,
                    color: "rgba(255,255,255,0.4)",
                  }}
                >
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        )}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 28 }}>
          {p.tools.map((tool) => (
            <span
              key={tool}
              style={{
                fontFamily: "'Orbitron', sans-serif",
                fontSize: 9,
                letterSpacing: 2,
                color: "rgba(255,255,255,0.55)",
                textTransform: "uppercase",
                padding: "10px 14px",
                border: "1px solid rgba(255,255,255,0.08)",
                background: "rgba(255,255,255,0.03)",
              }}
            >
              {tool}
            </span>
          ))}
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 40,
          }}
        >
          <span
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontSize: 9,
              letterSpacing: 3,
              color: "rgba(255,255,255,0.2)",
              textTransform: "uppercase",
            }}
          >
            {p.year}
          </span>
          <div
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontSize: 10,
              letterSpacing: 3,
              color: hovered ? p.color : "rgba(255,255,255,0.2)",
              textTransform: "uppercase",
              transition: "color 0.3s",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            {p.ctaLabel || "View Case Study"}
            <span style={{ transition: "transform 0.3s", transform: hovered ? "translateX(6px)" : "translateX(0)" }}>
              -
            </span>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

function ScrollProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(total <= 0 ? 0 : window.scrollY / total);
    };
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div style={{ position: "fixed", top: 0, left: 0, right: 0, height: 2, zIndex: 12000, background: "rgba(255,255,255,0.04)" }}>
      <div
        style={{
          width: `${progress * 100}%`,
          height: "100%",
          background: "linear-gradient(90deg, #64C8FF, #7EE0D6)",
          boxShadow: "0 0 18px rgba(100,200,255,0.45)",
          transition: "width 0.15s ease-out",
        }}
      />
    </div>
  );
}

function IntroOverlay() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timeout = setTimeout(() => setVisible(false), 1700);
    return () => clearTimeout(timeout);
  }, []);
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 11000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "radial-gradient(circle at 50% 40%, rgba(14,32,60,0.96), rgba(2,4,12,1))",
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? "auto" : "none",
        transition: "opacity 0.9s ease",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <div style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 10, letterSpacing: 8, color: "#64C8FF", textTransform: "uppercase", marginBottom: 22, animation: "fadeSlideUp 0.8s ease both" }}>
          Cinematic Portfolio
        </div>
        <div style={{ fontFamily: "'Clash Display', 'Syne', sans-serif", fontSize: "clamp(38px, 7vw, 88px)", letterSpacing: -2, lineHeight: 0.95, animation: "fadeSlideUp 0.9s ease 0.12s both" }}>
          Chizuru
          <br />
          <span style={{ WebkitTextStroke: "1px rgba(126,224,214,0.7)", color: "transparent" }}>Experience</span>
        </div>
      </div>
    </div>
  );
}

function SoundToggle() {
  const [active, setActive] = useState(false);
  const audioRef = useRef(null);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    setSupported(Boolean(window.AudioContext || window.webkitAudioContext));
  }, []);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        try {
          audioRef.current.oscillators.forEach((osc) => osc.stop());
          audioRef.current.ctx.close();
        } catch {}
      }
    };
  }, []);

  const toggle = async () => {
    if (!supported) return;
    if (!audioRef.current) {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      const oscillators = [
        { type: "sine", frequency: 196 },
        { type: "triangle", frequency: 220 },
      ].map((config) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = config.type;
        osc.frequency.value = config.frequency;
        gain.gain.value = 0.35;
        osc.connect(gain);
        gain.connect(master);
        osc.start();
        return osc;
      });
      audioRef.current = { ctx, master, oscillators };
    }
    if (audioRef.current.ctx.state === "suspended") {
      await audioRef.current.ctx.resume();
    }
    const next = !active;
    audioRef.current.master.gain.cancelScheduledValues(audioRef.current.ctx.currentTime);
    audioRef.current.master.gain.linearRampToValueAtTime(next ? 0.02 : 0, audioRef.current.ctx.currentTime + 0.3);
    setActive(next);
  };

  if (!supported) return null;

  return (
    <button
      onClick={toggle}
      data-cursor="press"
      style={{
        position: "fixed",
        right: 28,
        bottom: 28,
        zIndex: 9000,
        padding: "12px 16px",
        border: "1px solid rgba(255,255,255,0.08)",
        background: "rgba(2,4,12,0.72)",
        backdropFilter: "blur(14px)",
        color: active ? "#7EE0D6" : "rgba(255,255,255,0.5)",
        fontFamily: "'Orbitron', sans-serif",
        fontSize: 9,
        letterSpacing: 3,
        textTransform: "uppercase",
        cursor: "none",
      }}
    >
      {active ? "Ambient On" : "Ambient Off"}
    </button>
  );
}

function useViewport() {
  const [width, setWidth] = useState(window.innerWidth);
  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return {
    width,
    isMobile: width < 820,
    isTablet: width < 1080,
  };
}

function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0] || "");
  useEffect(() => {
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target?.id) {
          setActive(visible.target.id);
        }
      },
      { threshold: [0.2, 0.45, 0.7], rootMargin: "-15% 0px -25% 0px" }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [ids]);
  return active;
}

function ProjectCard({ p, index, onOpen }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Reveal delay={index * 120}>
      <div
        data-cursor="view"
        onClick={() => onOpen?.(p)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          position: "relative",
          background: p.bg,
          border: `1px solid ${hovered ? p.color + "40" : "rgba(255,255,255,0.06)"}`,
          padding: "40px",
          cursor: "none",
          transition: "all 0.5s ease",
          transform: hovered ? "translateY(-4px)" : "translateY(0)",
          overflow: "hidden",
          minHeight: "100%",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 22,
            right: 28,
            fontFamily: "'Orbitron', sans-serif",
            fontSize: 54,
            fontWeight: 800,
            color: "rgba(255,255,255,0.04)",
            lineHeight: 1,
          }}
        >
          {p.id}
        </div>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(circle at 50% 100%, ${p.color}10 0%, transparent 60%)`,
            opacity: hovered ? 1 : 0,
            transition: "opacity 0.5s",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            marginBottom: 18,
          }}
        >
          <div
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontSize: 9,
              letterSpacing: 3,
              color: p.color,
              textTransform: "uppercase",
            }}
          >
            {p.category}
          </div>
          <div
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontSize: 9,
              letterSpacing: 3,
              color: "rgba(255,255,255,0.22)",
              textTransform: "uppercase",
            }}
          >
            {p.role}
          </div>
        </div>
        <h3
          style={{
            fontFamily: "'Clash Display', 'Syne', sans-serif",
            fontSize: "clamp(24px, 3vw, 40px)",
            fontWeight: 800,
            letterSpacing: -1,
            lineHeight: 1.05,
            marginBottom: 8,
          }}
        >
          {p.title}
        </h3>
        <div
          style={{
            fontFamily: "Georgia, serif",
            fontSize: 13,
            color: "rgba(255,255,255,0.3)",
            marginBottom: 18,
            letterSpacing: 1,
          }}
        >
          {p.sub}
        </div>
        <p
          style={{
            fontFamily: "Georgia, serif",
            fontSize: 14,
            lineHeight: 1.7,
            color: "rgba(255,255,255,0.48)",
            marginBottom: 24,
          }}
        >
          {p.description}
        </p>
        <div
          style={{
            fontFamily: "'Orbitron', sans-serif",
            fontSize: 9,
            letterSpacing: 3,
            color: p.color,
            textTransform: "uppercase",
            marginBottom: 10,
          }}
        >
          Problem Solved
        </div>
        <p
          style={{
            fontFamily: "Georgia, serif",
            fontSize: 13,
            lineHeight: 1.7,
            color: "rgba(255,255,255,0.38)",
            marginBottom: 24,
          }}
        >
          {p.problem}
        </p>
        <div
          style={{
            fontFamily: "'Orbitron', sans-serif",
            fontSize: 9,
            letterSpacing: 3,
            color: p.color,
            textTransform: "uppercase",
            marginBottom: 12,
          }}
        >
          Features Built
        </div>
        <div style={{ display: "grid", gap: 10, marginBottom: 24 }}>
          {p.features.map((feature) => (
            <div
              key={feature}
              style={{
                display: "flex",
                gap: 10,
                alignItems: "flex-start",
                fontFamily: "Georgia, serif",
                fontSize: 13,
                lineHeight: 1.6,
                color: "rgba(255,255,255,0.42)",
              }}
            >
              <span style={{ color: p.color, lineHeight: 1 }}>+</span>
              <span>{feature}</span>
            </div>
          ))}
        </div>
        <div
          style={{
            fontFamily: "'Orbitron', sans-serif",
            fontSize: 9,
            letterSpacing: 3,
            color: p.color,
            textTransform: "uppercase",
            marginBottom: 12,
          }}
        >
          Tech Stack
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 24 }}>
          {p.tools.map((tool) => (
            <span
              key={tool}
              style={{
                fontFamily: "'Orbitron', sans-serif",
                fontSize: 8,
                letterSpacing: 2,
                color: "rgba(255,255,255,0.55)",
                textTransform: "uppercase",
                padding: "8px 12px",
                border: "1px solid rgba(255,255,255,0.08)",
                background: "rgba(255,255,255,0.03)",
              }}
            >
              {tool}
            </span>
          ))}
        </div>
        <div
          style={{
            paddingTop: 20,
            borderTop: "1px solid rgba(255,255,255,0.06)",
            display: "grid",
            gap: 16,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: "'Orbitron', sans-serif",
                fontSize: 8,
                letterSpacing: 3,
                color: "rgba(255,255,255,0.22)",
                textTransform: "uppercase",
                marginBottom: 8,
              }}
            >
              Impact
            </div>
            <p
              style={{
                fontFamily: "Georgia, serif",
                fontSize: 13,
                lineHeight: 1.7,
                color: "rgba(255,255,255,0.4)",
              }}
            >
              {p.impact}
            </p>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 16,
            }}
          >
            <span
              style={{
                fontFamily: "'Orbitron', sans-serif",
                fontSize: 9,
                letterSpacing: 3,
                color: "rgba(255,255,255,0.2)",
                textTransform: "uppercase",
              }}
            >
              {p.year}
            </span>
            <div
              style={{
                fontFamily: "'Orbitron', sans-serif",
                fontSize: 10,
                letterSpacing: 3,
                color: hovered ? p.color : "rgba(255,255,255,0.2)",
                textTransform: "uppercase",
                transition: "color 0.3s",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              View Case Study
              <span style={{ transition: "transform 0.3s", transform: hovered ? "translateX(6px)" : "translateX(0)" }}>
                -
              </span>
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

function CaseStudyModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 10050,
        background: "rgba(2,4,12,0.88)",
        backdropFilter: "blur(22px)",
        padding: "40px 20px",
        overflowY: "auto",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: 980,
          margin: "0 auto",
          border: "1px solid rgba(255,255,255,0.08)",
          background: project.bg,
          padding: "40px",
          position: "relative",
        }}
      >
        <button
          onClick={onClose}
          data-cursor="press"
          style={{
            position: "absolute",
            top: 20,
            right: 20,
            border: "1px solid rgba(255,255,255,0.08)",
            background: "rgba(2,4,12,0.55)",
            color: "rgba(255,255,255,0.7)",
            fontFamily: "'Orbitron', sans-serif",
            fontSize: 9,
            letterSpacing: 3,
            textTransform: "uppercase",
            padding: "10px 12px",
            cursor: "none",
          }}
        >
          Close
        </button>
        <div style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 9, letterSpacing: 4, color: project.color, textTransform: "uppercase", marginBottom: 18 }}>
          {project.category} / Case Study
        </div>
        <h3 style={{ fontFamily: "'Clash Display', 'Syne', sans-serif", fontSize: "clamp(36px, 5vw, 64px)", lineHeight: 0.98, letterSpacing: -2, marginBottom: 14 }}>
          {project.title}
        </h3>
        <p style={{ fontFamily: "Georgia, serif", fontSize: 18, lineHeight: 1.8, color: "rgba(255,255,255,0.55)", maxWidth: 760, marginBottom: 28 }}>
          {project.description}
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 18, marginBottom: 28 }}>
          <div style={{ padding: "22px", border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.03)" }}>
            <div style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 8, letterSpacing: 3, color: project.color, textTransform: "uppercase", marginBottom: 10 }}>Problem Solved</div>
            <p style={{ fontFamily: "Georgia, serif", fontSize: 14, lineHeight: 1.8, color: "rgba(255,255,255,0.42)" }}>{project.problem}</p>
          </div>
          <div style={{ padding: "22px", border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.03)" }}>
            <div style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 8, letterSpacing: 3, color: project.color, textTransform: "uppercase", marginBottom: 10 }}>Role & Impact</div>
            <p style={{ fontFamily: "Georgia, serif", fontSize: 14, lineHeight: 1.8, color: "rgba(255,255,255,0.42)" }}>{project.role}. {project.impact}</p>
          </div>
        </div>
        {project.showcase && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, marginBottom: 24 }}>
            {project.showcase.map((item) => (
              <div key={item.title} style={{ padding: "20px", border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.02)" }}>
                <div style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 8, letterSpacing: 3, color: project.color, textTransform: "uppercase", marginBottom: 10 }}>{item.title}</div>
                <p style={{ fontFamily: "Georgia, serif", fontSize: 13, lineHeight: 1.75, color: "rgba(255,255,255,0.42)" }}>{item.body}</p>
              </div>
            ))}
          </div>
        )}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {project.tools.map((tool) => (
            <span key={tool} style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 8, letterSpacing: 2, color: "rgba(255,255,255,0.6)", textTransform: "uppercase", padding: "8px 12px", border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.03)" }}>
              {tool}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Work() {
  const { isMobile } = useViewport();
  const ref = useRef(null);
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedProject, setSelectedProject] = useState(null);
  const [sectionProgress, setSectionProgress] = useState(0);
  const filters = ["All", ...PROJECT_CATEGORY_ORDER];
  const filteredProjects = activeFilter === "All" ? PROJECTS : PROJECTS.filter((p) => p.category === activeFilter);
  const featuredProjects = filteredProjects.filter((p) => p.featured);
  const groupedProjects = PROJECT_CATEGORY_ORDER.map((category) => ({
    category,
    projects: filteredProjects.filter((p) => p.category === category),
  })).filter((group) => group.projects.length > 0);

  useEffect(() => {
    const onScroll = () => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const next = total <= 0 ? 1 : Math.min(1, Math.max(0, -rect.top / total));
      setSectionProgress(next);
    };
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section
      ref={ref}
      id="work"
      style={{ position: "relative", padding: "140px 48px", minHeight: "100vh" }}
    >
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ position: "sticky", top: 88, zIndex: 12, marginBottom: 22 }}>
          <div style={{ width: "100%", height: 2, background: "rgba(255,255,255,0.05)" }}>
            <div style={{ width: `${sectionProgress * 100}%`, height: "100%", background: "linear-gradient(90deg, #64C8FF, #7EE0D6)", transition: "width 0.15s ease-out" }} />
          </div>
        </div>
        <Reveal>
          <div
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontSize: 10,
              letterSpacing: 8,
              color: "#64C8FF",
              textTransform: "uppercase",
              marginBottom: 20,
            }}
          >
            Chapter 02 - Selected Works
          </div>
          <h2
            style={{
              fontFamily: "'Clash Display', 'Syne', sans-serif",
              fontSize: "clamp(40px, 6vw, 88px)",
              fontWeight: 800,
              lineHeight: 1,
              letterSpacing: -2,
              marginBottom: 80,
            }}
          >
            Projects that
            <br />
            <span style={{ WebkitTextStroke: "1px rgba(255,255,255,0.2)", color: "transparent" }}>
              leave marks.
            </span>
          </h2>
          <p
            style={{
              maxWidth: 720,
              fontFamily: "Georgia, serif",
              fontSize: 18,
              lineHeight: 1.8,
              color: "rgba(255,255,255,0.42)",
              marginBottom: 80,
            }}
          >
            A selection of real front-end and product work focused on polished UI engineering, structured digital
            storytelling, and interfaces built to feel premium from first impression to final interaction.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 26 }}>
            {filters.map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                data-cursor="press"
                style={{
                  padding: "10px 14px",
                  border: `1px solid ${activeFilter === filter ? "rgba(126,224,214,0.35)" : "rgba(255,255,255,0.08)"}`,
                  background: activeFilter === filter ? "rgba(126,224,214,0.08)" : "rgba(255,255,255,0.02)",
                  color: activeFilter === filter ? "#7EE0D6" : "rgba(255,255,255,0.45)",
                  fontFamily: "'Orbitron', sans-serif",
                  fontSize: 9,
                  letterSpacing: 3,
                  textTransform: "uppercase",
                  cursor: "none",
                }}
              >
                {filter}
              </button>
            ))}
          </div>
        </Reveal>
        {featuredProjects.length > 0 && (
          <div style={{ marginBottom: 90 }}>
            <Reveal>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-end",
                  gap: 24,
                  marginBottom: 28,
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: "'Orbitron', sans-serif",
                      fontSize: 10,
                      letterSpacing: 6,
                      color: "#64C8FF",
                      textTransform: "uppercase",
                      marginBottom: 12,
                    }}
                  >
                    Featured Projects
                  </div>
                  <p
                    style={{
                      maxWidth: 620,
                      fontFamily: "Georgia, serif",
                      fontSize: 15,
                      lineHeight: 1.8,
                      color: "rgba(255,255,255,0.35)",
                    }}
                  >
                    Flagship work that best represents how I approach interface design, front-end craftsmanship, and
                    professional digital execution.
                  </p>
                </div>
              </div>
            </Reveal>
            <div style={{ display: "grid", gap: 2 }}>
              {featuredProjects.map((p, i) => (
                <FeaturedProjectCard key={p.id} p={p} index={i} onOpen={setSelectedProject} />
              ))}
            </div>
          </div>
        )}

        <div style={{ display: "grid", gap: 64 }}>
          {groupedProjects.map(({ category, projects }, groupIndex) => (
            <div key={category}>
              <Reveal delay={groupIndex * 80}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-end",
                    gap: 24,
                    marginBottom: 22,
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontFamily: "'Orbitron', sans-serif",
                        fontSize: 10,
                        letterSpacing: 6,
                        color: "rgba(100,200,255,0.9)",
                        textTransform: "uppercase",
                        marginBottom: 10,
                      }}
                    >
                      {category}
                    </div>
                    <p
                      style={{
                        maxWidth: 620,
                        fontFamily: "Georgia, serif",
                        fontSize: 15,
                        lineHeight: 1.8,
                        color: "rgba(255,255,255,0.34)",
                      }}
                    >
                      {category === "Web Development" &&
                        "Custom front-end builds shaped around brand presentation, responsiveness, and polished user flow."}
                      {category === "Systems & Dashboards" &&
                        "Business-facing interfaces designed to simplify operations, improve clarity, and support structured workflows."}
                      {category === "Creative Experiments" &&
                        "Conceptual builds where motion, atmosphere, and interaction are used to create more memorable digital experiences."}
                    </p>
                  </div>
                </div>
              </Reveal>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: isMobile ? "1fr" : "repeat(2, minmax(0, 1fr))",
                  gap: 2,
                }}
              >
                {projects.map((p, i) => (
                  <ProjectCard key={p.id} p={p} index={groupIndex * 3 + i} onOpen={setSelectedProject} />
                ))}
              </div>
            </div>
          ))}
        </div>
        <Reveal delay={240}>
          <div
            style={{
              marginTop: 72,
              padding: "34px 32px",
              border: "1px solid rgba(255,255,255,0.08)",
              background: "linear-gradient(135deg, rgba(126,224,214,0.06), rgba(255,255,255,0.02))",
              display: "flex",
              justifyContent: "space-between",
              alignItems: isMobile ? "flex-start" : "center",
              flexDirection: isMobile ? "column" : "row",
              gap: 22,
            }}
          >
            <div>
              <div style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 9, letterSpacing: 4, color: "#7EE0D6", textTransform: "uppercase", marginBottom: 10 }}>
                Build Something Custom
              </div>
              <p style={{ fontFamily: "Georgia, serif", fontSize: 16, lineHeight: 1.8, color: "rgba(255,255,255,0.46)", maxWidth: 620 }}>
                Like what you see? I can build something custom for you with the same level of polish, motion, and front-end craft.
              </p>
            </div>
            <a
              href="#contact"
              data-cursor="view"
              style={{
                fontFamily: "'Orbitron', sans-serif",
                fontSize: 10,
                letterSpacing: 4,
                color: "#7EE0D6",
                textTransform: "uppercase",
                textDecoration: "none",
                padding: "16px 24px",
                border: "1px solid rgba(126,224,214,0.35)",
                background: "rgba(126,224,214,0.06)",
                cursor: "none",
                whiteSpace: "nowrap",
              }}
            >
              Start a Project
            </a>
          </div>
        </Reveal>
      </div>
      <CaseStudyModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  );
}

// â”€â”€â”€ Skills â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const SKILLS = [
  { name: "HTML", level: 99, cat: "Core" },
  { name: "JavaScript", level: 97, cat: "Core" },
  { name: "Three.js / WebGL", level: 95, cat: "3D & Graphics" },
  { name: "React / Next.js", level: 98, cat: "Frameworks" },
  { name: "GSAP / Animation", level: 96, cat: "Motion" },
  { name: "Framer Motion", level: 92, cat: "Motion" },
  { name: "TypeScript", level: 90, cat: "Core" },
  { name: "GLSL Shaders", level: 82, cat: "3D & Graphics" },
  { name: "CSS / Tailwind", level: 97, cat: "Core" },
  { name: "D3.js / Viz", level: 85, cat: "Data" },
];

function SkillOrb({ skill, index }) {
  const [hovered, setHovered] = useState(false);
  const size = 80 + (skill.level / 100) * 50;
  return (
    <Reveal delay={index * 80}>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          cursor: "none",
        }}
      >
        <div
          style={{
            width: size,
            height: size,
            borderRadius: "50%",
            border: `1px solid ${hovered ? "rgba(100,200,255,0.5)" : "rgba(100,200,255,0.15)"}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            transition: "all 0.4s",
            background: hovered ? "rgba(100,200,255,0.05)" : "transparent",
            boxShadow: hovered ? "0 0 30px rgba(100,200,255,0.15), inset 0 0 20px rgba(100,200,255,0.05)" : "none",
          }}
        >
          {/* Ring progress */}
          <svg
            style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}
            viewBox="0 0 100 100"
          >
            <circle cx="50" cy="50" r="48" fill="none" stroke="rgba(100,200,255,0.05)" strokeWidth="1" />
            <circle
              cx="50" cy="50" r="48" fill="none"
              stroke="#64C8FF"
              strokeWidth="1"
              strokeDasharray={`${skill.level * 3.015} 301.5`}
              strokeLinecap="round"
              opacity={hovered ? 0.8 : 0.3}
              style={{ transition: "all 0.4s" }}
            />
          </svg>
          <span
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontSize: 14,
              fontWeight: 700,
              color: hovered ? "#64C8FF" : "rgba(255,255,255,0.5)",
              transition: "color 0.4s",
            }}
          >
            {skill.level}
          </span>
        </div>
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontSize: 9,
              letterSpacing: 2,
              color: hovered ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.4)",
              textTransform: "uppercase",
              transition: "color 0.4s",
              lineHeight: 1.4,
            }}
          >
            {skill.name}
          </div>
          <div
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontSize: 8,
              color: "#64C8FF",
              opacity: 0.5,
              textTransform: "uppercase",
              letterSpacing: 2,
              marginTop: 2,
            }}
          >
            {skill.cat}
          </div>
        </div>
      </div>
    </Reveal>
  );
}

function Skills() {
  const { isMobile } = useViewport();
  return (
    <section
      id="skills"
      style={{
        position: "relative",
        padding: "140px 48px",
        background: "linear-gradient(to bottom, transparent, rgba(10,20,50,0.3), transparent)",
      }}
    >
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <Reveal>
          <div
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontSize: 10,
              letterSpacing: 8,
              color: "#64C8FF",
              textTransform: "uppercase",
              marginBottom: 20,
            }}
          >
            ? &nbsp; Chapter 03 &nbsp; — &nbsp; Capabilities
          </div>
          <h2
            style={{
              fontFamily: "'Clash Display', 'Syne', sans-serif",
              fontSize: "clamp(40px, 6vw, 88px)",
              fontWeight: 800,
              lineHeight: 1,
              letterSpacing: -2,
              marginBottom: 80,
            }}
          >
            The tools of
            <br />
            <span style={{ WebkitTextStroke: "1px rgba(255,255,255,0.2)", color: "transparent" }}>
              the craft.
            </span>
          </h2>
        </Reveal>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: isMobile ? 28 : 48,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {SKILLS.map((s, i) => (
            <SkillOrb key={s.name} skill={s} index={i} />
          ))}
        </div>
        {/* Tech stack marquee */}
        <Reveal delay={400}>
          <div style={{ marginTop: 100, overflow: "hidden" }}>
            <div style={{ display: "flex", gap: 60, animation: "marquee 20s linear infinite", whiteSpace: "nowrap" }}>
              {[...Array(3)].flatMap((_, cycleIndex) =>
                ["HTML", "JavaScript", "React", "Three.js", "GSAP", "WebGL", "TypeScript", "Next.js", "Framer Motion", "D3.js", "GLSL", "Tailwind"].map((t) => (
                  <span
                    key={`${cycleIndex}-${t}`}
                    style={{
                      fontFamily: "'Orbitron', sans-serif",
                      fontSize: 11,
                      letterSpacing: 4,
                      color: "rgba(255,255,255,0.12)",
                      textTransform: "uppercase",
                    }}
                  >
                    {t} &nbsp; ?
                  </span>
                ))
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// â”€â”€â”€ Lab / Experiments â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const EXPERIMENTS = [
  { title: "Fluid Shader", desc: "Real-time fluid simulation", emoji: "ðŸŒŠ", color: "#64C8FF" },
  { title: "Neural Paths", desc: "Generative connection art", emoji: "ðŸ§ ", color: "#FF6B6B" },
  { title: "Void Particles", desc: "5000-particle attractor", emoji: "âš«", color: "#64FFB4" },
  { title: "Liquid Glass", desc: "CSS backdrop + refractions", emoji: "ðŸ”®", color: "#D4AF37" },
  { title: "Audio Reactive", desc: "Visualizer with Web Audio API", emoji: "ðŸŽµ", color: "#FF64C8" },
  { title: "Infinite Zoom", desc: "Fractal exploration engine", emoji: "ðŸ”­", color: "#C864FF" },
];

function Lab() {
  const { isMobile } = useViewport();
  return (
    <section
      id="lab"
      style={{ position: "relative", padding: "140px 48px" }}
    >
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <Reveal>
          <div
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontSize: 10,
              letterSpacing: 8,
              color: "#64C8FF",
              textTransform: "uppercase",
              marginBottom: 20,
            }}
          >
            ? &nbsp; Chapter 04 &nbsp; — &nbsp; The Lab
          </div>
          <h2
            style={{
              fontFamily: "'Clash Display', 'Syne', sans-serif",
              fontSize: "clamp(40px, 6vw, 88px)",
              fontWeight: 800,
              lineHeight: 1,
              letterSpacing: -2,
              marginBottom: 80,
            }}
          >
            Experiments &amp;
            <br />
            <span style={{ WebkitTextStroke: "1px rgba(255,255,255,0.2)", color: "transparent" }}>
              curiosities.
            </span>
          </h2>
        </Reveal>
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fit, minmax(240px, 1fr))", gap: 2 }}>
          {EXPERIMENTS.map((e, i) => (
            <Reveal key={e.title} delay={i * 80}>
              <div
                className="experiment-card"
                data-cursor="view"
                style={{
                  padding: "40px 32px",
                  border: "1px solid rgba(255,255,255,0.06)",
                  position: "relative",
                  overflow: "hidden",
                  cursor: "none",
                  minHeight: 180,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  transition: "all 0.4s",
                  background: "rgba(255,255,255,0.01)",
                }}
              >
                <div style={{ fontSize: 32 }}>{e.emoji}</div>
                <div>
                  <div
                    style={{
                      fontFamily: "'Orbitron', sans-serif",
                      fontSize: 12,
                      letterSpacing: 2,
                      color: e.color,
                      textTransform: "uppercase",
                      marginBottom: 6,
                    }}
                  >
                    {e.title}
                  </div>
                  <div
                    style={{
                      fontFamily: "Georgia, serif",
                      fontSize: 13,
                      color: "rgba(255,255,255,0.3)",
                    }}
                  >
                    {e.desc}
                  </div>
                </div>
                <div
                  className="card-shine"
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: `linear-gradient(135deg, ${e.color}05 0%, transparent 50%)`,
                    opacity: 0,
                    transition: "opacity 0.4s",
                  }}
                />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// â”€â”€â”€ Testimonials â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const TESTIMONIALS = [
  {
    quote: "The most immersive web experience we've ever launched. Sales increased 340% in the first week.",
    name: "Sarah Chen",
    role: "CMO, Luminary Brands",
    initials: "SC",
  },
  {
    quote: "Chizuru doesn't build websites. She builds experiences that leave you breathless. An absolute artist.",
    name: "Marcus Reid",
    role: "Creative Director, Forma Studio",
    initials: "MR",
  },
  {
    quote: "Our Awwwards SOTD was entirely down to Chizuru's vision. The animations speak a language beyond words.",
    name: "Yuki Tanaka",
    role: "Founder, Obsidian Digital",
    initials: "YT",
  },
];

function Testimonials() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setActive((a) => (a + 1) % TESTIMONIALS.length), 4000);
    return () => clearInterval(t);
  }, []);
  const t = TESTIMONIALS[active];
  return (
    <section style={{ position: "relative", padding: "140px 48px" }}>
      <div style={{ maxWidth: 900, margin: "0 auto", textAlign: "center" }}>
        <Reveal>
          <div
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontSize: 10,
              letterSpacing: 8,
              color: "#64C8FF",
              textTransform: "uppercase",
              marginBottom: 60,
            }}
          >
            ? &nbsp; Chapter 05 &nbsp; — &nbsp; Voices
          </div>
          <div style={{ fontSize: 48, marginBottom: 32, opacity: 0.2 }}>"</div>
          <p
            key={active}
            style={{
              fontFamily: "'DM Serif Display', Georgia, serif",
              fontSize: "clamp(20px, 2.5vw, 30px)",
              lineHeight: 1.6,
              color: "rgba(255,255,255,0.8)",
              marginBottom: 48,
              animation: "fadeIn 0.6s ease",
            }}
          >
            {t.quote}
          </p>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: "50%",
                background: "linear-gradient(135deg, rgba(100,200,255,0.3), rgba(100,200,255,0.05))",
                border: "1px solid rgba(100,200,255,0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "'Orbitron', sans-serif",
                fontSize: 12,
                color: "#64C8FF",
              }}
            >
              {t.initials}
            </div>
            <div>
              <div
                style={{
                  fontFamily: "'Orbitron', sans-serif",
                  fontSize: 12,
                  letterSpacing: 2,
                  color: "rgba(255,255,255,0.7)",
                  textTransform: "uppercase",
                }}
              >
                {t.name}
              </div>
              <div style={{ fontFamily: "Georgia, serif", fontSize: 12, color: "rgba(255,255,255,0.3)", marginTop: 3 }}>
                {t.role}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 40 }}>
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                style={{
                  width: i === active ? 32 : 6,
                  height: 6,
                  borderRadius: 3,
                  background: i === active ? "#64C8FF" : "rgba(255,255,255,0.15)",
                  border: "none",
                  cursor: "none",
                  transition: "all 0.3s",
                  padding: 0,
                }}
              />
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// â”€â”€â”€ Contact â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function Contact() {
  const { isMobile } = useViewport();
  const [copied, setCopied] = useState("");
  const contactItems = [
    {
      label: "Email",
      value: "chizuruogbonna123@gmail.com",
      href: "mailto:chizuruogbonna123@gmail.com",
    },
    {
      label: "WhatsApp",
      value: "09127343368",
      href: "https://wa.me/2349127343368",
    },
    {
      label: "TikTok",
      value: "@iamflossin",
      href: "https://www.tiktok.com/@iamflossin",
    },
    {
      label: "Instagram",
      value: "@flossindinero",
      href: "https://www.instagram.com/flossindinero/",
    },
  ];
  const copyValue = async (label, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      setTimeout(() => setCopied(""), 1800);
    } catch {}
  };

  return (
    <section
      id="contact"
      style={{
        position: "relative",
        minHeight: "100vh",
        padding: "140px 48px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {/* Final scene glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse 70% 70% at 50% 50%, rgba(20,50,120,0.25) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />
      <div style={{ maxWidth: 800, width: "100%", position: "relative", zIndex: 1, textAlign: "center" }}>
        <Reveal>
          <div
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontSize: 10,
              letterSpacing: 8,
              color: "#64C8FF",
              textTransform: "uppercase",
              marginBottom: 20,
            }}
          >
            Final Scene - Connect
          </div>
          <h2
            style={{
              fontFamily: "'Clash Display', 'Syne', sans-serif",
              fontSize: "clamp(44px, 7vw, 100px)",
              fontWeight: 800,
              lineHeight: 1,
              letterSpacing: -3,
              marginBottom: 24,
            }}
          >
            Let's build
            <br />
            <span
              style={{
                WebkitTextStroke: "1px rgba(100,200,255,0.5)",
                color: "transparent",
              }}
            >
              worlds.
            </span>
          </h2>
          <p
            style={{
              fontFamily: "'DM Serif Display', Georgia, serif",
              fontSize: 18,
              color: "rgba(255,255,255,0.4)",
              marginBottom: 64,
              lineHeight: 1.7,
            }}
          >
            Open for freelance work, creative collaborations, and premium front-end builds. Reach out directly through any of
            the channels below and expect a fast response.
          </p>
          <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 12, marginBottom: 54 }}>
            {["Open for freelance work", "Available for collaborations", "Fast response"].map((item) => (
              <span
                key={item}
                style={{
                  fontFamily: "'Orbitron', sans-serif",
                  fontSize: 8,
                  letterSpacing: 3,
                  color: "rgba(255,255,255,0.6)",
                  textTransform: "uppercase",
                  padding: "10px 12px",
                  border: "1px solid rgba(255,255,255,0.08)",
                  background: "rgba(255,255,255,0.03)",
                }}
              >
                {item}
              </span>
            ))}
          </div>
        </Reveal>
        <Reveal delay={200}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: isMobile ? "1fr" : "repeat(2, minmax(0, 1fr))",
              gap: 2,
            }}
          >
            {contactItems.map((item) => (
              <div
                key={item.label}
                style={{
                  padding: "36px 32px",
                  border: "1px solid rgba(255,255,255,0.08)",
                  background: "rgba(255,255,255,0.03)",
                  display: "grid",
                  gap: 18,
                  transition: "all 0.3s ease",
                }}
              >
                <a
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="view"
                  style={{ textDecoration: "none", display: "block", cursor: "none" }}
                >
                  <div
                    style={{
                      fontFamily: "'Orbitron', sans-serif",
                      fontSize: 9,
                      letterSpacing: 4,
                      color: "#64C8FF",
                      textTransform: "uppercase",
                      marginBottom: 14,
                    }}
                  >
                    {item.label}
                  </div>
                  <div
                    style={{
                      fontFamily: "'DM Serif Display', Georgia, serif",
                      fontSize: "clamp(18px, 2vw, 28px)",
                      color: "rgba(255,255,255,0.82)",
                      lineHeight: 1.4,
                      wordBreak: "break-word",
                    }}
                  >
                    {item.value}
                  </div>
                </a>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                  <button
                    onClick={() => copyValue(item.label, item.value)}
                    data-cursor="press"
                    style={{
                      border: "1px solid rgba(255,255,255,0.08)",
                      background: "rgba(255,255,255,0.02)",
                      color: copied === item.label ? "#7EE0D6" : "rgba(255,255,255,0.5)",
                      fontFamily: "'Orbitron', sans-serif",
                      fontSize: 8,
                      letterSpacing: 3,
                      textTransform: "uppercase",
                      padding: "10px 12px",
                      cursor: "none",
                    }}
                  >
                    {copied === item.label ? "Copied" : `Copy ${item.label}`}
                  </button>
                  <span style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 8, letterSpacing: 3, color: "rgba(255,255,255,0.22)", textTransform: "uppercase" }}>
                    Direct contact
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// â”€â”€â”€ Footer â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function Footer() {
  const { isMobile } = useViewport();
  return (
    <footer
      style={{
        padding: isMobile ? "24px 18px" : "32px 48px",
        borderTop: "1px solid rgba(255,255,255,0.04)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexDirection: isMobile ? "column" : "row",
        gap: 12,
      }}
    >
      <span
        style={{
          fontFamily: "'Orbitron', sans-serif",
          fontSize: 9,
          letterSpacing: 4,
          color: "rgba(255,255,255,0.15)",
          textTransform: "uppercase",
        }}
      >
        © 2025 Chizuru
      </span>
      <span
        style={{
          fontFamily: "'Orbitron', sans-serif",
          fontSize: 9,
          letterSpacing: 4,
          color: "rgba(100,200,255,0.2)",
          textTransform: "uppercase",
        }}
      >
        Crafted with intention
      </span>
    </footer>
  );
}

// â”€â”€â”€ App â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function App() {
  const [konamiPos, setKonamiPos] = useState(0);
  const [easterEgg, setEasterEgg] = useState(false);
  const activeSection = useActiveSection(["home", "story", "services", "work", "skills", "lab", "contact"]);
  const KONAMI = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  useEffect(() => {
    const h = (e) => {
      if (e.key === KONAMI[konamiPos]) {
        const next = konamiPos + 1;
        if (next === KONAMI.length) {
          setEasterEgg(true);
          setTimeout(() => setEasterEgg(false), 3000);
          setKonamiPos(0);
        } else {
          setKonamiPos(next);
        }
      } else {
        setKonamiPos(0);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [konamiPos]);

  return (
    <>
      <IntroOverlay />
      <ScrollProgress />
      <CustomCursor />
      <ParticleField />
      <Nav active={activeSection} />
      <SoundToggle />

      <main>
        <Hero />
        <Story />
        <Services />
        <Work />
        <Skills />
        <Lab />
        <Testimonials />
        <Contact />
      </main>

      <Footer />

      {/* Easter Egg */}
      {easterEgg && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9997,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(2,4,12,0.9)",
            backdropFilter: "blur(20px)",
            animation: "easterPulse 0.5s ease",
            flexDirection: "column",
            gap: 20,
          }}
        >
          <div style={{ fontSize: 60 }}>??</div>
          <div
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontSize: 14,
              letterSpacing: 6,
              color: "#64C8FF",
              textTransform: "uppercase",
            }}
          >
            Chizuru signal unlocked
          </div>
          <div style={{ fontFamily: "Georgia, serif", fontSize: 16, color: "rgba(255,255,255,0.4)" }}>
            Welcome to the inner universe.
          </div>
        </div>
      )}
    </>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);


