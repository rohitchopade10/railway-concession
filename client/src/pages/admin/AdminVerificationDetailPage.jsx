import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { onValue, ref, update, push, set } from "firebase/database";
import AdminLayout from "../../layouts/AdminLayout";
import { db } from "../../firebase";

function DetailRow({ label, value }) {
  return (
    <>
      <div className="text-[15px] text-slate-500">{label}</div>
      <div className="text-[17px] font-medium text-[#161616]">
        {value || "N/A"}
      </div>
    </>
  );
}

function AdminVerificationDetailPage() {
  const { uid, applicationId } = useParams();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [studentProfile, setStudentProfile] = useState(null);
  const [studentRoute, setStudentRoute] = useState(null);
  const [saving, setSaving] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [passCount, setPassCount] = useState(0);

  useEffect(() => {
    const applicationRef = ref(db, `applications/${uid}/${applicationId}`);
    const studentRef = ref(db, `students/${uid}`);
    const appRef = ref(db, "applications");

    const unsubApplication = onValue(applicationRef, (snapshot) => {
      setApplication(snapshot.val());
    });

    const unsubStudent = onValue(studentRef, (snapshot) => {
      const data = snapshot.val() || {};
      setStudentProfile(data.profile || data || null);
      setStudentRoute(data.route || null);
    });

    const unsubAllApps = onValue(appRef, (snapshot) => {
      const data = snapshot.val() || {};
      const list = [];

      Object.keys(data).forEach((studentUid) => {
        Object.keys(data[studentUid] || {}).forEach((appId) => {
          list.push(data[studentUid][appId]);
        });
      });

      setPendingCount(list.filter((item) => item.status === "pending").length);
      setPassCount(
        list.filter(
          (item) => item.status === "approved" || item.printStatus === "ready"
        ).length
      );
    });

    return () => {
      unsubApplication();
      unsubStudent();
      unsubAllApps();
    };
  }, [uid, applicationId]);

  const createStudentNotification = async (status) => {
    const notificationRef = push(ref(db, `studentNotifications/${uid}`));

    const title =
      status === "approved"
        ? "Application Approved"
        : "Application Rejected";

    const message =
      status === "approved"
        ? `Your railway concession application for ${application?.passLabel || "pass"} has been approved by admin.`
        : `Your railway concession application for ${application?.passLabel || "pass"} has been rejected by admin. Please check details or contact office.`;

    await set(notificationRef, {
      title,
      message,
      type: status,
      applicationId,
      isRead: false,
      createdAt: Date.now(),
    });
  };

  const handleDecision = async (status) => {
    try {
      setSaving(true);

      const appUpdate = {
        status,
        reviewedAt: Date.now(),
        reviewedBy: "Priya Desai",
      };

      if (status === "approved") {
        appUpdate.printStatus = "ready";
        appUpdate.printed = false;
      }

      await update(ref(db, `applications/${uid}/${applicationId}`), appUpdate);

      await update(ref(db, `students/${uid}/profile`), {
        verified: status === "approved",
        verificationStatus: status,
      });

      await createStudentNotification(status);

      if (status === "approved") {
        navigate(`/admin/pass-print/${uid}/${applicationId}`);
      } else {
        navigate("/admin/verifications");
      }
    } catch (error) {
      console.error("Verification update failed:", error);
      alert(`Failed to update verification: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (!application) {
    return (
      <AdminLayout
        active="verifications"
        verificationCount={pendingCount}
        passCount={passCount}
        adminName="Priya Desai"
      >
        <div className="p-8 text-[20px] text-slate-500">Loading application...</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout
      active="verifications"
      verificationCount={pendingCount}
      passCount={passCount}
      adminName="Priya Desai"
    >
      <div className="mb-6">
        <h1 className="text-[36px] font-bold text-[#3c4652]">
          Student Application Details
        </h1>
        <p className="mt-2 text-slate-500">
          Review the form carefully before approval or rejection.
        </p>
      </div>

      <div className="rounded-[18px] bg-white p-6 shadow-[0_2px_10px_rgba(15,23,42,0.09)]">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-[28px] font-bold text-[#17275f]">
              {application.studentName || studentProfile?.fullName || "N/A"}
            </h2>
            <p className="text-[16px] text-slate-500">
              Application ID: {applicationId}
            </p>
          </div>

          <span className="rounded-full bg-[#fff1d6] px-4 py-2 text-[15px] font-semibold text-[#c78500]">
            {(application.status || "pending").toUpperCase()}
          </span>
        </div>

        <div className="grid gap-y-4 md:grid-cols-[220px_1fr]">
          <DetailRow label="Full Name" value={studentProfile?.fullName || application.studentName} />
          <DetailRow label="Roll Number" value={studentProfile?.rollNumber || application.rollNumber} />
          <DetailRow label="Department" value={studentProfile?.department || application.department} />
          <DetailRow label="Academic Year" value={studentProfile?.academicYear || studentProfile?.year} />
          <DetailRow label="Contact Number" value={studentProfile?.contactNumber || studentProfile?.phone} />
          <DetailRow label="Institutional Email" value={studentProfile?.institutionalEmail || studentProfile?.email || application.email} />
          <DetailRow label="Address" value={studentProfile?.address} />
          <DetailRow
            label="Route"
            value={`${studentRoute?.from || application.routeFrom || ""} → ${studentRoute?.to || application.routeTo || ""}`}
          />
          <DetailRow label="Pass Type" value={application.passLabel} />
          <DetailRow label="Class Type" value={application.classType} />
          <DetailRow label="Duration" value={`${application.durationDays} days`} />
          <DetailRow label="Cost" value={`₹ ${application.cost}`} />
          <DetailRow label="Start Date" value={application.startDate} />
          <DetailRow label="End Date" value={application.endDate} />
          <DetailRow
            label="Submitted At"
            value={new Date(application.createdAt || Date.now()).toLocaleString()}
          />
        </div>

        <div className="mt-8 flex flex-wrap gap-4">
          <button
            onClick={() => handleDecision("approved")}
            disabled={saving}
            className="rounded-[12px] bg-[#2fa04f] px-8 py-3 text-[18px] font-semibold text-white transition hover:bg-[#23813e] disabled:opacity-60"
          >
            {saving ? "Updating..." : "Approve & Generate Pass"}
          </button>

          <button
            onClick={() => handleDecision("rejected")}
            disabled={saving}
            className="rounded-[12px] bg-[#cf4453] px-8 py-3 text-[18px] font-semibold text-white transition hover:bg-[#b53b48] disabled:opacity-60"
          >
            {saving ? "Updating..." : "Reject"}
          </button>

          <button
            onClick={() => navigate("/admin/verifications")}
            className="rounded-[12px] border border-slate-300 px-8 py-3 text-[18px] font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Back
          </button>
        </div>
      </div>
    </AdminLayout>
  );
}

export default AdminVerificationDetailPage;