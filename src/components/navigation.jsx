
function Navigation() {
  return (
    <header className="site-navigation">
      <a href="#home" className="site-logo">
        H / AM
      </a>

      <nav aria-label="Main navigation">
        <a href="#home">HOME</a>
        <a href="#game">GAME</a>
        <a href="#about">ABOUT</a>
        <a href="#collection">WORK</a>
        <a href="#contact">CONTACT</a>
      </nav>

      <div className="site-status">
        <span className="site-status-dot" />
        AVAILABLE TO CREATE
      </div>
    </header>
  );
}

export default Navigation;
