import { ImageResponse } from "next/og";
import { getAllBanks } from "@/lib/content";
import { SITE_NAME } from "@/lib/site";

export const alt = `${SITE_NAME}: interview prep for full stack, GenAI, DevOps and forward deployed engineers`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const ROLES = ["Full stack", "GenAI & agentic", "DevOps", "Forward deployed"];

export default function Image() {
  const banks = getAllBanks();
  const questions = banks.reduce((n, b) => n + b.questions.length, 0);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#f2f5f9",
          color: "#1a2847",
          backgroundImage: "linear-gradient(#dde4ef 1px, transparent 1px)",
          backgroundSize: "100% 44px",
        }}
      >
        <div style={{ fontSize: 34, fontWeight: 700, color: "#3767c9" }}>{SITE_NAME}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, maxWidth: 980 }}>
            Practise the answer before the interviewer asks.
          </div>
          <div style={{ fontSize: 32, color: "#4a5876" }}>
            {`${questions} questions · 150 DSA problems · 14 projects · ${ROLES.length} roles`}
          </div>
        </div>
        <div style={{ display: "flex", gap: 14 }}>
          {ROLES.map((t) => (
            <div
              key={t}
              style={{ fontSize: 28, padding: "10px 22px", borderRadius: 8, border: "2px solid #1a2847", background: "#ffffff" }}
            >
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
