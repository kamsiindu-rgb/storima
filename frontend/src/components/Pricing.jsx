const plans = [
    {
      name: "Free",
      space: "500 MB",
      note: "Try STORIMA with your most precious photos.",
      button: "Get started free",
      live: true,
    },
    {
      name: "Premium",
      space: "50 GB",
      note: "Room for years of family memories.",
      button: "Coming soon",
      live: false,
      popular: true,
    },
    {
      name: "Pro",
      space: "200 GB",
      note: "For photographers and big collections.",
      button: "Coming soon",
      live: false,
    },
  ];
  
  function Pricing() {
    return (
      <section id="pricing" className="container section">
        <h2 className="section-title">Simple plans</h2>
        <p className="section-sub">
          If a paid plan ever ends, your photos are never deleted.
        </p>
  
        <div className="plan-grid">
          {plans.map((p) => (
            <div
              key={p.name}
              className={"plan-card" + (p.popular ? " plan-popular" : "")}
            >
              {p.popular && <span className="plan-badge">Most popular</span>}
              <h3>{p.name}</h3>
              <p className="plan-space">{p.space}</p>
              <p className="plan-note">{p.note}</p>
              <button
                className={"btn " + (p.live ? "btn-primary" : "btn-outline")}
                disabled={!p.live}
              >
                {p.button}
              </button>
            </div>
          ))}
        </div>
      </section>
    );
  }
  
  export default Pricing;