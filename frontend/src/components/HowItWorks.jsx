const steps = [
    {
      title: "Create your account",
      text: "Sign up with your email. You also get a recovery key to keep safe.",
    },
    {
      title: "Upload your photos",
      text: "Your photos are locked on your device, then stored safely online.",
    },
    {
      title: "Open them anywhere",
      text: "Log in on any phone or computer and your memories are waiting.",
    },
  ];
  
  function HowItWorks() {
    return (
      <section id="how" className="how-wrap">
        <div className="container section">
          <h2 className="section-title">How it works</h2>
          <p className="section-sub">Three steps. That is all.</p>
  
          <div className="steps">
            {steps.map((s, i) => (
              <div key={s.title} className="step">
                <div className="step-number">{i + 1}</div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }
  
  export default HowItWorks;