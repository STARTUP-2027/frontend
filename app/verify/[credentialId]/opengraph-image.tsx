import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ credentialId: string }>;
}) {
  const { credentialId } = await params;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "#0B1020",
          color: "#E6EAF5",
          border: "8px solid #6366F1",
        }}
      >
        <div style={{ fontSize: 28, fontWeight: 700, color: "#22D3EE" }}>
          ASTRA ACADEMY · VERIFIED CREDENTIAL
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 54, fontWeight: 800 }}>Official Engineering Credential</div>
          <div style={{ fontSize: 28, color: "#9AA6C4" }}>Credential ID: {credentialId}</div>
        </div>
        <div style={{ fontSize: 22, color: "#34D399" }}>
          ✓ Open Badges 3.0 Compatible · Publicly Verifiable
        </div>
      </div>
    ),
    { ...size }
  );
}
