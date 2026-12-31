interface Props {
  code: string;
  label: string;
  artwork: string;
}

export default function OgImageTemplate({ code, label, artwork }: Props) {
  const home = code === "VCTI";
  return (
    <div
      style={{
        width: 1200,
        height: 630,
        backgroundColor: "#f9faf6",
        color: "#152f32",
        fontFamily: "LXGW Neo XiHei",
        display: "flex",
        flexDirection: home ? "column" : "row",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: home ? "center" : "flex-start",
          width: home ? 1100 : 620,
        }}
      >
        <div style={{ fontSize: home ? 32 : 29, color: "#11766b", letterSpacing: 3 }}>
          {home ? "VCTI   ·   VIBE-CODER TYPE INDICATOR" : "VCTI   ·   编程人格测试"}
        </div>
        {!home && <div style={{ fontSize: 105, letterSpacing: 6, marginTop: 45 }}>{code}</div>}
        <div style={{ fontSize: home ? 88 : 60, marginTop: 16, fontFamily: "LXGW WenKai" }}>
          {label}
        </div>
      </div>
      <img
        width={home ? 1105 : 455}
        height={home ? 340 : 455}
        src={artwork}
        alt=""
        style={{ marginTop: home ? 16 : 0 }}
      />
    </div>
  );
}
