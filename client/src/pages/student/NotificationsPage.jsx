import { useEffect, useMemo, useState } from "react";
import { onValue, ref, update, remove } from "firebase/database";
import { FiBell, FiCheckCircle, FiXCircle, FiTrash2 } from "react-icons/fi";
import StudentLayout from "../../layouts/StudentLayout";
import { useAuth } from "../../context/AuthContext";
import { db } from "../../firebase";

function NotificationsPage() {
  const { currentUser } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("all");
  const [deletingId, setDeletingId] = useState("");
  const [clearingAll, setClearingAll] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;

    const notificationsRef = ref(db, `studentNotifications/${currentUser.uid}`);

    const unsubscribe = onValue(notificationsRef, (snapshot) => {
      const data = snapshot.val() || {};
      const list = Object.keys(data).map((id) => ({
        id,
        ...data[id],
      }));

      setNotifications(
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
      );
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const unreadCount = useMemo(() => {
    return notifications.filter((item) => !item.isRead).length;
  }, [notifications]);

  const readCount = useMemo(() => {
    return notifications.filter((item) => item.isRead).length;
  }, [notifications]);

  const filteredNotifications = useMemo(() => {
    if (filter === "unread") {
      return notifications.filter((item) => !item.isRead);
    }

    if (filter === "read") {
      return notifications.filter((item) => item.isRead);
    }

    return notifications;
  }, [notifications, filter]);

  const markOneAsRead = async (item) => {
    try {
      if (item.isRead) return;

      setNotifications((prev) =>
        prev.map((n) =>
          n.id === item.id ? { ...n, isRead: true } : n
        )
      );

      await update(ref(db, `studentNotifications/${currentUser.uid}/${item.id}`), {
        isRead: true,
      });
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
      alert("Failed to update notification.");
    }
  };

  const markAllAsRead = async () => {
    try {
      const updates = {};

      notifications.forEach((item) => {
        if (!item.isRead) {
          updates[`studentNotifications/${currentUser.uid}/${item.id}/isRead`] = true;
        }
      });

      if (Object.keys(updates).length > 0) {
        setNotifications((prev) =>
          prev.map((item) => ({ ...item, isRead: true }))
        );

        await update(ref(db), updates);
      }
    } catch (error) {
      console.error("Failed to mark all as read:", error);
      alert("Failed to mark all notifications as read.");
    }
  };

  const deleteNotification = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this notification?"
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(id);
      await remove(ref(db, `studentNotifications/${currentUser.uid}/${id}`));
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
      await remove(ref(db, `studentNotifications/${currentUser.uid}`));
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

  const getIcon = (type) => {
    if (type === "approved") {
      return (
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#dff1e3] text-[#2fa04f]">
          <FiCheckCircle size={20} />
        </span>
      );
    }

    if (type === "rejected") {
      return (
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fde2e2] text-[#cf4453]">
          <FiXCircle size={20} />
        </span>
      );
    }

    return (
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eef4ff] text-[#17275f]">
        <FiBell size={20} />
      </span>
    );
  };

  return (
    <StudentLayout>
      <div className="mx-auto max-w-[980px]">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-[36px] font-bold text-[#3c4652]">
              Notifications
            </h1>
            <p className="mt-2 text-slate-500">
              View updates about your railway concession applications.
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
          {loading ? (
            <p className="text-[18px] text-slate-500">Loading notifications...</p>
          ) : (
            <div className="space-y-4">
              {filteredNotifications.length === 0 ? (
                <p className="text-[18px] text-slate-500">
                  No notifications found for this filter.
                </p>
              ) : (
                filteredNotifications.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-[14px] border px-5 py-4 transition ${
                      item.isRead
                        ? "border-slate-200 bg-white"
                        : "border-[#c8d7ff] bg-[#eef4ff]"
                    }`}
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div
                        onClick={() => markOneAsRead(item)}
                        className="flex flex-1 cursor-pointer items-start gap-4 text-left"
                      >
                        {getIcon(item.type)}

                        <div className="flex-1">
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

                            {!item.isRead && (
                              <span className="rounded-full bg-[#cf4453] px-3 py-1 text-[13px] font-semibold text-white">
                                New
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => markOneAsRead(item)}
                          className="rounded-[10px] bg-[#17275f] px-4 py-2 text-[14px] font-semibold text-white hover:bg-[#101d48]"
                        >
                          Mark Read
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
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </StudentLayout>
  );
}

export default NotificationsPage;