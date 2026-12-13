
import { Lightfield } from "./Contact.jsx";
import "./Welcome.css";

const slides = [
  {
    number: "01 / INTRODUCTION",
    title: <>A LITTLE BIT OF<br /><em>everything.</em></>,
    copy: "Software engineering, visual design and the curiosity to bring ideas to life.",
    note: "SCROLL TO EXPLORE",
  },
  {
    number: "02 / THE APPROACH",
    title: <>Built with<br /><em>curiosity.</em></>,
    copy: "I enjoy understanding how things work, experimenting with possibilities and turning ideas into thoughtful digital experiences.",
    note: "CODE · DESIGN · EXPERIMENT",
  },
  {
    number: "03 / WHAT I DO",
    title: <>Digital by<br /><em>nature.</em></>,
    copy: "From frontend interfaces to full-stack applications, I bring technology and creativity together to solve problems and create useful experiences.",
    note: "THE GAME IS JUST AROUND THE CORNER",
  },
];

export default function Welcome() {
  return (
    <section className="welcome-editorial" id="home">
      <div className="welcome-editorial-left">
        <Lightfield variant="hero" />
      </div>

      <div className="welcome-editorial-right">
        <header className="editorial-nav">
          <a className="editorial-logo" href="#home">
            H / AM
          </a>

          <nav aria-label="Main navigation">
            <a href="#home">HOME</a>
            <a href="#game">GAME</a>
            <a href="#about">ABOUT</a>
          </nav>

          <span className="editorial-status">
            <i /> AVAILABLE TO CREATE
          </span>
        </header>

        {slides.map((slide, index) => (
          <article
            className={`editorial-slide editorial-slide-${index + 1}`}
            key={slide.number}
          >
            <div className="editorial-slide-top">
              <span>{slide.number}</span>
              <span>PORTFOLIO / 2026</span>
            </div>

            <div className="editorial-slide-content">
              <p className="editorial-overline">
                SOFTWARE ENGINEER &amp; CREATIVE
              </p>

              <h1>{slide.title}</h1>

              <p className="editorial-copy">
                {slide.copy}
              </p>

              {index === 0 && (
                <a className="editorial-cta" href="#game">
                  ENTER THE EXPERIENCE <span>↗</span>
                </a>
              )}
            </div>

            <div className="editorial-slide-bottom">
              <span>{slide.note}</span>
              <span>
                0{index + 1} / 0{slides.length}
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
