import { Link } from "react-router-dom";
import Logo from "./Logo";

function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" style={{ textDecoration: "none" }}>
          <Logo size={34} />
        </Link>
        <nav className="nav-links">
          <a href="#features" className="nav-text">Features</a>
          <a href="#pricing" className="nav-text">Pricing</a>
          <Link to="/login" className="btn btn-outline">Log in</Link>
          <Link to="/signup" className="btn btn-primary">Sign up</Link>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;