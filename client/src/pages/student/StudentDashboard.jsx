import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiBell,
  FiDownload,
  FiArrowRight,
  FiClock,
  FiCheckCircle,
  FiFileText,
} from "react-icons/fi";
import { IoTrainOutline } from "react-icons/io5";
import { ref, onValue, update } from "firebase/database";
import { db } from "../../firebase";
import { useAuth } from "../../context/AuthContext";
import StudentLayout from "../../layouts/StudentLayout";

function StudentDashboard() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [studentData, setStudentData] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;

    const studentRef = ref(db, `students/${currentUser.uid}`);
    const notificationsRef = ref(db, `studentNotifications/${currentUser.uid}`);

    const unsubStudent = onValue(studentRef, (snapshot) => {
      const data = snapshot.val();
      setStudentData(data || null);
      setLoading(false);
    });

    const unsubNotifications = onValue(notificationsRef, (snapshot) => {
      const data = snapshot.val() || {};
      const list = Object.keys(data).map((id) => ({
        id,
        ...data[id],
      }));

      setNotifications(
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
      );
    });

    return () => {
      unsubStudent();
      unsubNotifications();
    };
  }, [currentUser]);

  const handleLogout = () => {
    navigate("/login");
  };

  const fullName =
    studentData?.profile?.fullName || currentUser?.displayName || "Student";

  const shortName = fullName.split(" ")[0];

  const initials = fullName
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const rollNumber = studentData?.profile?.rollNumber || "Not Added";
  const department = studentData?.profile?.department || "Not Added";
  const verified = studentData?.profile?.verified || false;

  const routeFrom = studentData?.route?.from || "Not Set";
  const routeTo = studentData?.route?.to || "Not Set";

  const unreadCount = useMemo(() => {
    return notifications.filter((item) => !item.isRead).length;
  }, [notifications]);

  const recentNotifications = useMemo(() => {
    return notifications.slice(0, 2);
  }, [notifications]);

  const markAllNotificationsRead = async () => {
    if (!currentUser) return;

    try {
      const updates = {};

      notifications.forEach((item) => {
        if (!item.isRead) {
          updates[`studentNotifications/${currentUser.uid}/${item.id}/isRead`] = true;
        }
      });

      if (Object.keys(updates).length > 0) {
        await update(ref(db), updates);
      }
    } catch (error) {
      console.error("Failed to mark notifications as read:", error);
      alert("Failed to mark all notifications as read.");
    }
  };

  const getNotificationIcon = (type) => {
    if (type === "approved") {
      return "bg-[#2fa04f] text-white";
    }

    if (type === "rejected") {
      return "bg-[#cf4453] text-white";
    }

    return "bg-[#d8e6ff] text-[#3a73d9]";
  };

  if (loading) {
    return (
      <StudentLayout>
        <div className="mx-auto max-w-[980px] p-10 text-center text-lg font-semibold text-slate-600">
          Loading dashboard...
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div className="mx-auto max-w-[980px]">
        <div className="mb-6 hidden items-center justify-between border-b border-slate-200 pb-4 lg:flex">
          <div className="flex items-center gap-10">
            <button
              onClick={() => navigate("/student/dashboard")}
              className="border-b-[3px] border-[#17275f] pb-4 text-[18px] font-semibold text-[#17275f]"
            >
              Dashboard
            </button>

            <button
              onClick={() => navigate("/student/apply-pass")}
              className="pb-4 text-[18px] font-medium text-slate-600 hover:text-[#17275f]"
            >
              My Applications
            </button>

            <button
              onClick={() => navigate("/student/profile")}
              className="pb-4 text-[18px] font-medium text-slate-600 hover:text-[#17275f]"
            >
              Profile
            </button>

            <button
              onClick={() => navigate("/student/notifications")}
              className="flex items-center gap-2 pb-4 text-[18px] font-medium text-slate-600 hover:text-[#17275f]"
            >
              Notifications
              {unreadCount > 0 && (
                <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#cf4453] px-2 text-[12px] font-semibold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>

          <div className="flex items-center gap-5">
            <button
              onClick={() => navigate("/student/notifications")}
              className="relative text-slate-600 hover:text-[#17275f]"
            >
              <FiBell size={22} />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#cf4453] px-1 text-[11px] font-semibold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#dfe5fb] text-[18px] font-semibold text-[#17275f]">
              {initials}
            </div>

            <button
              onClick={handleLogout}
              className="text-[18px] text-slate-500 hover:text-[#17275f]"
            >
              ˅
            </button>
          </div>
        </div>

        <div className="rounded-[18px] border border-slate-200 bg-[radial-gradient(circle_at_top,_#f9fbfd_0%,_#eef2f5_100%)] p-6 shadow-[0_4px_16px_rgba(15,23,42,0.06)]">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-[34px] font-bold tracking-tight text-slate-700 md:text-[52px]">
                Welcome back, {shortName} 👋
              </h1>
              <p
                className={`mt-2 text-[20px] font-semibold ${
                  verified ? "text-[#2d8b3e]" : "text-[#d78311]"
                }`}
              >
                {verified
                  ? "Your profile is verified ✓"
                  : "Your profile verification is pending"}
              </p>
            </div>

            <div className="flex items-center gap-4 rounded-[16px] border border-slate-200 bg-white px-5 py-4 shadow-sm">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#dfe5fb] text-[24px] font-bold text-[#17275f]">
                {initials}
              </div>

              <div>
                <h3 className="text-[28px] font-semibold text-[#161616]">
                  {shortName}
                </h3>
                <p className="text-[16px] text-slate-700">Roll : {rollNumber}</p>
                <p className="text-[16px] text-slate-700">
                  Department: {department}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 rounded-[16px] border border-[#f0d493] bg-[#fdeec8] px-6 py-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <span className="text-[26px] text-[#d78311]">⚠</span>
            <p className="text-[20px] text-[#2b2b2b]">
              Your current pass expires in 5 days — Renew Now
            </p>
          </div>

          <button
            onClick={() => navigate("/student/apply-pass")}
            className="text-[20px] font-semibold text-[#17275f] hover:underline"
          >
            Renew Pass →
          </button>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div className="rounded-[18px] border border-slate-200 bg-white p-5 shadow-[0_4px_16px_rgba(15,23,42,0.06)]">
            <h2 className="text-[22px] font-bold text-[#161616]">
              Current Pass Status
            </h2>

            <div className="mt-4 flex items-center justify-between">
              <h3 className="text-[18px] font-semibold text-[#161616]">
                Current Pass
              </h3>
              <span className="rounded-full bg-[#bfe9c5] px-4 py-1 text-[16px] font-semibold text-[#1e7a31]">
                ACTIVE
              </span>
            </div>

            <div className="mt-5 space-y-3 text-[18px]">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#161616]">Route</span>
                <span className="font-medium text-[#161616]">
                  {routeFrom} → {routeTo}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-[#161616]">Class</span>
                <span className="font-medium text-[#161616]">II Class</span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-[#161616]">Valid</span>
                <span className="font-medium text-[#161616]">
                  01 Apr – 30 Apr 2026
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-[#161616]">Days Remaining</span>
                <span className="flex items-center gap-2 font-medium text-[#c98318]">
                  <FiClock />
                  5 days
                </span>
              </div>
            </div>

            <button
              onClick={() => navigate("/student/apply-pass")}
              className="mt-6 h-[56px] w-full rounded-[12px] bg-[#f59a23] text-[20px] font-semibold text-white transition hover:bg-[#e48b17]"
            >
              Renew Pass
            </button>
          </div>

          <div className="rounded-[18px] border border-slate-200 bg-white p-5 shadow-[0_4px_16px_rgba(15,23,42,0.06)]">
            <h2 className="text-[22px] font-bold text-[#161616]">
              Quick Actions
            </h2>

            <div className="mt-5 space-y-4">
              <button
                onClick={() => navigate("/student/apply-pass")}
                className="flex h-[56px] w-full items-center justify-center gap-3 rounded-[12px] bg-[#17275f] text-[20px] font-semibold text-white transition hover:bg-[#101d48]"
              >
                <IoTrainOutline size={22} />
                Apply for New Pass
              </button>

              <button
                onClick={() => navigate("/student/history")}
                className="flex h-[56px] w-full items-center justify-center gap-3 rounded-[12px] border-2 border-[#17275f] bg-white text-[20px] font-semibold text-[#17275f] transition hover:bg-[#f5f7ff]"
              >
                <FiClock size={21} />
                View Application History
              </button>

              <button
                disabled
                className="flex h-[56px] w-full items-center justify-center gap-3 rounded-[12px] bg-[#e5e7eb] text-[20px] font-semibold text-slate-500"
              >
                <FiDownload size={21} />
                Download Last Pass PDF
              </button>
            </div>
          </div>

          <div className="rounded-[18px] border border-slate-200 bg-white p-5 shadow-[0_4px_16px_rgba(15,23,42,0.06)]">
            <h2 className="text-[22px] font-bold text-[#161616]">
              Profile Verification Status
            </h2>

            <div className="mt-4">
              <h3 className="text-[18px] font-semibold text-[#161616]">
                Profile Status
              </h3>

              <div className="mt-6 flex items-center justify-between">
                <div className="flex flex-1 flex-col items-center">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2fa04f] text-white">
                    <FiCheckCircle size={20} />
                  </div>
                  <span className="mt-3 text-center text-[16px] text-[#161616]">
                    Registered
                  </span>
                </div>

                <div className="mb-8 h-[3px] flex-1 bg-[#2fa04f]" />

                <div className="flex flex-1 flex-col items-center">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2fa04f] text-white">
                    <FiCheckCircle size={20} />
                  </div>
                  <span className="mt-3 text-center text-[16px] leading-tight text-[#161616]">
                    Documents
                    <br />
                    Submitted
                  </span>
                </div>

                <div className="mb-8 h-[3px] flex-1 bg-[#2fa04f]" />

                <div className="flex flex-1 flex-col items-center">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-white ${
                      verified ? "bg-[#2fa04f]" : "bg-[#d78311]"
                    }`}
                  >
                    <FiCheckCircle size={20} />
                  </div>
                  <span className="mt-3 text-center text-[16px] font-semibold text-[#161616]">
                    {verified ? "Verified" : "Pending"}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-4">
                <div>
                  <span
                    className={`inline-flex rounded-full px-4 py-1 text-[18px] font-semibold ${
                      verified
                        ? "bg-[#bfe9c5] text-[#1e7a31]"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {verified ? "Profile Verified ✓" : "Verification Pending"}
                  </span>
                  <p className="mt-3 text-[18px] text-[#161616]">
                    {verified
                      ? "Verified by Admin"
                      : "Please complete profile and wait for admin approval"}
                  </p>
                </div>

                <button
                  onClick={() => navigate("/student/profile")}
                  className="text-[20px] font-semibold text-[#17275f] hover:underline"
                >
                  View Profile →
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-[18px] border border-slate-200 bg-white p-5 shadow-[0_4px_16px_rgba(15,23,42,0.06)]">
            <div className="flex items-center justify-between">
              <h2 className="text-[22px] font-bold text-[#161616]">
                Notifications
              </h2>

              {unreadCount > 0 && (
                <span className="rounded-full bg-[#cf4453] px-3 py-1 text-[13px] font-semibold text-white">
                  {unreadCount} New
                </span>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between">
              <h3 className="text-[18px] font-semibold text-[#161616]">
                Recent Notifications
              </h3>
              <button
                onClick={markAllNotificationsRead}
                className="text-[18px] font-medium text-[#17275f] hover:underline"
              >
                Mark all read
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {recentNotifications.length === 0 ? (
                <div className="rounded-[12px] bg-white px-4 py-4 text-left">
                  <p className="text-[18px] text-slate-500">
                    No notifications available.
                  </p>
                </div>
              ) : (
                recentNotifications.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => navigate("/student/notifications")}
                    className={`flex w-full items-center justify-between gap-3 rounded-[12px] px-4 py-4 text-left ${
                      item.isRead ? "bg-white" : "bg-[#eef4ff]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-1 flex h-9 w-9 items-center justify-center rounded-full ${getNotificationIcon(
                          item.type
                        )}`}
                      >
                        <FiFileText />
                      </span>
                      <div>
                        <p className="text-[18px] text-[#161616]">
                          {item.title || "Notification"}
                        </p>
                        <p
                          className={`text-[17px] ${
                            item.isRead
                              ? "font-normal text-slate-600"
                              : "font-semibold text-[#161616]"
                          }`}
                        >
                          {item.message || "No message available."}
                        </p>
                      </div>
                    </div>
                    <FiArrowRight className="text-slate-600" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </StudentLayout>
  );
}

export default StudentDashboard;