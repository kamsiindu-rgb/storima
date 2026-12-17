import Logo from "./Logo";

function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Logo size={34} />
        <nav className="nav-links">
          <a href="#features" className="nav-text">Features</a>
          <a href="#pricing" className="nav-text">Pricing</a>
          <button className="btn btn-outline">Log in</button>
          <button className="btn btn-primary">Sign up</button>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;