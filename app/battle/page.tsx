"use client";

import { Suspense } from "react";
import ContestArenaPage from "../../src/app/contests/ContestArenaPage";

export default function BattlePage() {
  return (
    <Suspense fallback={null}>
      <ContestArenaPage mode="battle" />
    </Suspense>
  );
}
