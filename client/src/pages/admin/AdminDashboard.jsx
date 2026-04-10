import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiRefreshCw,
  FiClipboard,
  FiPrinter,
  FiBell,
} from "react-icons/fi";
import { HiOutlineUserGroup } from "react-icons/hi";
import { onValue, ref } from "firebase/database";
import AdminLayout from "../../layouts/AdminLayout";
import { db } from "../../firebase";

function AdminDashboard() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [studentsCount, setStudentsCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  useEffect(() => {
    const appRef = ref(db, "applications");
    const studentRef = ref(db, "students");
    const notificationRef = ref(db, "adminNotifications");

    const unsubApps = onValue(appRef, (snapshot) => {
      const data = snapshot.val() || {};
      const list = [];

      Object.keys(data).forEach((uid) => {
        Object.keys(data[uid] || {}).forEach((applicationId) => {
          list.push({
            uid,
            applicationId,
            ...data[uid][applicationId],
          });
        });
      });

      setApplications(list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    });

    const unsubStudents = onValue(studentRef, (snapshot) => {
      const data = snapshot.val() || {};
      setStudentsCount(Object.keys(data).length);
    });

    const unsubNotifications = onValue(notificationRef, (snapshot) => {
      const data = snapshot.val() || {};
      const list = Object.keys(data).map((id) => ({
        id,
        ...data[id],
      }));
      setNotifications(list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    });

    return () => {
      unsubApps();
      unsubStudents();
      unsubNotifications();
    };
  }, []);

  const pendingVerifications = useMemo(
    () => applications.filter((item) => item.status === "pending").length,
    [applications]
  );

  const unreadNotificationCount = useMemo(
    () => notifications.filter((item) => !item.isRead).length,
    [notifications]
  );

  const readyForPrinting = useMemo(
    () => applications.filter((item) => item.status === "approved").length,
    [applications]
  );

  const collectedThisMonth = 0;

  const recentActivities = useMemo(() => {
    return applications.slice(0, 5).map((item) => ({
      time: new Date(item.createdAt || Date.now()).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      text: `${item.studentName || "Student"} (${item.rollNumber || "N/A"}) submitted ${item.passLabel || "Pass"} application`,
      dot: item.status === "pending" ? "bg-[#f2b718]" : "bg-[#2fb164]",
      admin: "Open",
      uid: item.uid,
      applicationId: item.applicationId,
    }));
  }, [applications]);

  const stats = [
    {
      id: 1,
      value: pendingVerifications,
      title: "Pending Verifications",
      action: "Review Now →",
      valueColor: "text-[#cf4453]",
      topBorder: "bg-[#cf4453]",
      actionColor: "text-[#b9414e]",
      onClick: () => navigate("/admin/verifications"),
    },
    {
      id: 2,
      value: readyForPrinting,
      title: "Passes Ready for Printing",
      action: "→ Print Now",
      valueColor: "text-[#f2b718]",
      topBorder: "bg-[#f2b718]",
      actionColor: "text-[#d69d11]",
      onClick: () => navigate("/admin/pass-generation"),
    },
    {
      id: 3,
      value: unreadNotificationCount,
      title: "Unread Notifications",
      action: "Open Notifications →",
      valueColor: "text-[#1d9cb0]",
      topBorder: "bg-[#1d9cb0]",
      actionColor: "text-[#1d9cb0]",
      onClick: () => navigate("/admin/notifications"),
    },
    {
      id: 4,
      value: studentsCount,
      title: "Total Registered Students",
      action: "View Students →",
      valueColor: "text-[#7a8592]",
      topBorder: "bg-[#8d98a4]",
      actionColor: "text-[#7a8592]",
      onClick: () => navigate("/admin/students"),
    },
  ];

  const handleRefresh = () => {
    setLastRefresh(new Date());
  };

  return (
    <AdminLayout
      active="dashboard"
      verificationCount={pendingVerifications}
      passCount={readyForPrinting}
      adminName="Priya Desai"
    >
      <div className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <h2 className="text-[34px] font-bold tracking-tight text-[#3c4652] md:text-[42px] xl:text-[56px]">
          Admin Dashboard
        </h2>

        <div className="flex items-center gap-3 text-[16px] text-slate-500 md:text-[18px]">
          <span>
            Last refreshed: {lastRefresh.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </span>
          <button
            onClick={handleRefresh}
            className="flex items-center gap-2 font-semibold text-[#17888c] transition hover:text-[#116b6e]"
          >
            Refresh <FiRefreshCw />
          </button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-4">
        {stats.map((item) => (
          <button
            key={item.id}
            onClick={item.onClick}
            className="group overflow-hidden rounded-[18px] bg-white text-left shadow-[0_2px_10px_rgba(15,23,42,0.09)] transition hover:-translate-y-1 hover:shadow-[0_10px_24px_rgba(15,23,42,0.12)]"
          >
            <div className={`h-[6px] w-full ${item.topBorder}`} />
            <div className="px-6 pb-6 pt-5">
              <div className={`text-center text-[56px] font-bold leading-none md:text-[64px] ${item.valueColor}`}>
                {item.value}
              </div>

              <h3 className="mt-3 text-center text-[18px] font-semibold leading-snug text-[#161616] md:text-[20px]">
                {item.title}
              </h3>

              <div className="min-h-[30px]">
                {item.action && (
                  <p className={`mt-2 text-center text-[16px] font-semibold ${item.actionColor}`}>
                    {item.action}
                  </p>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="mt-6 rounded-[18px] bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.09)] md:p-5">
        <div className="grid gap-4 md:grid-cols-3">
          <button
            onClick={() => navigate("/admin/verifications")}
            className="flex items-center justify-center gap-3 rounded-[12px] bg-[#17888c] px-5 py-4 text-[18px] font-semibold text-white transition hover:bg-[#116b6e]"
          >
            <FiClipboard size={22} />
            View Verification Queue
          </button>

          <button
            onClick={() => navigate("/admin/notifications")}
            className="flex items-center justify-center gap-3 rounded-[12px] bg-[#17275f] px-5 py-4 text-[18px] font-semibold text-white transition hover:bg-[#101d48]"
          >
            <FiBell size={22} />
            View Notifications
          </button>

          <button
            onClick={() => navigate("/admin/students")}
            className="flex items-center justify-center gap-3 rounded-[12px] border-2 border-[#17888c] bg-white px-5 py-4 text-[18px] font-semibold text-[#17888c] transition hover:bg-[#eef9f8]"
          >
            <HiOutlineUserGroup size={23} />
            View All Students
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[2fr_0.98fr]">
        <section className="rounded-[18px] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.09)] md:p-6">
          <h3 className="mb-5 text-[24px] font-bold text-[#111827]">
            Recent Activity
          </h3>

          <div className="space-y-3">
            {recentActivities.map((item, index) => (
              <div
                key={index}
                className="flex flex-col gap-3 rounded-[10px] px-4 py-4 bg-[#f1f5f8] md:flex-row md:items-center md:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3 text-[16px] text-[#161616] md:text-[17px]">
                  <span className="min-w-[92px] text-slate-500">
                    {item.time} —
                  </span>
                  <span className={`h-3 w-3 rounded-full ${item.dot}`} />
                  <span className="truncate">{item.text}</span>
                </div>

                <button
                  onClick={() => navigate(`/admin/verifications/${item.uid}/${item.applicationId}`)}
                  className="text-left text-[17px] font-medium text-[#17888c] transition hover:text-[#116b6e] md:text-right"
                >
                  {item.admin}
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[18px] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.09)] md:p-6">
          <h3 className="mb-4 text-[24px] font-bold text-[#111827]">
            Quick Status
          </h3>

          <div className="space-y-4 text-[18px]">
            <div className="flex items-center justify-between">
              <span>Pending Verifications</span>
              <span className="font-bold text-[#cf4453]">{pendingVerifications}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Ready for Printing</span>
              <span className="font-bold text-[#f2b718]">{readyForPrinting}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Unread Notifications</span>
              <span className="font-bold text-[#1d9cb0]">{unreadNotificationCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Collected This Month</span>
              <span className="font-bold text-[#2fb164]">{collectedThisMonth}</span>
            </div>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}

export default AdminDashboard;