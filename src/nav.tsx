const C = { text: "#e6ebf5", sub: "#8a96b0", blue: "#3b82f6", card2: "#121b31", border: "#1f2a44" };
const sans = "'Geist Variable', ui-sans-serif, system-ui, sans-serif";

export function TopNav({ current }: { current: "piyasalar" | "portfoy" }) {
  const tab = (id: "piyasalar" | "portfoy", href: string, label: string) => {
    const on = current === id;
    return (
      <a
        href={href}
        style={{
          textDecoration: "none",
          fontFamily: sans,
          fontWeight: 700,
          fontSize: 14,
          padding: "8px 14px",
          borderRadius: 10,
          border: `1px solid ${on ? C.blue : C.border}`,
          background: on ? C.blue : C.card2,
          color: on ? "#06120a" : C.text,
        }}
      >
        {label}
      </a>
    );
  };
  return (
    <nav style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
      {tab("piyasalar", "#/", "Piyasalar")}
      {tab("portfoy", "#/portfoy", "Portföy")}
      <span style={{ color: C.sub, fontSize: 12, fontFamily: sans }}>Alanım</span>
    </nav>
  );
}
