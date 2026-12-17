const features = [
    {
      title: "Private by design",
      text: "Photos are locked on your device before upload. Even we cannot open them.",
      icon: (
        <>
          <rect x="3" y="11" width="18" height="11" rx="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </>
      ),
    },
    {
      title: "Yours on any device",
      text: "Lose your phone, not your memories. Log in anywhere and they are there.",
      icon: <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />,
    },
    {
      title: "Gallery and timeline",
      text: "Browse everything in one clean gallery, or scroll back through the years.",
      icon: (
        <>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </>
      ),
    },
    {
      title: "Albums",
      text: "Group photos by trip, family or event, and find them in seconds.",
      icon: (
        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
      ),
    },
    {
      title: "Private Vault",
      text: "A second lock for the photos that matter most. Needs its own passphrase.",
      icon: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
    },
    {
      title: "Take it all with you",
      text: "Export your photos any time. Your memories are never trapped.",
      icon: (
        <>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </>
      ),
    },
  ];
  
  function Features() {
    return (
      <section id="features" className="container section">
        <h2 className="section-title">Everything your photos need</h2>
        <p className="section-sub">Simple, private and built to last.</p>
  
        <div className="feature-grid">
          {features.map((f) => (
            <div key={f.title} className="feature-card">
              <div className="feature-icon">
                <svg
                  viewBox="0 0 24 24"
                  width="24"
                  height="24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {f.icon}
                </svg>
              </div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }
  
  export default Features;