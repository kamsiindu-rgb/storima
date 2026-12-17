function PhotoCard({ className, bg }) {
    return (
      <div className={"photo-card " + className} style={{ background: bg }}>
        <svg viewBox="0 0 120 90" width="100%" height="100%">
          <circle cx="90" cy="24" r="10" fill="#ffc93c" />
          <path d="M0 90 L38 40 L62 70 L80 52 L120 90 Z" fill="#ffffff" opacity="0.85" />
        </svg>
      </div>
    );
  }
  
  function Hero() {
    return (
      <section className="container hero">
        <div>
          <p className="tag">Private photo storage</p>
          <h1>
            Your memories, <span>kept</span> safe for good.
          </h1>
          <p className="hero-text">
            STORIMA locks your photos on your own device before they are uploaded,
            so only you can open them. Log in from any phone or computer and
            they are all still there.
          </p>
          <div className="hero-buttons">
            <button className="btn btn-primary">Get started free</button>
            <button className="btn btn-outline">See how it works</button>
          </div>
        </div>
  
        <div className="hero-art">
          <PhotoCard className="card-1" bg="#7c4ddb" />
          <PhotoCard className="card-2" bg="#ff6b6b" />
          <PhotoCard className="card-3" bg="#5b2ea6" />
        </div>
      </section>
    );
  }
  
  export default Hero;