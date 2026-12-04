import React from "react";
import type { Course } from "../../context/CourseContext";

interface CertificateModalProps {
  course: Course;
  userName?: string;
  onClaim: () => void;
  onClose: () => void;
}

export default function CertificateModal({
  course,
  userName,
  onClaim,
  onClose,
}: CertificateModalProps) {
  const credentialId = `ASTRA-${course.id.toUpperCase().slice(0, 8)}-2026`;
  const verifyUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/verify/${credentialId}`
      : `https://astra-academy.edu/verify/${credentialId}`;
  const linkedInUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(
    `${course.title} — Verified Mastery`
  )}&organizationName=${encodeURIComponent("Astra Academy")}&certUrl=${encodeURIComponent(
    verifyUrl
  )}&certId=${encodeURIComponent(credentialId)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="max-w-lg w-full p-6 sm:p-8 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xl text-center space-y-5">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 text-white border-2 border-emerald-400 flex flex-col items-center justify-center mx-auto shadow-lg">
          <span className="text-3xl">🏆</span>
          <span className="text-[9px] font-black tracking-widest uppercase">VERIFIED</span>
        </div>
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-black text-[var(--text)]">Course 100% Completed!</h2>
          <p className="text-xs text-[var(--muted)]">
            Congratulations, <strong>{userName || "Student"}</strong>! You have earned your verified
            completion badge for <strong>{course.title}</strong>.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[var(--surface-soft)] border border-[var(--border-soft)] text-left space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-[var(--muted)]">Graduate:</span>
            <span className="font-bold">{userName || "Astra Learner"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--muted)]">Credential ID:</span>
            <span className="font-mono text-blue-600 dark:text-blue-400 font-bold">{credentialId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--muted)]">Issued By:</span>
            <span className="font-bold">
              {course.instructor.name} ({course.instructor.company})
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 justify-center">
          <a
            href={linkedInUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-[#0A66C2] hover:bg-[#004182] text-white font-bold text-xs shadow-md"
          >
            in Add to LinkedIn Profile
          </a>
          <button
            onClick={onClaim}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black text-xs shadow-lg shadow-purple-600/30 cursor-pointer"
          >
            Claim &amp; Return to Dashboard
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs font-bold cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
