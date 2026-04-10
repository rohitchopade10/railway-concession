import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onValue, ref, update } from "firebase/database";
import AdminLayout from "../../layouts/AdminLayout";
import { db } from "../../firebase";


function AdminNotificationsPage() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const notificationRef = ref(db, "adminNotifications");
    const applicationsRef = ref(db, "applications");

    const unsubNotifications = onValue(notificationRef, (snapshot) => {
      const data = snapshot.val() || {};
      const list = Object.keys(data).map((id) => ({
        id,
        ...data[id],
      }));
      setNotifications(list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    });

    const unsubApplications = onValue(applicationsRef, (snapshot) => {
      const data = snapshot.val() || {};
      const list = [];

      Object.keys(data).forEach((uid) => {
        Object.keys(data[uid] || {}).forEach((applicationId) => {
          list.push(data[uid][applicationId]);
        });
      });

      setPendingCount(list.filter((item) => item.status === "pending").length);
    });

    return () => {
      unsubNotifications();
      unsubApplications();
    };
  }, []);

  const openNotification = async (item) => {
    await update(ref(db, `adminNotifications/${item.id}`), {
      isRead: true,
    });

    navigate(`/admin/verifications/${item.studentUid}/${item.applicationId}`);
  };

  return (
    <AdminLayout
      active="notifications"
      verificationCount={pendingCount}
      passCount={0}
      adminName="Priya Desai"
    >
      <div className="mb-6">
        <h1 className="text-[36px] font-bold text-[#3c4652]">Admin Notifications</h1>
        <p className="text-slate-500 mt-2">Review new student applications and verification requests.</p>
      </div>

      <div className="rounded-[18px] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.09)]">
        <div className="space-y-4">
          {notifications.length === 0 ? (
            <p className="text-slate-500 text-[18px]">No notifications found.</p>
          ) : (
            notifications.map((item) => (
              <button
                key={item.id}
                onClick={() => openNotification(item)}
                className={`w-full rounded-[14px] border px-5 py-4 text-left transition hover:shadow-md ${
                  item.isRead
                    ? "border-slate-200 bg-white"
                    : "border-[#c8d7ff] bg-[#eef4ff]"
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-[20px] font-bold text-[#17275f]">{item.title}</h3>
                    <p className="mt-1 text-[17px] text-slate-700">{item.message}</p>
                    <p className="mt-2 text-[14px] text-slate-500">
                      {new Date(item.createdAt || Date.now()).toLocaleString()}
                    </p>
                  </div>

                  {!item.isRead && (
                    <span className="rounded-full bg-[#cf4453] px-3 py-1 text-[13px] font-semibold text-white">
                      New
                    </span>
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

export default AdminNotificationsPage;
