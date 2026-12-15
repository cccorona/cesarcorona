import { useEffect, useRef, useState } from "react";

const WA_NUMBER = "525512252841";
const WA_TEXT = encodeURIComponent(
  "Hola César, vi tu portfolio (mobile/gamedev + Lexx). Me interesa platicar un proyecto. ¿Tienes espacio esta semana?",
);
const WA_URL = `https://wa.me/${WA_NUMBER}?text=${WA_TEXT}`;
const LINKEDIN_URL =
  "https://www.linkedin.com/in/cesar-cabrera-corona-b1269775/";
const LEXX_URL = "https://lexx.games";
const ITCH_URL = "https://ccoronacesar.itch.io/";
const X_URL = "https://x.com/ceccorona";
const LEXX_STILL =
  "https://lexx.games/opengraph-image.png?opengraph-image.0359k-6fx_knv.png";

function CrowMark({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M8 42c4-6 7-14 8-22 1-5 4-9 9-11 3 5 2 11-1 16 7-3 14-2 20 2 3 2 6 6 7 11-8-1-15-4-20-8-2 5-6 10-12 14-4 2-8 3-11 3 1-2 1-4 0-5z"
        fill="currentColor"
      />
      <path
        d="M17 20c2-1 4 0 5 2l7-1c1 2 0 4-2 5l-6 1c-2 3-5 4-8 3 1-3 2-7 4-10z"
        fill="currentColor"
      />
      <path d="M48 36l10 2-8 4-2-6z" fill="currentColor" />
      <circle cx="22" cy="18" r="2" fill="var(--crow-amber)" />
    </svg>
  );
}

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

function CtaGroup({ className = "" }) {
  return (
    <div className={`cta-group ${className}`.trim()}>
      <a
        className="btn-whatsapp"
        href={WA_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        <WhatsAppIcon />
        Escríbeme por WhatsApp
      </a>
      <a
        className="btn-linkedin"
        href={LINKEDIN_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        Ver LinkedIn
      </a>
      <p className="cta-reassure">Respondo en el día · CDMX · sin formulario</p>
    </div>
  );
}

export default function Portfolio() {
  const [heroReady, setHeroReady] = useState(false);
  const sectionsRef = useRef([]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setHeroReady(true);
      return undefined;
    }
    const id = requestAnimationFrame(() => setHeroReady(true));
    return () => cancelAnimationFrame(id);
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
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
    );

    sectionsRef.current.forEach((el) => el && observer.observe(el));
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

      <header className={`hero ${heroReady ? "is-ready" : ""}`}>
        <div className="hero-copy">
          <div className="brand-row">
            <CrowMark className="brand-mark" />
            <p className="brand-name">Cesar Corona</p>
          </div>
          <h1 className="hero-title">
            Mobile y gamedev listos para tu siguiente release
          </h1>
          <p className="hero-support">
            Cesar Corona · CDMX. Apps Unity / web / Android / iOS — y Lexx
            (lexx.games) en producción. Escríbeme por WhatsApp y te respondo
            con disponibilidad y siguiente paso.
          </p>
          <CtaGroup />
          <p className="proof-line">
            Producto en vivo: Lexx · juegos en itch.io · contenido en X
            @ceccorona · Unity / web / Android / iOS
          </p>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="hero-visual-panel">
            <CrowMark className="hero-crow" />
            <span className="hero-visual-label">Lexx · CDMX</span>
          </div>
        </div>
      </header>

      <main id="contenido">
        <section
          className="section reveal"
          ref={setSectionRef(0)}
          aria-labelledby="proof-title"
        >
          <p className="section-kicker">Prueba</p>
          <h2 id="proof-title" className="section-title">
            Lexx: minijuegos de marca para la espera
          </h2>
          <p className="section-lead">
            Un QR en el mostrador. El cliente juega con tu logo. La espera deja
            de ser tiempo muerto.
          </p>

          <div className="proof-block">
            <a
              className="proof-media"
              href={LEXX_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src={LEXX_STILL}
                alt="Captura de Lexx: minijuego de marca en el teléfono"
                width={1200}
                height={630}
                loading="lazy"
              />
            </a>
            <div className="proof-copy">
              <p>
                Lexx es mi producto actual: motor de minijuegos para negocios
                locales. Personalizas plantilla, logo y color; publicas un QR;
                el cliente juega sin instalar nada.
              </p>
              <a
                className="text-link"
                href={LEXX_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Abrir lexx.games
              </a>
              <div className="door-row">
                <a
                  className="door-link"
                  href={ITCH_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  itch.io — juegos
                </a>
                <a
                  className="door-link"
                  href={X_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  X — contenido
                </a>
              </div>
            </div>
          </div>

          <div className="mid-cta">
            <p className="mid-cta-copy">¿Te late el nivel?</p>
            <CtaGroup />
          </div>
        </section>

        <section
          className="section reveal"
          ref={setSectionRef(1)}
          aria-labelledby="profile-title"
        >
          <p className="section-kicker">Perfil</p>
          <h2 id="profile-title" className="section-title">
            TI actualizado, no un CV congelado
          </h2>
          <ul className="profile-list">
            <li>
              Mobile de punta a punta: Android, iOS y builds web con Unity.
            </li>
            <li>
              Producto propio en producción (Lexx), no solo demos de portafolio.
            </li>
            <li>
              Experiencia shipping para empresas y startups — ahora enfocado en
              lo que está vivo hoy.
            </li>
            <li>Basado en CDMX · trabajo remoto o híbrido.</li>
          </ul>
        </section>

        <section
          className="section section-contact reveal"
          ref={setSectionRef(2)}
          aria-labelledby="contact-title"
        >
          <p className="section-kicker">Siguiente paso</p>
          <h2 id="contact-title" className="section-title">
            Hablemos del proyecto
          </h2>
          <p className="section-lead">
            Un mensaje directo. Te digo si encajo y cuál sería el siguiente
            paso.
          </p>
          <CtaGroup />
          <nav className="footer-doors" aria-label="Enlaces">
            <a href={LEXX_URL} target="_blank" rel="noopener noreferrer">
              Lexx
            </a>
            <a href={ITCH_URL} target="_blank" rel="noopener noreferrer">
              itch.io
            </a>
            <a href={X_URL} target="_blank" rel="noopener noreferrer">
              X
            </a>
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </nav>
        </section>
      </main>

      <a
        className="sticky-wa"
        href={WA_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escríbeme por WhatsApp"
      >
        <WhatsAppIcon />
        <span>WhatsApp</span>
      </a>
    </div>
  );
}
