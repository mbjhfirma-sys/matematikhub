"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export function ReadinessDashboard({
  overallScore,
  topicMastery,
}: {
  overallScore: number | null;
  topicMastery: { topicTitle: string; displayScore: number }[];
}) {
  if (overallScore === null) {
    return (
      <div className="rounded-lg border border-neutral-200 p-6 text-center dark:border-neutral-800">
        <p className="text-neutral-500">
          Din eksamensparathed vises her, når du har gennemført din første
          quiz.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-neutral-200 p-6 dark:border-neutral-800">
      <div className="flex items-baseline gap-3">
        <span className="text-4xl font-bold">{overallScore}%</span>
        <span className="text-neutral-500">eksamensparathed</span>
      </div>

      {topicMastery.length > 0 && (
        <div className="mt-6 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topicMastery} layout="vertical" margin={{ left: 24 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" domain={[0, 100]} />
              <YAxis type="category" dataKey="topicTitle" width={120} />
              <Tooltip formatter={(value) => `${Math.round(Number(value))}%`} />
              <Bar dataKey="displayScore" fill="#4f46e5" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
