import Logo from "./components/Logo";

function App() {
  const colours = [
    { name: "Purple", value: "var(--purple)" },
    { name: "Lavender", value: "var(--lavender-dark)" },
    { name: "Yellow", value: "var(--yellow)" },
    { name: "Coral", value: "var(--coral)" },
  ];

  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: 24 }}>
      <Logo size={48} />
      <p style={{ color: "var(--muted)" }}>Your Memories, Kept.</p>

      <div style={{ display: "flex", gap: 12, margin: "24px 0" }}>
        <button className="btn btn-primary">Get started</button>
        <button className="btn btn-accent">Learn more</button>
      </div>

      <div style={{ display: "flex", gap: 12 }}>
        {colours.map((c) => (
          <div key={c.name} style={{ textAlign: "center" }}>
            <div
              style={{
                width: 70,
                height: 70,
                borderRadius: 16,
                background: c.value,
              }}
            />
            <small>{c.name}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;