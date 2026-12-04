"use client";

import { useParams } from "next/navigation";
import { LmsPlayerShell } from "../../../../src/app/learn/LmsPlayerShell";

export default function LessonPlayerPage() {
  const params = useParams();
  const courseId = String(params?.courseId || "");
  const lessonId = String(params?.lessonId || "");
  return <LmsPlayerShell courseId={courseId} initialLessonId={lessonId} />;
}
