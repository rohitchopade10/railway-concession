import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FiGrid, FiFileText, FiUser, FiBell, FiLogOut, FiSearch, FiSettings
} from "react-icons/fi";
import { IoTrainOutline } from "react-icons/io5";

const TopHeader = () => (
  <header className="h-16 border-b border-slate-100 bg-white flex items-center justify-between px-8 shrink-0 w-full">
    <div className="flex items-center bg-slate-50 px-3 py-1.5 rounded-xl w-80">
      <FiSearch className="text-slate-400 mr-2" />
      <input type="text" placeholder="Search..." className="bg-transparent border-none text-sm focus:ring-0 w-full" />
    </div>
    <div className="flex items-center gap-4 justify-end">
      <FiSettings className="text-slate-400 cursor-pointer hover:text-slate-600" />
      <div className="relative">
        <FiBell className="text-slate-400 cursor-pointer hover:text-slate-600" />
        <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
      </div>
      <div className="h-8 w-8 rounded-full bg-[#17275f] flex items-center justify-center text-white text-xs font-bold">RS</div>
    </div>
  </header>
);

function StudentLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isProfilePage = location.pathname === "/student/profile";

  const menu = [
    { key: "dashboard", label: "Dashboard", icon: <FiGrid />, path: "/student/dashboard" },
    { key: "applications", label: "My Applications", icon: <FiFileText />, path: "/student/apply-pass" },
    { key: "profile", label: "Profile", icon: <FiUser />, path: "/student/profile" },
    { key: "notifications", label: "Notifications", icon: <FiBell />, path: "/student/notifications" },
    { key: "logout", label: "Logout", icon: <FiLogOut />, path: "/login" },
  ];

  return (
    // The outer div must be flex and h-screen to act as a wrapper
    <div className="flex h-screen w-screen bg-[#f8faff] overflow-hidden">
      
      {/* 1. LEFT SIDEBAR: Rigid width, won't hide or shrink */}
      <aside className="w-[260px] min-w-[260px] bg-white border-r border-slate-100 flex flex-col shrink-0 z-10">
        <div className="p-7 flex items-center gap-3">
          <IoTrainOutline className="text-3xl text-[#17275f]" />
          <span className="text-xl font-bold text-[#17275f]">RailPass</span>
        </div>

        <nav className="flex-1 px-4 mt-4 overflow-y-auto">
          {menu.map((item) => {
            const active = location.pathname === item.path;
            return (
              <button
                key={item.key}
                onClick={() => navigate(item.path)}
                className={`flex items-center gap-4 w-full px-5 py-4 mb-2 rounded-2xl font-bold transition-all ${
                  active ? "bg-[#17275f] text-white shadow-md" : "text-slate-400 hover:bg-slate-50 hover:text-slate-600"
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="text-[15px]">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* 2. MAIN AREA: Takes remaining width */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Only hide this specific horizontal bar */}
        {!isProfilePage && <TopHeader />}

        {/* This area scrolls independently */}
        <main className="flex-1 overflow-y-auto bg-[#f8faff]">
          <div className="mx-auto w-full max-w-7xl p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export default StudentLayout;