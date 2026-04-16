import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onValue, ref } from "firebase/database";
import AdminLayout from "../../layouts/AdminLayout";
import { db } from "../../firebase";

function PassGenerationPage() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [studentsCount, setStudentsCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const appsRef = ref(db, "applications");
    const studentsRef = ref(db, "students");

    const unsubApps = onValue(appsRef, (snapshot) => {
      const data = snapshot.val() || {};
      const all = [];
      let pending = 0;

      Object.keys(data).forEach((uid) => {
        Object.keys(data[uid] || {}).forEach((applicationId) => {
          const app = data[uid][applicationId];
          all.push({
            uid,
            applicationId,
            ...app,
          });

          if ((app.status || "").toLowerCase() === "pending") {
            pending += 1;
          }
        });
      });

      setPendingCount(pending);
      setApplications(
        all.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
      );
    });

    const unsubStudents = onValue(studentsRef, (snapshot) => {
      const data = snapshot.val() || {};
      setStudentsCount(Object.keys(data).length);
    });

    return () => {
      unsubApps();
      unsubStudents();
    };
  }, []);

  const readyForPrint = useMemo(() => {
    return applications.filter((item) => {
      const status = (item.status || "").toLowerCase();
      const printStatus = (item.printStatus || "").toLowerCase();
      return status === "approved" || printStatus === "ready";
    });
  }, [applications]);

  const filteredPasses = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return readyForPrint;

    return readyForPrint.filter((item) => {
      return (
        (item.studentName || "").toLowerCase().includes(query) ||
        (item.rollNumber || "").toLowerCase().includes(query)
      );
    });
  }, [readyForPrint, search]);

  return (
    <AdminLayout
      active="pass-generation"
      verificationCount={pendingCount}
      passCount={readyForPrint.length}
      adminName="Priya Desai"
    >
      <div className="mb-6">
        <h1 className="text-[36px] font-bold text-[#3c4652]">
          Pass Generation
        </h1>
        <p className="mt-2 text-slate-500">
          Approved applications are listed here. Open any record to print or save as PDF.
        </p>
      </div>

      <div className="mb-5">
        <input
          type="text"
          placeholder="Search by student name or registration number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-[50px] w-full max-w-[420px] rounded-[12px] border border-slate-300 px-4 outline-none focus:border-[#17275f]"
        />
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-[18px] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.09)]">
          <p className="text-[15px] text-slate-500">Ready for Printing</p>
          <h2 className="mt-2 text-[34px] font-bold text-[#e4a20f]">
            {readyForPrint.length}
          </h2>
        </div>

        <div className="rounded-[18px] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.09)]">
          <p className="text-[15px] text-slate-500">Pending Verification</p>
          <h2 className="mt-2 text-[34px] font-bold text-[#cf4453]">
            {pendingCount}
          </h2>
        </div>

        <div className="rounded-[18px] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.09)]">
          <p className="text-[15px] text-slate-500">Total Registered Students</p>
          <h2 className="mt-2 text-[34px] font-bold text-[#7a8592]">
            {studentsCount}
          </h2>
        </div>
      </div>

      <div className="space-y-4">
        {filteredPasses.length === 0 ? (
          <div className="rounded-[18px] bg-white p-6 shadow-[0_2px_10px_rgba(15,23,42,0.09)]">
            <p className="text-[18px] text-slate-500">
              No approved applications ready for printing.
            </p>
          </div>
        ) : (
          filteredPasses.map((item) => (
            <div
              key={item.applicationId}
              className="rounded-[18px] bg-white px-5 py-4 shadow-[0_2px_10px_rgba(15,23,42,0.09)]"
            >
              <div className="grid gap-4 md:grid-cols-7 md:items-center">
                <div>
                  <p className="text-[13px] text-slate-500">Student</p>
                  <p className="text-[17px] font-semibold text-[#161616]">
                    {item.studentName || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-[13px] text-slate-500">Roll No</p>
                  <p className="text-[17px] text-[#161616]">
                    {item.rollNumber || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-[13px] text-slate-500">Route</p>
                  <p className="text-[17px] text-[#161616]">
                    {item.routeFrom || "N/A"} → {item.routeTo || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-[13px] text-slate-500">Pass Type</p>
                  <p className="text-[17px] text-[#161616]">
                    {item.passLabel || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-[13px] text-slate-500">Valid</p>
                  <p className="text-[17px] text-[#161616]">
                    {item.startDate || "N/A"} - {item.endDate || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-[13px] text-slate-500">Status</p>
                  <span className="rounded-full bg-[#dff1e3] px-4 py-2 text-[14px] font-semibold text-[#2fa04f]">
                    Ready to Print
                  </span>
                </div>

                <div className="flex md:justify-end">
                  <button
                    onClick={() =>
                      navigate(`/admin/pass-print/${item.uid}/${item.applicationId}`)
                    }
                    className="rounded-[12px] bg-[#17275f] px-5 py-3 text-[16px] font-semibold text-white hover:bg-[#101d48]"
                  >
                    Open Pass
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </AdminLayout>
  );
}

export default PassGenerationPage;