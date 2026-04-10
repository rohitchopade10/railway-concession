import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onValue, ref } from "firebase/database";
import AdminLayout from "../../layouts/AdminLayout";
import { db } from "../../firebase";



function AdminVerificationsPage() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    const appRef = ref(db, "applications");

    const unsubscribe = onValue(appRef, (snapshot) => {
      const data = snapshot.val() || {};
      const list = [];

      Object.keys(data).forEach((uid) => {
        Object.keys(data[uid] || {}).forEach((applicationId) => {
          const app = data[uid][applicationId];
          if (app.status === "pending") {
            list.push({
              uid,
              applicationId,
              ...app,
            });
          }
        });
      });

      setApplications(list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    });

    return () => unsubscribe();
  }, []);

  return (
    <AdminLayout
      active="verifications"
      verificationCount={applications.length}
      passCount={0}
      adminName="Priya Desai"
    >
      <div className="mb-6">
        <h1 className="text-[36px] font-bold text-[#3c4652]">Pending Verification Queue</h1>
        <p className="mt-2 text-slate-500">Click any student application to view full form.</p>
      </div>

      <div className="space-y-4">
        {applications.length === 0 ? (
          <div className="rounded-[18px] bg-white p-6 shadow-[0_2px_10px_rgba(15,23,42,0.09)]">
            <p className="text-[18px] text-slate-500">No pending applications.</p>
          </div>
        ) : (
          applications.map((item) => (
            <button
              key={item.applicationId}
              onClick={() => navigate(`/admin/verifications/${item.uid}/${item.applicationId}`)}
              className="w-full rounded-[18px] bg-white px-5 py-4 text-left shadow-[0_2px_10px_rgba(15,23,42,0.09)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgba(15,23,42,0.12)]"
            >
              <div className="grid gap-4 md:grid-cols-6 md:items-center">
                <div>
                  <p className="text-[13px] text-slate-500">Student</p>
                  <p className="text-[17px] font-semibold text-[#161616]">{item.studentName}</p>
                </div>

                <div>
                  <p className="text-[13px] text-slate-500">Roll No</p>
                  <p className="text-[17px] text-[#161616]">{item.rollNumber}</p>
                </div>

                <div>
                  <p className="text-[13px] text-slate-500">Department</p>
                  <p className="text-[17px] text-[#161616]">{item.department}</p>
                </div>

                <div>
                  <p className="text-[13px] text-slate-500">Route</p>
                  <p className="text-[17px] text-[#161616]">
                    {item.routeFrom} → {item.routeTo}
                  </p>
                </div>

                <div>
                  <p className="text-[13px] text-slate-500">Pass Type</p>
                  <p className="text-[17px] text-[#161616]">{item.passLabel}</p>
                </div>

                <div className="flex md:justify-end">
                  <span className="rounded-full bg-[#fff1d6] px-4 py-2 text-[14px] font-semibold text-[#c78500]">
                    Pending Review
                  </span>
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </AdminLayout>
  );
}

export default AdminVerificationsPage;