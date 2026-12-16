import { lazy, Suspense, useEffect, useRef, useState } from "react";

import { getHeroCity } from "../lib/heroCity";
import ConsoleParticles from "./ConsoleParticles";

const HalftoneParticles = lazy(() => import("./HalftoneParticles"));

const WA_NUMBER = "525512252841";
const WA_TEXT = encodeURIComponent(
  "Hola César — vi tu página. Me frena [describe el reto]. ¿Tienes espacio esta semana para una llamada corta?",
);
const WA_URL = `https://wa.me/${WA_NUMBER}?text=${WA_TEXT}`;
const LINKEDIN_URL =
  "https://www.linkedin.com/in/cesar-cabrera-corona-b1269775/";
const X_URL = "https://x.com/ceccorona";
const ITCH_URL = "https://ccoronacesar.itch.io/";
const HERO = getHeroCity();
const HERO_SRC = HERO.src;

function WhatsAppIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

const glyphProps = {
  width: 30,
  height: 30,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

function PhoneGlyph() {
  return (
    <svg {...glyphProps}>
      <rect x="7" y="2.5" width="10" height="19" rx="2.2" />
      <path d="M11 18.5h2" />
    </svg>
  );
}

function GamepadGlyph() {
  return (
    <svg {...glyphProps}>
      <path d="M6 7.5h12a4 4 0 0 1 4 4V14a3 3 0 0 1-5.2 2L15 14H9l-1.8 2A3 3 0 0 1 2 14v-2.5a4 4 0 0 1 4-4z" />
      <path d="M8 9.8v3.4M6.3 11.5h3.4" />
      <circle cx="16" cy="10.8" r="0.7" />
      <circle cx="18" cy="12.8" r="0.7" />
    </svg>
  );
}

function NodesGlyph() {
  return (
    <svg {...glyphProps}>
      <circle cx="5" cy="6" r="2" />
      <circle cx="19" cy="6" r="2" />
      <circle cx="12" cy="18" r="2" />
      <path d="M7 6h10M6.1 7.7l4.8 8.6M17.9 7.7l-4.8 8.6" />
    </svg>
  );
}

function PlusGlyph() {
  return (
    <svg {...glyphProps}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

const POSSIBILITIES = [
  {
    id: "movil",
    num: "01",
    title: "Móvil",
    hook: "Apps que la gente disfruta.",
    detail: "iOS y Android, de la idea a una app lista para crecer.",
    Glyph: PhoneGlyph,
  },
  {
    id: "juegos",
    num: "02",
    title: "Videojuegos",
    hook: "Mundos que invitan a entrar.",
    detail:
      "Juegos y experiencias interactivas: lo que siente el jugador y los sistemas detrás.",
    Glyph: GamepadGlyph,
  },
  {
    id: "sistemas",
    num: "03",
    title: "Sistemas de negocio",
    hook: "Menos fricción, más tiempo.",
    detail: "Herramientas e integraciones que ordenan la operación.",
    Glyph: NodesGlyph,
  },
  {
    id: "otro",
    num: "04",
    title: "Otro reto",
    hook: "Cuéntame el tuyo.",
    detail: "",
    Glyph: PlusGlyph,
  },
];

function ConsoleMenu() {
  const [active, setActive] = useState(0);
  const headRefs = useRef([]);
  const intentRef = useRef(0);

  useEffect(() => () => clearTimeout(intentRef.current), []);

  const activateSoon = (index) => {
    clearTimeout(intentRef.current);
    intentRef.current = setTimeout(() => setActive(index), 70);
  };

  const cancelIntent = () => clearTimeout(intentRef.current);

  const onKeyDown = (event) => {
    const last = POSSIBILITIES.length - 1;
    let next = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = active === last ? 0 : active + 1;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = active === 0 ? last : active - 1;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = last;
    }
    if (next === null) return;
    event.preventDefault();
    cancelIntent();
    setActive(next);
    headRefs.current[next]?.focus();
  };

  return (
    <div
      className="console-menu"
      role="group"
      aria-label="Qué puedo construir contigo"
      onKeyDown={onKeyDown}
      onMouseLeave={cancelIntent}
    >
      {POSSIBILITIES.map((item, index) => {
        const isActive = index === active;
        const { Glyph } = item;
        return (
          <div
            key={item.id}
            className={`console-tile${isActive ? " is-active" : ""}${
              item.id === "otro" ? " is-minor" : ""
            }`}
            onMouseEnter={() => activateSoon(index)}
          >
            {isActive ? <ConsoleParticles /> : null}
            <button
              type="button"
              ref={(el) => {
                headRefs.current[index] = el;
              }}
              className="console-head"
              aria-expanded={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => {
                cancelIntent();
                setActive(index);
              }}
              onFocus={() => setActive(index)}
            >
              <span className="console-top">
                <span className="console-glyph">
                  <Glyph />
                </span>
                <span className="console-num">{item.num}</span>
              </span>
              <span className="console-title">{item.title}</span>
            </button>
            <div className="console-more">
              <div className="console-more-inner">
                <p className="console-hook">{item.hook}</p>
                {item.detail ? (
                  <p className="console-detail">{item.detail}</p>
                ) : null}
                <a
                  className="console-cta"
                  href={WA_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Escríbeme <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function Portfolio() {
  const [heroReady, setHeroReady] = useState(false);
  const [mountFx, setMountFx] = useState(false);
  const [contactInView, setContactInView] = useState(false);
  const sectionsRef = useRef([]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setHeroReady(true);
      setMountFx(true);
      return undefined;
    }
    const id = requestAnimationFrame(() => setHeroReady(true));
    const idle =
      window.requestIdleCallback || ((cb) => setTimeout(cb, 180));
    const cancel =
      window.cancelIdleCallback || ((t) => clearTimeout(t));
    const idleId = idle(() => setMountFx(true));
    return () => {
      cancelAnimationFrame(id);
      cancel(idleId);
    };
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      sectionsRef.current.forEach((el) => el?.classList.add("is-visible"));
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" },
    );
    sectionsRef.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const target = document.getElementById("contacto");
    if (!target) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setContactInView(entry.isIntersecting),
      { threshold: 0.35 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const setSectionRef = (index) => (el) => {
    sectionsRef.current[index] = el;
  };

  return (
    <div className="page">
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>

      <header
        className={`hero ${heroReady ? "is-ready" : ""}`}
        data-city={HERO.id}
      >
        <div className="hero-stage" aria-hidden="true">
          {mountFx ? (
            <Suspense
              fallback={
                <img
                  className="halftone-poster"
                  src={HERO_SRC}
                  alt=""
                  decoding="async"
                />
              }
            >
              <HalftoneParticles src={HERO_SRC} />
            </Suspense>
          ) : (
            <img
              className="halftone-poster"
              src={HERO_SRC}
              alt=""
              decoding="async"
            />
          )}
        </div>

        <div className="hero-copy">
          <p className="eyebrow">Producto · Sistemas · Videojuegos</p>
          <p className="brand-name">Cesar Corona</p>
          <h1 className="hero-title">
            Lo que imaginas.
            <br />
            Hecho para funcionar.
          </h1>
          <p className="hero-support">
            Diseño y construyo apps, videojuegos y sistemas que resuelven
            problemas reales.
          </p>
          <div className="cta-group">
            <a
              className="btn-primary"
              href={WA_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon />
              Escríbeme
            </a>
          </div>
        </div>
      </header>

      <main id="contenido">
        <section
          className="section reveal"
          id="posibilidades"
          ref={setSectionRef(0)}
          aria-labelledby="problem-title"
        >
          <h2 id="problem-title" className="section-title">
            ¿Qué necesitas hacer posible?
          </h2>

          <ConsoleMenu />
        </section>

        <section
          className="section section-process reveal"
          ref={setSectionRef(1)}
          aria-labelledby="process-title"
        >
          <p className="section-kicker">El trabajo detrás de la idea</p>
          <h2 id="process-title" className="section-title process-title">
            No se trata de entregar código. Se trata de cambiar lo que hoy no
            funciona.
          </h2>
          <p className="section-lead process-lead">
            Me involucro en entender el problema, elegir qué conviene construir
            y dejar una base que el equipo pueda operar y hacer crecer. Importa
            la solución que queda, no la tecnología de moda.
          </p>
          <ol className="process-list">
            <li>
              <span className="process-num" aria-hidden="true">
                01
              </span>
              <span className="process-text">
                Entender el problema que sí vale la pena resolver.
              </span>
            </li>
            <li>
              <span className="process-num" aria-hidden="true">
                02
              </span>
              <span className="process-text">
                Diseñar una experiencia que la gente quiera usar.
              </span>
            </li>
            <li>
              <span className="process-num" aria-hidden="true">
                03
              </span>
              <span className="process-text">
                Construir sistemas que puedan crecer con el negocio.
              </span>
            </li>
          </ol>
        </section>

        <section
          className="section section-contact reveal"
          id="contacto"
          ref={setSectionRef(2)}
          aria-labelledby="contact-title"
        >
          <p className="section-kicker">
            El siguiente nivel empieza con una conversación
          </p>
          <h2 id="contact-title" className="section-title contact-title">
            ¿Qué te gustaría hacer posible?
          </h2>
          <p className="section-lead">
            Cuéntame qué le está quitando tiempo, energía o potencial a tu
            negocio. Empecemos por ahí.
          </p>
          <span className="contact-accent" aria-hidden="true" />
          <div className="contact-action">
            <a
              className="btn-primary btn-cta-invite"
              href={WA_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon />
              Escríbeme
            </a>
            <p className="cta-reassure">
              Respondo el mismo día · CDMX · sin formulario
            </p>
          </div>
          <nav className="footer-doors" aria-label="Enlaces">
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <a href={X_URL} target="_blank" rel="noopener noreferrer">
              X
            </a>
            <a href={ITCH_URL} target="_blank" rel="noopener noreferrer">
              itch.io
            </a>
          </nav>
        </section>
      </main>

      <a
        className={`sticky-wa${contactInView ? " is-hidden" : ""}`}
        href={WA_URL}
        tabIndex={contactInView ? -1 : undefined}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escríbeme por WhatsApp"
      >
        <WhatsAppIcon />
        <span>Escríbeme</span>
      </a>
    </div>
  );
}
