function Logo({ size = 36 }) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <svg width={size} height={size} viewBox="0 0 32 32">
          <rect width="32" height="32" rx="9" fill="#5b2ea6" />
          <circle cx="22" cy="11" r="3.5" fill="#ffc93c" />
          <path d="M5 25 L12 16 L17 22 L20 19 L27 25 Z" fill="#f1ebff" />
        </svg>
        <span
          style={{
            fontSize: size * 0.7,
            fontWeight: 800,
            letterSpacing: 1,
            color: "var(--purple)",
          }}
        >
          STORIMA
        </span>
      </div>
    );
  }
  
  export default Logo;