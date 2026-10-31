




"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  FaRupeeSign, FaShoppingCart, FaUsers,
  FaFilePdf, FaDownload, FaArrowUp, FaChartBar,
  FaFileWord, FaExclamationTriangle,
} from "react-icons/fa";
import {
  FiBookOpen, FiGitBranch, FiLayers,
  FiBook, FiFileText, FiTrendingUp,
  FiGlobe, FiMapPin, FiBriefcase, FiClipboard,
} from "react-icons/fi";

// ── Mini bar chart component ──
function MiniBarChart({ data }) {
  if (!data || data.length === 0) return (
    <div className="flex items-end justify-center gap-1 h-16 opacity-30">
      {[4, 7, 3, 8, 5, 9, 6].map((h, i) => (
        <div key={i} className="w-6 bg-orange-400 rounded-t" style={{ height: `${h * 7}px` }} />
      ))}
    </div>
  );

  const max = Math.max(...data.map((d) => Number(d.revenue)), 1);
  return (
    <div className="flex items-end gap-1 h-16">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div
            className="w-full bg-orange-400 rounded-t transition-all"
            style={{ height: `${(Number(d.revenue) / max) * 56}px`, minHeight: "4px" }}
          />
          <span className="text-[9px] text-gray-500">
            {new Date(d.date).toLocaleDateString("en-IN", { day: "2-digit" })}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((data) => setStats(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const contentCards = [
    { title: "Degrees", icon: <FiBookOpen size={18} />, count: stats?.degrees, link: "/admin/degrees", color: "blue" },
    { title: "Branches", icon: <FiGitBranch size={18} />, count: stats?.branches, link: "/admin/branches", color: "purple" },
    { title: "Semesters", icon: <FiLayers size={18} />, count: stats?.semesters, link: "/admin/semesters", color: "teal" },
    { title: "Subjects", icon: <FiBook size={18} />, count: stats?.subjects, link: "/admin/subjects", color: "green" },
    { title: "Solutions", icon: <FiFileText size={18} />, count: stats?.solutions, link: "/admin/solutions", color: "orange" },
    { title: "Users", icon: <FaUsers size={18} />, count: stats?.users, link: "/admin/users", color: "pink" },
  ];



  const colorMap = {
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    purple: "bg-purple-50 text-purple-600 border-purple-100",
    teal: "bg-teal-50 text-teal-600 border-teal-100",
    green: "bg-green-50 text-green-600 border-green-100",
    orange: "bg-orange-50 text-orange-600 border-orange-100",
    pink: "bg-pink-50 text-pink-600 border-pink-100",
  };

  return (
    <div className="space-y-8 p-2">

    

      {/* Revenue Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Total Revenue",
            value: `₹${Number(stats?.totalRevenue || 0).toFixed(0)}`,
            icon: <FaRupeeSign size={16} />,
            sub: `${stats?.totalSales || 0} paid orders (PDF + Reports)`,
            color: "bg-orange-500",
          },
          {
            label: "Today's Revenue",
            value: `₹${Number(stats?.todayRevenue || 0).toFixed(0)}`,
            icon: <FaArrowUp size={16} />,
            sub: "Aaj ki kamai",
            color: "bg-green-500",
          },
          {
            label: "Total Downloads",
            value: stats?.totalDownloads || 0,
            icon: <FaDownload size={16} />,
            sub: `${stats?.trialDownloads || 0} trial downloads`,
            color: "bg-blue-500",
          },
          {
            label: "Total Users",
            value: stats?.users || 0,
            icon: <FaUsers size={16} />,
            sub: "Registered students",
            color: "bg-purple-500",
          },
        ].map((item, i) => (
          <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <div className={`w-9 h-9 ${item.color} rounded-xl flex items-center justify-center text-white mb-3`}>
              {item.icon}
            </div>
            <p className="text-2xl font-bold text-[#142647]">
              {loading ? "—" : item.value}
            </p>
            <p className="text-xs font-semibold text-gray-500 mt-0.5">{item.label}</p>
            <p className="text-[11px] text-gray-400 mt-1">{item.sub}</p>
          </div>
        ))}
      </div>

    

      

     

      {/* Content Management Cards */}
      <div>
        <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Content Management</p>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
          {contentCards.map((card) => (
            <Link key={card.title} href={card.link} className="group">
              <div className="bg-white rounded-2xl p-4 border border-gray-100 hover:border-orange-300 hover:shadow-md transition-all text-center">
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mx-auto mb-3 ${colorMap[card.color]}`}>
                  {card.icon}
                </div>
                <p className="text-xl font-bold text-[#142647]">
                  {loading ? "—" : (card.count ?? 0)}
                </p>
                <p className="text-xs text-gray-500 mt-0.5 font-medium">{card.title}</p>
                <p className="text-[10px] text-orange-500 mt-2 font-semibold group-hover:underline">
                  Manage →
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>

    
    </div>
  );
}