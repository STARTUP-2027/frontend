"use client";

import { Suspense } from "react";
import ContestArenaPage from "../../src/app/contests/ContestArenaPage";

export default function HackathonsPage() {
  return (
    <Suspense fallback={null}>
      <ContestArenaPage mode="hackathons" />
    </Suspense>
  );
}
