import React from "react";

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  bgColor?: string;
  textColor?: string;
}

export default function StatCard({
  title,
  value,
  icon,
  bgColor = "bg-blue-50",
  textColor = "text-blue-500",
}: StatCardProps) {
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm mb-2">{title}</p>
          <p className={`text-4xl font-bold ${textColor}`}>{value}</p>
        </div>
        <div className={`${bgColor} p-4 rounded-lg`}>{icon}</div>
      </div>
    </div>
  );
}
