"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Coins } from "lucide-react";

export default function CreditBadge({ userId }: { userId: string }) {
  const [credits, setCredits] = useState<number | null>(null);

  useEffect(() => {
    if (!userId) return;
    api.get(`/credits/balance?user_id=${userId}`)
      .then((res) => setCredits(res.data.credits))
      .catch(() => setCredits(null));
  }, [userId]);

  if (credits === null) return null;

  return (
    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border ${credits < 10 ? "bg-red-50 border-red-200 text-red-600" : "bg-amber-50 border-amber-200 text-amber-700"}`}>
      <Coins className="w-3.5 h-3.5" />
      {credits} credits
    </div>
  );
}