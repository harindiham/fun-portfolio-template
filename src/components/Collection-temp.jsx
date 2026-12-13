
import { useEffect, useRef, useState } from "react";
import "./Collection.css";

function Collection({ projects = [], unlocked = 0 }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!projects.length) return;

    let animationFrame;

    const handleScroll = () => {
      cancelAnimationFrame(animationFrame);

      animationFrame = requestAnimationFrame(() => {
        const section = sectionRef.current;
        const stage = stageRef.current;

        if (!section || !stage) return;

        const rect = section.getBoundingClientRect();
        const totalScroll = section.offsetHeight - stage.offsetHeight;

        if (totalScroll <= 0) return;

        const distance = Math.max(
          0,
          Math.min(totalScroll, -rect.top)
        );

        const progress = distance / totalScroll;

        const nextIndex = Math.min(
          projects.length - 1,
          Math.round(progress * (projects.length - 1))
        );

        setActiveIndex((current) =>
          current === nextIndex ? current : nextIndex
        );
      });
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    window.addEventListener("resize", handleScroll);

    handleScroll();

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [projects.length]);

  useEffect(() => {
    setActiveIndex(0);
  }, [projects.length]);

  if (unlocked < projects.length || projects.length === 0) {
    return null;
  }

  const activeProject = projects[activeIndex];

  // One full viewport for the pinned stage,
  // plus 50vh for every transition between projects.
  const sectionHeight = 10 + (projects.length - 1) * 25;

  return (
    <section
      className="collection-scroll-section"
      id="collection"
      ref={sectionRef}
      style={{
        height: `${sectionHeight}svh`,
      }}
    >
      <div
        className="collection-sticky-stage"
        ref={stageRef}
      >
        {/* HEADER */}
        <div className="collection-topline">
          <div className="collection-eyebrow">
            <span className="collection-star">✳</span>
            02 / SELECTED WORK
          </div>

          <div className="collection-counter">
            <span>
              {String(activeIndex + 1).padStart(2, "0")}
            </span>

            <span className="counter-divider">/</span>

            {String(projects.length).padStart(2, "0")}
          </div>
        </div>

        {/* PROJECT COLLAGE */}
        <div className="collection-collage">
          <div className="collage-images">
            {projects.map((project, index) => (
              <a
                key={project.id}
                href={project.url || undefined}
                target="_blank"
                rel="noopener noreferrer"
                className={`collage-image collage-image-${index + 1} ${
                  activeIndex === index ? "is-active" : ""
                }`}
                onClick={(event) => {
                  if (!project.url) event.preventDefault();
                }}
                aria-label={`Visit ${project.title}`}
              >
                <img
                  src={project.image}
                  alt={project.title}
                />

                <span className="collage-image-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="collage-image-corner">
                  ↗
                </span>
              </a>
            ))}
          </div>

          <div className="collage-side-text collage-left-text">
            THE
            <span>WORK.</span>
          </div>

          <div className="collage-side-text collage-right-text">
            COLLECTION<span>.</span>
          </div>

          <div className="collage-decoration decoration-one">
            ✳
          </div>

          <div className="collage-decoration decoration-two">
            ✦
          </div>
        </div>

        {/* PROJECT INFORMATION */}
        <div
          className="collection-project-info"
          key={activeProject.id}
        >
          <div className="collection-project-details">
            <div className="project-heading-row">
              <span className="active-project-category">
                {activeProject.category}
              </span>

              <span className="project-index-label">
                PROJECT {String(activeIndex + 1).padStart(2, "0")}
              </span>
            </div>

            <h2>
              {activeProject.title}
              <span>.</span>
            </h2>

            <p>{activeProject.description}</p>

            <span className="active-project-tech">
              {Array.isArray(activeProject.technologies)
                ? activeProject.technologies.join("  ·  ")
                : activeProject.technologies}
            </span>
          </div>

          <div className="collection-action">
            {activeProject.url ? (
              <a
                className="collection-visit-link"
                href={activeProject.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                VISIT PROJECT
                <span>↗</span>
              </a>
            ) : (
              <span className="collection-visit-link disabled">
                LINK COMING SOON
                <span>↗</span>
              </span>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <div className="collection-scroll-indicator">
          <div className="scroll-instruction">
            <span className="scroll-mouse">↓</span>
            SCROLL TO EXPLORE
          </div>

          <div className="scroll-progress-track">
            <div
              className="scroll-progress-fill"
              style={{
                width: `${
                  ((activeIndex + 1) / projects.length) * 100
                }%`,
              }}
            />
          </div>

          <span className="scroll-count">
            {String(activeIndex + 1).padStart(1, "0")}
            {" / "}
            {String(projects.length).padStart(1, "0")}
          </span>
        </div>
      </div>
    </section>
  );
}

export default Collection;
