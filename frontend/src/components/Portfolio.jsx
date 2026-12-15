import { lazy, Suspense, useEffect, useRef, useState } from "react";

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
          <p className="hero-stage-hint">
            Un mundo en construcción · mueve el cursor para explorar
          </p>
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
            Diseño y construyo productos digitales que resuelven problemas
            reales: experiencias móviles que la gente disfruta, juegos que
            invitan a entrar y sistemas que le devuelven tiempo a tu negocio.
          </p>
          <div className="cta-group">
            <a
              className="btn-primary"
              href={WA_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon />
              Hablemos de lo que te frena
            </a>
            <a className="btn-secondary" href="#posibilidades">
              Explora lo que podemos cambiar
            </a>
          </div>
          <a className="text-link hero-unlock" href="#posibilidades">
            Elige qué quieres desbloquear
          </a>
        </div>
      </header>

      <main id="contenido">
        <section
          className="section reveal"
          id="posibilidades"
          ref={setSectionRef(0)}
          aria-labelledby="problem-title"
        >
          <p className="section-kicker">
            Empecemos por el problema, no por la tecnología
          </p>
          <h2 id="problem-title" className="section-title">
            ¿Qué necesitas hacer posible?
          </h2>
          <p className="section-lead">
            No necesitas otra pantalla. Necesitas que algo importante empiece a
            funcionar mejor.
          </p>

          <div className="pillar-grid">
            <a className="pillar" href={WA_URL} target="_blank" rel="noopener noreferrer">
              <span className="pillar-num">01</span>
              <h3 className="pillar-title">Móvil</h3>
              <p className="pillar-hook">
                Apps que convierten una necesidad en una gran experiencia.
              </p>
              <p>
                Diseño y construyo aplicaciones para iOS y Android que hacen más
                fácil la vida de tus usuarios y más valioso el producto de tu
                negocio.
              </p>
              <p className="pillar-foot">
                De la idea y los flujos a una app lista para evolucionar.
              </p>
            </a>

            <a className="pillar" href={WA_URL} target="_blank" rel="noopener noreferrer">
              <span className="pillar-num">02</span>
              <h3 className="pillar-title">Videojuegos</h3>
              <p className="pillar-hook">
                Juegos con una idea clara y un mundo que invita a entrar.
              </p>
              <p>
                Diseño y desarrollo videojuegos y experiencias interactivas,
                cuidando tanto lo que siente el jugador como los sistemas que
                hacen funcionar cada partida.
              </p>
              <p className="pillar-foot">
                De la experiencia jugable a un mundo que se sostiene.
              </p>
            </a>

            <a className="pillar" href={WA_URL} target="_blank" rel="noopener noreferrer">
              <span className="pillar-num">03</span>
              <h3 className="pillar-title">Sistemas de negocio</h3>
              <p className="pillar-hook">
                Sistemas que quitan fricción al trabajo de cada día.
              </p>
              <p>
                Diseño y construyo herramientas, plataformas e integraciones
                para ordenar operaciones complejas y ayudar a los equipos a
                avanzar con confianza.
              </p>
              <p className="pillar-foot">
                Procesos más claros. Sistemas preparados para cambiar.
              </p>
            </a>
          </div>

          <a
            className="btn-secondary pillar-alt"
            href={WA_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Tengo un reto distinto
          </a>
        </section>

        <section
          className="section section-process reveal"
          ref={setSectionRef(1)}
          aria-labelledby="process-title"
        >
          <div className="process-grid">
            <div className="process-copy">
              <p className="section-kicker">El trabajo detrás de la idea</p>
              <h2 id="process-title" className="section-title process-title">
                No se trata de entregar código. Se trata de cambiar lo que hoy
                no funciona.
              </h2>
              <p className="section-lead">
                No me quedo en entregar código. Me involucro en entender el
                problema, elegir qué conviene construir y dejar una base que el
                equipo pueda operar y hacer crecer. Importa la solución que
                queda, no la tecnología de moda.
              </p>
            </div>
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
          </div>
        </section>

        <section
          className="section reveal"
          ref={setSectionRef(2)}
          aria-labelledby="terrain-title"
        >
          <p className="section-kicker">En el terreno</p>
          <p className="terrain-tag">Salud · Experiencia de producto más confiable</p>
          <h2 id="terrain-title" className="section-title">
            Las buenas ideas también se sienten.
          </h2>
          <article className="case">
            <h3 className="case-title">Farmacia San Pablo</h3>
            <p>
              Evolución de una app de salud de alta demanda: decisiones de
              arquitectura y experiencia enfocadas en que comprar y encontrar
              productos sea más claro y confiable.
            </p>
          </article>
        </section>

        <section
          className="section section-contact reveal"
          id="contacto"
          ref={setSectionRef(3)}
          aria-labelledby="contact-title"
        >
          <p className="section-kicker">
            El siguiente nivel empieza con una conversación
          </p>
          <h2 id="contact-title" className="section-title">
            ¿Qué te gustaría hacer posible?
          </h2>
          <p className="section-lead">
            Cuéntame qué le está quitando tiempo, energía o potencial a tu
            negocio. Empecemos por ahí.
          </p>
          <div className="cta-group is-static">
            <a
              className="btn-primary"
              href={WA_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon />
              Hablemos de lo que te frena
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
        className="sticky-wa"
        href={WA_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Hablemos de lo que te frena"
      >
        <WhatsAppIcon />
        <span>WhatsApp</span>
      </a>
    </div>
  );
}
