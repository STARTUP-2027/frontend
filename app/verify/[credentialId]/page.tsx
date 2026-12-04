import type { Metadata } from "next";
import VerifyCredentialClient from "./VerifyCredentialClient";

export function generateStaticParams() {
  return [
    { credentialId: "ASTRA-CERT-8849-2026" },
    { credentialId: "ASTRA-CERT-4921-2026" },
    { credentialId: "ASTRA-CERT-1049-2026" },
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ credentialId: string }>;
}): Promise<Metadata> {
  const { credentialId } = await params;
  return {
    title: `Verified Credential ${credentialId} | Astra Academy`,
    description: `Verify Astra Academy credential ${credentialId}. Issued for verified technical mastery and skills.`,
    openGraph: {
      title: `Astra Academy Verified Credential (${credentialId})`,
      description: "Publicly verifiable engineering credential issued by Astra Academy.",
      type: "website",
    },
  };
}

export default async function VerifyCredentialRoute({
  params,
}: {
  params: Promise<{ credentialId: string }>;
}) {
  const { credentialId } = await params;
  return <VerifyCredentialClient credentialId={credentialId} />;
}
