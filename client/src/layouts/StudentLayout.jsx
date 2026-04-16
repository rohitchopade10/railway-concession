import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FiGrid,
  FiFileText,
  FiUser,
  FiBell,
  FiLogOut,
  FiSearch,
  FiSettings,
} from "react-icons/fi";
import { IoTrainOutline } from "react-icons/io5";
import { onValue, ref } from "firebase/database";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";

function StudentLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();

  const isProfilePage = location.pathname === "/student/profile";

  const [unreadCount, setUnreadCount] = useState(0);

  /* 🔥 FETCH FROM FIREBASE */
  useEffect(() => {
    if (!currentUser) return;

    const notifRef = ref(db, `studentNotifications/${currentUser.uid}`);

    const unsubscribe = onValue(notifRef, (snapshot) => {
      const data = snapshot.val() || {};

      let count = 0;

      Object.values(data).forEach((item) => {
        if (!item.isRead) count++;
      });

      setUnreadCount(count);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const menu = [
    {
      key: "dashboard",
      label: "Dashboard",
      icon: <FiGrid />,
      path: "/student/dashboard",
    },
    {
      key: "applications",
      label: "My Applications",
      icon: <FiFileText />,
      path: "/student/apply-pass",
    },
    {
      key: "profile",
      label: "Profile",
      icon: <FiUser />,
      path: "/student/profile",
    },
    {
      key: "notifications",
      label: "Notifications",
      icon: <FiBell />,
      path: "/student/notifications",
    },
    {
      key: "logout",
      label: "Logout",
      icon: <FiLogOut />,
      path: "/login",
    },
  ];

  return (
    <div className="flex h-screen w-screen bg-[#f8faff] overflow-hidden">
      {/* ---------------- SIDEBAR ---------------- */}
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
                  active
                    ? "bg-[#17275f] text-white shadow-md"
                    : "text-slate-400 hover:bg-slate-50 hover:text-slate-600"
                }`}
              >
                <span className="text-xl">{item.icon}</span>

                {/* 🔥 Notification badge in sidebar */}
                {item.key === "notifications" ? (
                  <div className="flex w-full items-center justify-between">
                    <span className="text-[15px]">{item.label}</span>

                    {unreadCount > 0 && (
                      <span className="bg-[#cf4453] text-white text-[11px] px-2 py-[2px] rounded-full">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                ) : (
                  <span className="text-[15px]">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* ---------------- MAIN AREA ---------------- */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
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