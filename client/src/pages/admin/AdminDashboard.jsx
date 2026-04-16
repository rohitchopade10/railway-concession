import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiRefreshCw, FiClipboard, FiBell } from "react-icons/fi";
import { HiOutlineUserGroup } from "react-icons/hi";
import { onValue, ref } from "firebase/database";
import AdminLayout from "../../layouts/AdminLayout";
import { db } from "../../firebase";

function AdminDashboard() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [studentsCount, setStudentsCount] = useState(0);
  const [adminNotifications, setAdminNotifications] = useState([]);

  useEffect(() => {
    const appsRef = ref(db, "applications");
    const studentsRef = ref(db, "students");
    const notificationsRef = ref(db, "adminNotifications");

    const unsubApps = onValue(appsRef, (snapshot) => {
      const data = snapshot.val() || {};
      const all = [];

      Object.keys(data).forEach((uid) => {
        Object.keys(data[uid] || {}).forEach((applicationId) => {
          all.push({
            uid,
            applicationId,
            ...data[uid][applicationId],
          });
        });
      });

      setApplications(all.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    });

    const unsubStudents = onValue(studentsRef, (snapshot) => {
      const data = snapshot.val() || {};
      setStudentsCount(Object.keys(data).length);
    });

    const unsubNotifications = onValue(notificationsRef, (snapshot) => {
      const data = snapshot.val() || {};
      const list = Object.keys(data).map((key) => ({
        id: key,
        ...data[key],
      }));
      setAdminNotifications(list);
    });

    return () => {
      unsubApps();
      unsubStudents();
      unsubNotifications();
    };
  }, []);

  const pendingCount = useMemo(
    () => applications.filter((item) => item.status === "pending").length,
    [applications]
  );

  const passCount = useMemo(
    () =>
      applications.filter(
        (item) => item.status === "approved" || item.printStatus === "ready"
      ).length,
    [applications]
  );

  const unreadNotificationsCount = useMemo(
    () => adminNotifications.filter((item) => !item.read).length,
    [adminNotifications]
  );

  const collectedThisMonth = useMemo(
    () => applications.filter((item) => item.status === "collected").length,
    [applications]
  );

  const recentActivity = useMemo(() => {
    return applications.slice(0, 3).map((item) => ({
      id: item.applicationId,
      time: new Date(item.createdAt || Date.now()).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      text: `${item.studentName || "Student"} (${item.rollNumber || "N/A"}) submitted ${item.passLabel || "pass"} application`,
      color:
        item.status === "pending"
          ? "bg-[#2fa04f]"
          : item.status === "approved"
          ? "bg-[#e4a20f]"
          : "bg-[#2b83c6]",
      uid: item.uid,
      applicationId: item.applicationId,
    }));
  }, [applications]);

  return (
    <AdminLayout
      active="dashboard"
      verificationCount={pendingCount}
      passCount={passCount}
      adminName="Priya Desai"
    >
      <div className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <h2 className="text-[34px] font-bold tracking-tight text-[#3c4652] md:text-[42px] xl:text-[56px]">
          Admin Dashboard
        </h2>

        <div className="flex items-center gap-3 text-[16px] text-slate-500 md:text-[18px]">
          <span>
            Last refreshed:{" "}
            {new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
          <button className="flex items-center gap-2 font-semibold text-[#17888c] hover:text-[#116b6e]">
            Refresh <FiRefreshCw />
          </button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-4">
        <button
          onClick={() => navigate("/admin/verifications")}
          className="overflow-hidden rounded-[18px] bg-white text-left shadow-[0_2px_10px_rgba(15,23,42,0.09)]"
        >
          <div className="h-[6px] bg-[#cf4453]" />
          <div className="px-6 pb-6 pt-5 text-center">
            <div className="text-[56px] font-bold text-[#cf4453] md:text-[64px]">
              {pendingCount}
            </div>
            <h3 className="mt-3 text-[18px] font-semibold text-[#161616] md:text-[20px]">
              Pending Verifications
            </h3>
            <p className="mt-2 text-[16px] font-semibold text-[#b9414e]">
              Review Now →
            </p>
          </div>
        </button>

        <button
          onClick={() => navigate("/admin/pass-generation")}
          className="overflow-hidden rounded-[18px] bg-white text-left shadow-[0_2px_10px_rgba(15,23,42,0.09)]"
        >
          <div className="h-[6px] bg-[#f2b718]" />
          <div className="px-6 pb-6 pt-5 text-center">
            <div className="text-[56px] font-bold text-[#f2b718] md:text-[64px]">
              {passCount}
            </div>
            <h3 className="mt-3 text-[18px] font-semibold text-[#161616] md:text-[20px]">
              Passes Ready for Printing
            </h3>
            <p className="mt-2 text-[16px] font-semibold text-[#d69d11]">
              → Print Now
            </p>
          </div>
        </button>

        <button
          onClick={() => navigate("/admin/notifications")}
          className="overflow-hidden rounded-[18px] bg-white text-left shadow-[0_2px_10px_rgba(15,23,42,0.09)]"
        >
          <div className="h-[6px] bg-[#1d9cb0]" />
          <div className="px-6 pb-6 pt-5 text-center">
            <div className="text-[56px] font-bold text-[#1d9cb0] md:text-[64px]">
              {unreadNotificationsCount}
            </div>
            <h3 className="mt-3 text-[18px] font-semibold text-[#161616] md:text-[20px]">
              Unread Notifications
            </h3>
            <p className="mt-2 text-[16px] font-semibold text-[#1d9cb0]">
              Open Notifications →
            </p>
          </div>
        </button>

        <button
          onClick={() => navigate("/admin/students")}
          className="overflow-hidden rounded-[18px] bg-white text-left shadow-[0_2px_10px_rgba(15,23,42,0.09)]"
        >
          <div className="h-[6px] bg-[#8d98a4]" />
          <div className="px-6 pb-6 pt-5 text-center">
            <div className="text-[56px] font-bold text-[#7a8592] md:text-[64px]">
              {studentsCount}
            </div>
            <h3 className="mt-3 text-[18px] font-semibold text-[#161616] md:text-[20px]">
              Total Registered Students
            </h3>
            <p className="mt-2 text-[16px] font-semibold text-[#7a8592]">
              View Students →
            </p>
          </div>
        </button>
      </div>

      <div className="mt-6 rounded-[18px] bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.09)] md:p-5">
        <div className="grid gap-4 md:grid-cols-3">
          <button
            onClick={() => navigate("/admin/verifications")}
            className="flex items-center justify-center gap-3 rounded-[12px] bg-[#17888c] px-5 py-4 text-[18px] font-semibold text-white hover:bg-[#116b6e]"
          >
            <FiClipboard size={22} />
            View Verification Queue
          </button>

          <button
            onClick={() => alert("Open notifications page later")}
            className="flex items-center justify-center gap-3 rounded-[12px] bg-[#17275f] px-5 py-4 text-[18px] font-semibold text-white hover:bg-[#101d48]"
          >
            <FiBell size={22} />
            View Notifications
          </button>

          <button
            onClick={() => navigate("/admin/students")}
            className="flex items-center justify-center gap-3 rounded-[12px] border-2 border-[#17888c] bg-white px-5 py-4 text-[18px] font-semibold text-[#17888c] hover:bg-[#eef9f8]"
          >
            <HiOutlineUserGroup size={23} />
            View All Students
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[2fr_1fr]">
        <section className="rounded-[18px] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.09)] md:p-6">
          <h3 className="mb-5 text-[24px] font-bold text-[#111827]">
            Recent Activity
          </h3>

          <div className="space-y-3">
            {recentActivity.length === 0 ? (
              <p className="text-[18px] text-slate-500">No activity available.</p>
            ) : (
              recentActivity.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 rounded-[10px] bg-[#f1f5f8] px-4 py-4 md:flex-row md:items-center md:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3 text-[16px] text-[#161616] md:text-[17px]">
                    <span className="min-w-[92px] text-slate-500">
                      {item.time} —
                    </span>
                    <span className={`h-3 w-3 rounded-full ${item.color}`} />
                    <span className="truncate">{item.text}</span>
                  </div>

                  <button
                    onClick={() =>
                      navigate(`/admin/verifications/${item.uid}/${item.applicationId}`)
                    }
                    className="text-left text-[17px] font-medium text-[#17888c] hover:text-[#116b6e] md:text-right"
                  >
                    Open
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-[18px] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.09)] md:p-6">
          <h3 className="mb-5 text-[24px] font-bold text-[#111827]">
            Quick Status
          </h3>

          <div className="space-y-4 text-[18px]">
            <div className="flex items-center justify-between">
              <span>Pending Verifications</span>
              <span className="font-bold text-[#cf4453]">{pendingCount}</span>
            </div>

            <div className="flex items-center justify-between">
              <span>Ready for Printing</span>
              <span className="font-bold text-[#f2b718]">{passCount}</span>
            </div>

            <div className="flex items-center justify-between">
              <span>Unread Notifications</span>
              <span className="font-bold text-[#1d9cb0]">
                {unreadNotificationsCount}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span>Collected This Month</span>
              <span className="font-bold text-[#2fa04f]">
                {collectedThisMonth}
              </span>
            </div>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}

export default AdminDashboard;