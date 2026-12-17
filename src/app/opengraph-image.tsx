import { ImageResponse } from "next/og";

export const alt = "ROAS, Rental Owner Accounting Statements: free Airbnb earnings CSV converter";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "70px 80px",
          background: "#f6f7f4",
          color: "#1f2933",
        }}
      >
        <div style={{ fontSize: 120, fontWeight: 800, letterSpacing: 8, color: "#1b5e47" }}>ROAS</div>
        <div style={{ fontSize: 44, marginTop: 4, color: "#62707d" }}>Rental Owner Accounting Statements</div>
        <div style={{ fontSize: 40, marginTop: 50, lineHeight: 1.3, maxWidth: 1000 }}>
          Turn your Airbnb earnings CSV into one row per booking, monthly totals and owner statements.
        </div>
        <div style={{ fontSize: 30, marginTop: 30, color: "#1b5e47" }}>Free. Your file never leaves your browser.</div>
      </div>
    ),
    { ...size }
  );
}
