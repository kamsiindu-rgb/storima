import Logo from "./Logo";

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <Logo size={30} />
          <p className="footer-tag">Your Memories, Kept.</p>
        </div>
        <nav className="footer-links">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <a href="#pricing">Pricing</a>
        </nav>
      </div>
      <p className="footer-copy">© 2026 STORIMA. All rights reserved.</p>
    </footer>
  );
}

export default Footer;