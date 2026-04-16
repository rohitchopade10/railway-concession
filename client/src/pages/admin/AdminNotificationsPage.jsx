import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onValue, ref, update, remove } from "firebase/database";
import { FiTrash2, FiExternalLink } from "react-icons/fi";
import AdminLayout from "../../layouts/AdminLayout";
import { db } from "../../firebase";



function AdminNotificationsPage() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [applications, setApplications] = useState([]);
  const [deletingId, setDeletingId] = useState("");
  const [filter, setFilter] = useState("all");
  const [clearingAll, setClearingAll] = useState(false);

  useEffect(() => {
    const notificationRef = ref(db, "adminNotifications");
    const applicationsRef = ref(db, "applications");

    const unsubNotifications = onValue(notificationRef, (snapshot) => {
      const data = snapshot.val() || {};
      const list = Object.keys(data).map((id) => ({
        id,
        ...data[id],
      }));

      setNotifications(
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
      );
    });

    const unsubApplications = onValue(applicationsRef, (snapshot) => {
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

      setApplications(list);
    });

    return () => {
      unsubNotifications();
      unsubApplications();
    };
  }, []);

  const pendingCount = useMemo(() => {
    return applications.filter(
      (item) => (item.status || "").toLowerCase() === "pending"
    ).length;
  }, [applications]);

  const passCount = useMemo(() => {
    return applications.filter((item) => {
      const status = (item.status || "").toLowerCase();
      const printStatus = (item.printStatus || "").toLowerCase();
      return status === "approved" || printStatus === "ready";
    }).length;
  }, [applications]);

  const unreadCount = useMemo(() => {
    return notifications.filter((item) => !(item.isRead ?? item.read ?? false)).length;
  }, [notifications]);

  const readCount = useMemo(() => {
    return notifications.filter((item) => item.isRead ?? item.read ?? false).length;
  }, [notifications]);

  const filteredNotifications = useMemo(() => {
    if (filter === "unread") {
      return notifications.filter((item) => !(item.isRead ?? item.read ?? false));
    }

    if (filter === "read") {
      return notifications.filter((item) => item.isRead ?? item.read ?? false);
    }

    return notifications;
  }, [notifications, filter]);

  const markAllAsRead = async () => {
    try {
      const updates = {};

      notifications.forEach((item) => {
        const alreadyRead = item.isRead ?? item.read ?? false;
        if (!alreadyRead) {
          updates[`adminNotifications/${item.id}/isRead`] = true;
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

  const openNotification = async (item) => {
  try {
    const alreadyRead = item.isRead ?? item.read ?? false;

    // 1. instantly update local UI so count decreases and "New" tag hides immediately
    if (!alreadyRead) {
      setNotifications((prev) =>
        prev.map((notification) =>
          notification.id === item.id
            ? { ...notification, isRead: true }
            : notification
        )
      );

      // 2. then update Firebase
      await update(ref(db, `adminNotifications/${item.id}`), {
        isRead: true,
      });
    }

    // 3. then navigate
    if (item.studentUid && item.applicationId) {
      navigate(`/admin/verifications/${item.studentUid}/${item.applicationId}`);
    } else {
      alert("Linked application not found for this notification.");
    }
  } catch (error) {
    console.error("Failed to open notification:", error);
    alert("Failed to open notification.");
  }
};

  const deleteNotification = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this notification?"
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(id);
      await remove(ref(db, `adminNotifications/${id}`));
    } catch (error) {
      console.error("Failed to delete notification:", error);
      alert("Failed to delete notification.");
    } finally {
      setDeletingId("");
    }
  };

  const clearAllNotifications = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to clear all notifications?"
    );

    if (!confirmDelete) return;

    try {
      setClearingAll(true);
      await remove(ref(db, "adminNotifications"));
    } catch (error) {
      console.error("Failed to clear notifications:", error);
      alert("Failed to clear all notifications.");
    } finally {
      setClearingAll(false);
    }
  };

  const filterBtnClass = (key) =>
    `rounded-full px-4 py-2 text-[14px] font-semibold transition ${
      filter === key
        ? "bg-[#17275f] text-white"
        : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
    }`;

  return (
    <AdminLayout
      active="notifications"
      verificationCount={pendingCount}
      passCount={passCount}
      adminName="Priya Desai"
    >
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-[36px] font-bold text-[#3c4652]">
            Admin Notifications
          </h1>
          <p className="mt-2 text-slate-500">
            Review new student applications and verification requests.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-full bg-[#eef4ff] px-4 py-2 text-[15px] font-semibold text-[#17275f]">
            Unread: {unreadCount}
          </div>

          <button
            onClick={markAllAsRead}
            className="rounded-[12px] border border-slate-300 px-4 py-2 text-[15px] font-semibold text-slate-700 hover:bg-slate-50"
          >
            Mark All Read
          </button>

          <button
            onClick={clearAllNotifications}
            disabled={clearingAll || notifications.length === 0}
            className="rounded-[12px] border border-[#cf4453] px-4 py-2 text-[15px] font-semibold text-[#cf4453] hover:bg-[#fff1f2] disabled:opacity-60"
          >
            {clearingAll ? "Clearing..." : "Clear All"}
          </button>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <button onClick={() => setFilter("all")} className={filterBtnClass("all")}>
          All ({notifications.length})
        </button>

        <button onClick={() => setFilter("unread")} className={filterBtnClass("unread")}>
          Unread ({unreadCount})
        </button>

        <button onClick={() => setFilter("read")} className={filterBtnClass("read")}>
          Read ({readCount})
        </button>
      </div>

      <div className="rounded-[18px] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.09)]">
        <div className="space-y-4">
          {filteredNotifications.length === 0 ? (
            <p className="text-[18px] text-slate-500">
              No notifications found for this filter.
            </p>
          ) : (
            filteredNotifications.map((item) => {
              const isRead = item.isRead ?? item.read ?? false;

              return (
                <div
                  key={item.id}
                  className={`rounded-[14px] border px-5 py-4 transition ${
                    isRead
                      ? "border-slate-200 bg-white"
                      : "border-[#c8d7ff] bg-[#eef4ff]"
                  }`}
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <button
                      onClick={() => openNotification(item)}
                      className="flex-1 text-left"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-[20px] font-bold text-[#17275f]">
                            {item.title || "Notification"}
                          </h3>

                          <p className="mt-1 text-[17px] text-slate-700">
                            {item.message || "No message available."}
                          </p>

                          <p className="mt-2 text-[14px] text-slate-500">
                            {new Date(item.createdAt || Date.now()).toLocaleString()}
                          </p>
                        </div>

                        {!isRead && (
                          <span className="rounded-full bg-[#cf4453] px-3 py-1 text-[13px] font-semibold text-white">
                            New
                          </span>
                        )}
                      </div>
                    </button>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => openNotification(item)}
                        className="flex items-center gap-2 rounded-[10px] bg-[#17275f] px-4 py-2 text-[14px] font-semibold text-white hover:bg-[#101d48]"
                      >
                        <FiExternalLink />
                        Open
                      </button>

                      <button
                        onClick={() => deleteNotification(item.id)}
                        disabled={deletingId === item.id}
                        className="flex items-center gap-2 rounded-[10px] border border-[#cf4453] px-4 py-2 text-[14px] font-semibold text-[#cf4453] hover:bg-[#fff1f2] disabled:opacity-60"
                      >
                        <FiTrash2 />
                        {deletingId === item.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

export default AdminNotificationsPage;