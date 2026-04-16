import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onValue, ref } from "firebase/database";
import AdminLayout from "../../layouts/AdminLayout";
import { db } from "../../firebase";

function getLatestApplicationStatus(applicationsObj) {
  const apps = Object.values(applicationsObj || {});
  if (!apps.length) {
    return {
      status: "no_application",
      label: "No Application",
      color: "bg-slate-100 text-slate-600",
      latestApplication: null,
    };
  }

  const sorted = [...apps].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  const latest = sorted[0];
  const status = (latest.status || "").toLowerCase();

  if (status === "approved") {
    return {
      status: "approved",
      label: "Approved",
      color: "bg-[#dff1e3] text-[#2fa04f]",
      latestApplication: latest,
    };
  }

  if (status === "rejected") {
    return {
      status: "rejected",
      label: "Rejected",
      color: "bg-[#fde2e2] text-[#cf4453]",
      latestApplication: latest,
    };
  }

  return {
    status: "pending",
    label: "Pending",
    color: "bg-[#fff1d6] text-[#c78500]",
    latestApplication: latest,
  };
}

function AllStudentsPage() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [pendingCount, setPendingCount] = useState(0);
  const [passCount, setPassCount] = useState(0);

  useEffect(() => {
    const studentsRef = ref(db, "students");
    const applicationsRef = ref(db, "applications");

    let studentsData = {};
    let applicationsData = {};

    const buildList = () => {
      const list = Object.keys(studentsData || {}).map((uid) => {
        const rawStudent = studentsData[uid] || {};
        const profile = rawStudent.profile || rawStudent || {};
        const route = rawStudent.route || {};
        const studentApplications = applicationsData[uid] || {};

        const statusInfo = getLatestApplicationStatus(studentApplications);

        return {
          uid,
          fullName: profile.fullName || profile.name || "N/A",
          rollNumber: profile.rollNumber || rawStudent.rollNumber || "N/A",
          email: profile.institutionalEmail || profile.email || rawStudent.email || "N/A",
          department: profile.department || "N/A",
          academicYear: profile.academicYear || profile.year || "N/A",
          phone: profile.contactNumber || profile.phone || "N/A",
          address: profile.address || "N/A",
          routeFrom: route.from || rawStudent.routeFrom || "N/A",
          routeTo: route.to || rawStudent.routeTo || "N/A",
          verificationStatus:
            profile.verificationStatus ||
            (profile.verified ? "approved" : "pending"),
          latestStatus: statusInfo.status,
          latestStatusLabel: statusInfo.label,
          latestStatusColor: statusInfo.color,
          latestApplication: statusInfo.latestApplication,
        };
      });

      setStudents(
        list.sort((a, b) => a.fullName.localeCompare(b.fullName))
      );

      const allApps = [];
      Object.keys(applicationsData || {}).forEach((uid) => {
        Object.keys(applicationsData[uid] || {}).forEach((appId) => {
          allApps.push(applicationsData[uid][appId]);
        });
      });

      setPendingCount(allApps.filter((item) => (item.status || "").toLowerCase() === "pending").length);
      setPassCount(
        allApps.filter((item) => {
          const status = (item.status || "").toLowerCase();
          const printStatus = (item.printStatus || "").toLowerCase();
          return status === "approved" || printStatus === "ready";
        }).length
      );
    };

    const unsubStudents = onValue(studentsRef, (snapshot) => {
      studentsData = snapshot.val() || {};
      buildList();
    });

    const unsubApplications = onValue(applicationsRef, (snapshot) => {
      applicationsData = snapshot.val() || {};
      buildList();
    });

    return () => {
      unsubStudents();
      unsubApplications();
    };
  }, []);

  const filteredStudents = useMemo(() => {
    const q = searchText.trim().toLowerCase();

    if (!q) return students;

    return students.filter((student) => {
      return (
        String(student.fullName || "").toLowerCase().includes(q) ||
        String(student.rollNumber || "").toLowerCase().includes(q) ||
        String(student.email || "").toLowerCase().includes(q)
      );
    });
  }, [students, searchText]);

  return (
    <AdminLayout
      active="students"
      verificationCount={pendingCount}
      passCount={passCount}
      adminName="Priya Desai"
    >
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-[36px] font-bold text-[#3c4652]">All Students</h1>
          <p className="mt-2 text-slate-500">
            View all registered students, search by name or registration number, and open full records.
          </p>
        </div>

        <div className="w-full max-w-[420px]">
          <input
            type="text"
            placeholder="Search by name or registration number..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="h-[52px] w-full rounded-[14px] border border-slate-300 bg-white px-4 text-[16px] outline-none focus:border-[#17888c]"
          />
        </div>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-[18px] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.09)]">
          <p className="text-[15px] text-slate-500">Total Students</p>
          <h2 className="mt-2 text-[34px] font-bold text-[#7a8592]">
            {students.length}
          </h2>
        </div>

        <div className="rounded-[18px] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.09)]">
          <p className="text-[15px] text-slate-500">Pending Verification</p>
          <h2 className="mt-2 text-[34px] font-bold text-[#cf4453]">
            {pendingCount}
          </h2>
        </div>

        <div className="rounded-[18px] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.09)]">
          <p className="text-[15px] text-slate-500">Ready for Printing</p>
          <h2 className="mt-2 text-[34px] font-bold text-[#f2b718]">
            {passCount}
          </h2>
        </div>
      </div>

      <div className="overflow-hidden rounded-[18px] bg-white shadow-[0_2px_10px_rgba(15,23,42,0.09)]">
        <div className="hidden grid-cols-[1.5fr_1fr_1fr_1fr_1fr_120px] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-4 text-[14px] font-semibold text-slate-500 md:grid">
          <div>Name</div>
          <div>Roll Number</div>
          <div>Department</div>
          <div>Route</div>
          <div>Status</div>
          <div className="text-right">Action</div>
        </div>

        {filteredStudents.length === 0 ? (
          <div className="p-6 text-[18px] text-slate-500">
            No students found.
          </div>
        ) : (
          filteredStudents.map((student) => (
            <button
              key={student.uid}
              onClick={() => navigate(`/admin/student/${student.uid}`)}
              className="w-full border-b border-slate-100 px-5 py-4 text-left transition hover:bg-slate-50 last:border-b-0"
            >
              <div className="grid gap-3 md:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_120px] md:items-center">
                <div>
                  <p className="text-[18px] font-semibold text-[#161616]">
                    {student.fullName}
                  </p>
                  <p className="text-[14px] text-slate-500">{student.email}</p>
                </div>

                <div className="text-[16px] text-[#161616]">
                  {student.rollNumber}
                </div>

                <div className="text-[16px] text-[#161616]">
                  {student.department}
                </div>

                <div className="text-[16px] text-[#161616]">
                  {student.routeFrom} → {student.routeTo}
                </div>

                <div>
                  <span
                    className={`inline-flex rounded-full px-4 py-2 text-[14px] font-semibold ${student.latestStatusColor}`}
                  >
                    {student.latestStatusLabel}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-[15px] font-semibold text-[#17888c]">
                    Open →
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

export default AllStudentsPage;