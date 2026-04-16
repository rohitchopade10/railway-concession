import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { onValue, ref } from "firebase/database";
import AdminLayout from "../../layouts/AdminLayout";
import { db } from "../../firebase";

function DetailBox({ label, value }) {
  return (
    <div>
      <p className="text-[14px] text-slate-500">{label}</p>
      <p className="mt-1 text-[17px] font-medium text-[#161616]">
        {value || "N/A"}
      </p>
    </div>
  );
}

function StudentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [applications, setApplications] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [passCount, setPassCount] = useState(0);

  useEffect(() => {
    const studentRef = ref(db, `students/${id}`);
    const studentAppsRef = ref(db, `applications/${id}`);
    const allAppsRef = ref(db, "applications");

    const unsubStudent = onValue(studentRef, (snapshot) => {
      setStudent(snapshot.val() || null);
    });

    const unsubStudentApps = onValue(studentAppsRef, (snapshot) => {
      const data = snapshot.val() || {};
      const list = Object.keys(data).map((applicationId) => ({
        applicationId,
        ...data[applicationId],
      }));

      setApplications(
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
      );
    });

    const unsubAllApps = onValue(allAppsRef, (snapshot) => {
      const data = snapshot.val() || {};
      const all = [];

      Object.keys(data).forEach((uid) => {
        Object.keys(data[uid] || {}).forEach((applicationId) => {
          all.push(data[uid][applicationId]);
        });
      });

      setPendingCount(
        all.filter((item) => (item.status || "").toLowerCase() === "pending").length
      );

      setPassCount(
        all.filter((item) => {
          const status = (item.status || "").toLowerCase();
          const printStatus = (item.printStatus || "").toLowerCase();
          return status === "approved" || printStatus === "ready";
        }).length
      );
    });

    return () => {
      unsubStudent();
      unsubStudentApps();
      unsubAllApps();
    };
  }, [id]);

  const profile = student?.profile || student || {};
  const route = student?.route || {};

  const latestApplication = useMemo(() => {
    return applications.length ? applications[0] : null;
  }, [applications]);

  const latestStatus = useMemo(() => {
    const status = (latestApplication?.status || "").toLowerCase();

    if (!latestApplication) {
      return {
        label: "No Application",
        color: "bg-slate-100 text-slate-600",
      };
    }

    if (status === "approved") {
      return {
        label: "Approved",
        color: "bg-[#dff1e3] text-[#2fa04f]",
      };
    }

    if (status === "rejected") {
      return {
        label: "Rejected",
        color: "bg-[#fde2e2] text-[#cf4453]",
      };
    }

    return {
      label: "Pending",
      color: "bg-[#fff1d6] text-[#c78500]",
    };
  }, [latestApplication]);

  return (
    <AdminLayout
      active="students"
      verificationCount={pendingCount}
      passCount={passCount}
      adminName="Priya Desai"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[36px] font-bold text-[#3c4652]">
            Student Details
          </h1>
          <p className="mt-2 text-slate-500">
            View complete student profile, route, and application history.
          </p>
        </div>

        <button
          onClick={() => navigate("/admin/students")}
          className="rounded-[12px] border border-slate-300 px-5 py-3 text-[16px] font-semibold text-slate-700 hover:bg-slate-50"
        >
          Back to All Students
        </button>
      </div>

      <div className="rounded-[18px] bg-white p-6 shadow-[0_2px_10px_rgba(15,23,42,0.09)]">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-[30px] font-bold text-[#17275f]">
              {profile.fullName || "N/A"}
            </h2>
            <p className="mt-1 text-[16px] text-slate-500">
              Roll Number: {profile.rollNumber || "N/A"}
            </p>
          </div>

          <span
            className={`inline-flex rounded-full px-4 py-2 text-[15px] font-semibold ${latestStatus.color}`}
          >
            {latestStatus.label}
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          <DetailBox label="Email" value={profile.institutionalEmail || profile.email} />
          <DetailBox label="Department" value={profile.department} />
          <DetailBox label="Academic Year" value={profile.academicYear || profile.year} />
          <DetailBox label="Contact Number" value={profile.contactNumber || profile.phone} />
          <DetailBox label="Address" value={profile.address} />
          <DetailBox
            label="Verification Status"
            value={profile.verificationStatus || (profile.verified ? "approved" : "pending")}
          />
          <DetailBox label="Route From" value={route.from || student?.routeFrom} />
          <DetailBox label="Route To" value={route.to || student?.routeTo} />
          <DetailBox label="Student UID" value={id} />
        </div>
      </div>

      <div className="mt-6 rounded-[18px] bg-white p-6 shadow-[0_2px_10px_rgba(15,23,42,0.09)]">
        <h3 className="mb-5 text-[24px] font-bold text-[#111827]">
          Application History
        </h3>

        {applications.length === 0 ? (
          <p className="text-[18px] text-slate-500">No applications submitted yet.</p>
        ) : (
          <div className="space-y-4">
            {applications.map((app) => {
              const status = (app.status || "").toLowerCase();

              let badgeClass = "bg-[#fff1d6] text-[#c78500]";
              if (status === "approved") badgeClass = "bg-[#dff1e3] text-[#2fa04f]";
              if (status === "rejected") badgeClass = "bg-[#fde2e2] text-[#cf4453]";

              return (
                <div
                  key={app.applicationId}
                  className="rounded-[14px] border border-slate-200 p-4"
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[18px] font-semibold text-[#161616]">
                        {app.passLabel || "Pass Application"}
                      </p>
                      <p className="text-[14px] text-slate-500">
                        Application ID: {app.applicationId}
                      </p>
                    </div>

                    <span
                      className={`inline-flex rounded-full px-4 py-2 text-[14px] font-semibold ${badgeClass}`}
                    >
                      {(app.status || "pending").toUpperCase()}
                    </span>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <DetailBox label="Route" value={`${app.routeFrom || "N/A"} → ${app.routeTo || "N/A"}`} />
                    <DetailBox label="Class Type" value={app.classType} />
                    <DetailBox label="Duration" value={`${app.durationDays || 0} days`} />
                    <DetailBox label="Cost" value={`₹ ${app.cost || 0}`} />
                    <DetailBox label="Start Date" value={app.startDate} />
                    <DetailBox label="End Date" value={app.endDate} />
                    <DetailBox
                      label="Submitted At"
                      value={new Date(app.createdAt || Date.now()).toLocaleString()}
                    />
                    <div className="flex items-end">
                      <button
                        onClick={() =>
                          navigate(`/admin/verifications/${id}/${app.applicationId}`)
                        }
                        className="rounded-[10px] bg-[#17275f] px-4 py-3 text-[15px] font-semibold text-white hover:bg-[#101d48]"
                      >
                        Open Record
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default StudentDetailPage;