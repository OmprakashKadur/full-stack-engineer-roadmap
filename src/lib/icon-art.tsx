/** The app icon: a warm paper notebook page with ruled lines and a tick. Shared by icon.tsx and apple-icon.tsx. */
export function IconArt({ size, rounded }: { size: number; rounded: boolean }) {
  const u = size / 16;
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: u * 1.4,
        padding: `0 ${u * 3.6}px`,
        background: "#2a241d",
        borderRadius: rounded ? u * 3.5 : 0,
      }}
    >
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: u * 1.2 }}>
          <div
            style={{
              width: u * 2,
              height: u * 2,
              borderRadius: u * 0.5,
              background: i < 2 ? "#e58a5c" : "transparent",
              border: i < 2 ? "none" : `${u * 0.4}px solid #e58a5c`,
            }}
          />
          <div style={{ flex: 1, height: u * 0.9, borderRadius: u, background: "#f1e9dd", opacity: i < 2 ? 1 : 0.55 }} />
        </div>
      ))}
    </div>
  );
}
