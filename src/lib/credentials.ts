import QRCode from "qrcode";

export function buildLinkedInAddUrl(params: {
  badgeName: string;
  issueDate?: string | Date;
  credentialId: string;
  verifyUrl: string;
}) {
  const dt = params.issueDate ? new Date(params.issueDate) : new Date();
  const year = String(dt.getFullYear());
  const month = String(dt.getMonth() + 1);
  const qs = new URLSearchParams({
    startTask: "CERTIFICATION_NAME",
    name: params.badgeName,
    organizationName: "Astra Academy",
    issueYear: year,
    issueMonth: month,
    certUrl: params.verifyUrl,
    certId: params.credentialId,
  });
  return `https://www.linkedin.com/profile/add?${qs.toString()}`;
}

export function buildLinkedInShareUrl(verifyUrl: string) {
  return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(verifyUrl)}`;
}

export async function downloadBadgePng(svgString: string, fileName: string) {
  const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 480;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#0B1020";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 40, 40, 400, 400);
      const pngUrl = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = pngUrl;
      a.download = `${fileName}.png`;
      a.click();
    }
    URL.revokeObjectURL(url);
  };
  img.src = url;
}

export async function downloadCertificatePdfWithQr(params: {
  recipientName: string;
  badgeName: string;
  issuer: string;
  issueDate: string;
  credentialId: string;
  verifyUrl: string;
}) {
  const qrDataUrl = await QRCode.toDataURL(params.verifyUrl, { width: 140, margin: 1 });
  const win = window.open("", "_blank", "width=920,height=680");
  if (!win) return;

  win.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>${params.badgeName} — ${params.credentialId}</title>
  <style>
    body { font-family: Inter, system-ui, sans-serif; margin: 0; padding: 32px; background: #F7F8FC; color: #0F172A; }
    .cert { max-width: 820px; margin: 0 auto; background: #FFFFFF; border: 2px solid #6366F1; border-radius: 16px; padding: 48px; }
    .top { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #E5E7F0; padding-bottom: 20px; }
    .brand { font-weight: 800; font-size: 20px; color: #6366F1; }
    .id { font-family: monospace; font-size: 12px; color: #64748B; }
    .body { padding: 36px 0; }
    .kicker { text-transform: uppercase; letter-spacing: 2px; font-size: 11px; color: #64748B; font-weight: 700; }
    h1 { font-size: 32px; margin: 10px 0 8px; }
    .recipient { font-size: 22px; font-weight: 700; color: #6366F1; margin: 16px 0; }
    .bottom { display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px solid #E5E7F0; padding-top: 20px; }
    .meta { font-size: 12px; color: #64748B; line-height: 1.7; }
    .qr { text-align: center; font-size: 10px; color: #64748B; }
    @media print { body { background: #FFF; padding: 0; } }
  </style>
</head>
<body>
  <div class="cert">
    <div class="top">
      <div class="brand">${params.issuer}</div>
      <div class="id">Credential ID: ${params.credentialId}</div>
    </div>
    <div class="body">
      <div class="kicker">Verified Credential</div>
      <h1>${params.badgeName}</h1>
      <p>This certifies that</p>
      <div class="recipient">${params.recipientName}</div>
      <p>has met all technical criteria and verification standards set by ${params.issuer}.</p>
    </div>
    <div class="bottom">
      <div class="meta">
        <div><strong>Issued:</strong> ${params.issueDate}</div>
        <div><strong>Verify URL:</strong> ${params.verifyUrl}</div>
      </div>
      <div class="qr">
        <img src="${qrDataUrl}" alt="Verification QR" width="110" height="110" />
        <div>Scan to verify</div>
      </div>
    </div>
  </div>
  <script>window.onload = () => { window.print(); };</script>
</body>
</html>`);
  win.document.close();
}
