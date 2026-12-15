import { lazy, Suspense, useEffect, useRef, useState } from "react";

const HalftoneParticles = lazy(() => import("./HalftoneParticles"));

const WA_NUMBER = "525512252841";
const WA_TEXT = encodeURIComponent(
  "Hola César — vi tu página. Me interesa [release / retail / producto mobile]. ¿Tienes espacio esta semana para una llamada corta?",
);
const WA_URL = `https://wa.me/${WA_NUMBER}?text=${WA_TEXT}`;
const LEXX_URL = "https://lexx.games";
const ITCH_URL = "https://ccoronacesar.itch.io/";
const X_URL = "https://x.com/ceccorona";
const LINKEDIN_URL =
  "https://www.linkedin.com/in/cesar-cabrera-corona-b1269775/";
const HERO_SRC = `${process.env.PUBLIC_URL || ""}/hero-source.png`;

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

function CtaGroup({ showSecondary = true }) {
  return (
    <div className="cta-group">
      <a
        className="btn-whatsapp"
        href={WA_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        <WhatsAppIcon />
        Hablemos por WhatsApp
      </a>
      {showSecondary && (
        <a
          className="btn-secondary"
          href={LEXX_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          Ver Lexx en vivo
        </a>
      )}
      <p className="cta-reassure">
        Respondo el mismo día · CDMX · sin formulario
      </p>
    </div>
  );
}

export default function Portfolio() {
  const [heroReady, setHeroReady] = useState(false);
  const [mountFx, setMountFx] = useState(false);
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

  const setSectionRef = (index) => (el) => {
    sectionsRef.current[index] = el;
  };

  return (
    <div className="page">
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>

      <header className={`hero ${heroReady ? "is-ready" : ""}`}>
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
          <p className="brand-name">Cesar Corona</p>
          <h1 className="hero-title">
            El tiempo de espera ya es media. Yo lo convierto en juego de marca.
          </h1>
          <p className="hero-support">
            CDMX · experiencias mobile que se juegan en segundos — sin app que
            instalar — empaquetadas para negocios reales. Lexx ya corre en
            mostradores. Si tienes un release, un retail o un producto que
            necesita engagement en el piso, escríbeme.
          </p>
          <CtaGroup />
        </div>
      </header>

      <main id="contenido">
        <section
          className="section reveal"
          ref={setSectionRef(0)}
          aria-labelledby="why-title"
        >
          <p className="section-kicker">Por qué ahora</p>
          <h2 id="why-title" className="section-title">
            La atención en el local ya no se compra solo con pantallas.
          </h2>

          <div className="why-grid">
            <div>
              <h3 className="why-label">Arquitectura</h3>
              <ul className="why-list">
                <li>
                  QR → browser → partida de 30–90s. Cero fricción de store, cero
                  “baja la app”.
                </li>
                <li>
                  Loop corto + skin de marca: logo, color, plantilla. El juego{" "}
                  <em>es</em> el anuncio.
                </li>
                <li>
                  Stack mobile real (Unity / web / Android / iOS): lo que se
                  siente bien en la mano, no un banner disfrazado.
                </li>
              </ul>
            </div>
            <div>
              <h3 className="why-label">Negocio</h3>
              <ul className="why-list">
                <li>
                  En farmacia, clínica, tienda o cola, la espera ya es
                  inventario. Hoy se desperdicia.
                </li>
                <li>
                  El negocio local en MX no necesita otra campaña; necesita un
                  activo que el cliente abra solo.
                </li>
                <li>
                  Un founder-operator que ya shippea el producto (Lexx) reduce
                  el riesgo vs. un implementador de tickets.
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section
          className="section reveal"
          ref={setSectionRef(1)}
          aria-labelledby="proof-title"
        >
          <p className="section-kicker">Evidencia</p>
          <h2 id="proof-title" className="section-title">
            No un inventario de clientes. El sistema en producción.
          </h2>
          <p className="section-lead">
            No te muestro una lista de empleos. Te muestro el sistema que estoy
            llevando a producción — y el craft que lo sostiene.
          </p>

          <div className="proof-signals">
            <article className="signal">
              <p className="signal-kicker">Producto vivo</p>
              <h3 className="signal-title">Lexx</h3>
              <p>
                El cliente juega con tu marca mientras espera. QR en el
                mostrador, partida corta, sin instalar nada.
              </p>
              <a
                className="text-link"
                href={LEXX_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Abrir lexx.games
              </a>
            </article>
            <article className="signal">
              <p className="signal-kicker">Craft de juego</p>
              <h3 className="signal-title">itch.io</h3>
              <p>
                Pacing, feel y loops cortos — el músculo detrás del producto.
              </p>
              <a
                className="text-link"
                href={ITCH_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Ver juegos
              </a>
            </article>
            <article className="signal">
              <p className="signal-kicker">Señal pública</p>
              <h3 className="signal-title">X @ceccorona</h3>
              <p>Shipping y criterio en abierto, desde CDMX.</p>
              <a
                className="text-link"
                href={X_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Seguir en X
              </a>
            </article>
          </div>
        </section>

        <section
          className="section section-contact reveal"
          ref={setSectionRef(2)}
          aria-labelledby="contact-title"
        >
          <p className="section-kicker">Siguiente paso</p>
          <h2 id="contact-title" className="section-title">
            Si el problema es engagement en el piso — o un release mobile que
            tenga que sentirse juego — hablemos.
          </h2>
          <p className="section-lead">
            Un mensaje. Te digo si encajo y el siguiente paso.
          </p>
          <CtaGroup showSecondary={false} />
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
            <a href={LEXX_URL} target="_blank" rel="noopener noreferrer">
              Lexx
            </a>
          </nav>
        </section>
      </main>

      <a
        className="sticky-wa"
        href={WA_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Hablemos por WhatsApp"
      >
        <WhatsAppIcon />
        <span>WhatsApp</span>
      </a>
    </div>
  );
}
