
import { useState } from "react";
import heroImage from "../assets/hero.png";
import "./IntroSections.css";

function About() {
  const [bounceDirection, setBounceDirection] = useState("");

  const handleImageHit = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const cursorPosition = event.clientX - bounds.left;
    const center = bounds.width / 2;

    // Move the illustration away from the cursor.
    setBounceDirection(
      cursorPosition < center ? "bounce-right" : "bounce-left"
    );
  };

  const handleImageLeave = () => {
    setBounceDirection("");
  };

  return (
    <section className="about-section" id="about">

      {/* TOP NAVIGATION */}
      <header className="about-navigation">
        <a href="#home" className="about-brand">
          H / AM
        </a>

        <nav>
          <a href="#home">HOME</a>
          <a href="#game">GAME</a>
          <a href="#about" className="about-nav-active">ABOUT</a>
          <a href="#collection">WORK</a>
        </nav>

        <span className="about-nav-status">
          <i />
          AVAILABLE TO CREATE
        </span>
      </header>

      {/* MAIN ABOUT CONTENT */}
      <div className="about-layout">

        {/* LEFT: INTERACTIVE VISUAL */}
        <div className="about-visual">

          <div className="about-visual-heading">
            <span>01 / THE PERSON BEHIND THE PIXELS</span>
            <span>INTERACTIVE PORTRAIT</span>
          </div>

          <div className="about-image-stage">

            <div className="about-image-grid" />

            <div className="about-image-frame">
              <span className="about-frame-number">FIG. 01</span>

              <div
                className={`about-floating-character ${bounceDirection}`}
                onPointerEnter={handleImageHit}
                onPointerLeave={handleImageLeave}
              >
                <img
                  src={heroImage}
                  alt="Illustrated character representing the creator"
                  draggable="false"
                />
              </div>

              <div className="about-floating-sticker">
                <span>HELLO</span>
                <span className="sticker-heart">✳</span>
                <span>AND WELCOME</span>
              </div>

              <span className="about-image-corner">
                ↗
              </span>
            </div>

            <div className="about-image-caption">
              <span>FIG. 01 — THE CREATOR</span>
              <span>BUILT WITH CURIOSITY</span>
            </div>
          </div>

          <div className="about-interaction-hint">
            <span className="about-hint-dot" />
            MOVE YOUR CURSOR TO INTERACT WITH THE CHARACTER
          </div>
        </div>

        {/* RIGHT: INTRODUCTION */}
        <div className="about-copy">

          <div className="about-copy-topline">
            <span>HELLO, I'M A CREATIVE DEVELOPER.</span>
            <span>02 / ABOUT ME</span>
          </div>

          <div className="about-heading">
            <span className="about-heading-small">
              A LITTLE BIT OF EVERYTHING.
            </span>

            <h1>
              I'm
              <br />
              <span>curious.</span>
            </h1>
          </div>

          <div className="about-divider" />

          <div className="about-description">
            <p className="about-lead">
              I'm a software engineering student and creative who enjoys
              figuring out how things work, building them, breaking them,
              and finding ways to make them feel unique.
            </p>

            <p>
              I explore the space between technology and design —
              from developing digital experiences to experimenting
              with visuals, interfaces and new ideas.
            </p>
          </div>

          <div className="about-tags-heading">
            WHAT I BRING TO THE TABLE
          </div>

          <div className="about-tags">
            <span>SOFTWARE DEVELOPMENT</span>
            <span>UI / UX DESIGN</span>
            <span>VISUAL DESIGN</span>
            <span>CREATIVE EXPERIMENTS</span>
          </div>

          <a href="#collection" className="about-work-link">
            EXPLORE WHAT I CREATE
            <span>↗</span>
          </a>

          <div className="about-copy-footer">
            <span>CODE IS A TOOL. CREATIVITY IS THE DIRECTION.</span>
            <span>02 / 03</span>
          </div>
        </div>
      </div>

      {/* BOTTOM FOOTER */}
      <div className="about-bottom">
        <span>GET TO KNOW THE PERSON BEHIND THE PROJECTS.</span>
        <a href="#game">
          NEXT: THE DRAGON QUEST <span>↓</span>
        </a>
      </div>

    </section>
  );
}

export default About;
