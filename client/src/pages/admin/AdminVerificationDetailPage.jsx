import { useEffect, useMemo, useState } from "react";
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
  const [studentDocuments, setStudentDocuments] = useState({});
  const [saving, setSaving] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [passCount, setPassCount] = useState(0);

  const [docReview, setDocReview] = useState({
    collegeId: "",
    aadharCard: "",
    feeReceipt: "",
  });

  const [rejectionReason, setRejectionReason] = useState("");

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
      setStudentDocuments(data.documents || {});
    });

    const unsubAllApps = onValue(appRef, (snapshot) => {
      const data = snapshot.val() || {};
      const list = [];

      Object.keys(data).forEach((studentUid) => {
        Object.keys(data[studentUid] || {}).forEach((appId) => {
          list.push(data[studentUid][appId]);
        });
      });

      setPendingCount(
        list.filter((item) => (item.status || "").toLowerCase() === "pending").length
      );
      setPassCount(
        list.filter((item) => {
          const status = (item.status || "").toLowerCase();
          const printStatus = (item.printStatus || "").toLowerCase();
          return status === "approved" || printStatus === "ready";
        }).length
      );
    });

    return () => {
      unsubApplication();
      unsubStudent();
      unsubAllApps();
    };
  }, [uid, applicationId]);

  const availableDocs = useMemo(() => {
    return [
      { key: "collegeId", label: "College ID Card" },
      { key: "aadharCard", label: "Aadhar Card / Government ID" },
      { key: "feeReceipt", label: "Previous Fee Receipt" },
    ].filter((doc) => !!studentDocuments?.[doc.key]);
  }, [studentDocuments]);

  const openDocument = (file) => {
    if (!file?.dataUrl) {
      alert("Document not found.");
      return;
    }

    try {
      if (file.type === "application/pdf") {
        const parts = file.dataUrl.split(",");
        if (parts.length < 2) {
          alert("Invalid PDF data.");
          return;
        }

        const byteCharacters = atob(parts[1]);
        const byteNumbers = new Array(byteCharacters.length);

        for (let i = 0; i < byteCharacters.length; i += 1) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }

        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: "application/pdf" });
        const blobUrl = URL.createObjectURL(blob);

        window.open(blobUrl, "_blank");

        setTimeout(() => {
          URL.revokeObjectURL(blobUrl);
        }, 10000);
      } else {
        window.open(file.dataUrl, "_blank");
      }
    } catch (error) {
      console.error("Failed to open document:", error);
      alert("Failed to open document.");
    }
  };

  const createStudentNotification = async (status, reason = "") => {
    const notificationRef = push(ref(db, `studentNotifications/${uid}`));

    const title =
      status === "approved"
        ? "Application Approved"
        : "Application Rejected";

    const message =
      status === "approved"
        ? `Your railway concession application for ${application?.passLabel || "pass"} has been approved by admin.`
        : `Your railway concession application for ${application?.passLabel || "pass"} has been rejected. Reason: ${reason || "Document verification failed."}`;

    await set(notificationRef, {
      title,
      message,
      type: status,
      applicationId,
      isRead: false,
      createdAt: Date.now(),
    });
  };

  const updateDocumentStatuses = async (status, reason = "") => {
    const updates = {};

    Object.keys(studentDocuments || {}).forEach((docKey) => {
      if (studentDocuments[docKey]) {
        updates[`students/${uid}/documents/${docKey}/status`] =
          status === "approved"
            ? "approved"
            : docReview[docKey] === "wrong"
            ? "rejected"
            : "approved";

        updates[`students/${uid}/documents/${docKey}/adminComment`] =
          status === "rejected" && docReview[docKey] === "wrong" ? reason : "";
      }
    });

    if (Object.keys(updates).length > 0) {
      await update(ref(db), updates);
    }
  };

  const handleApprove = async () => {
    try {
      setSaving(true);

      const missingDecision = availableDocs.some((doc) => !docReview[doc.key]);
      if (missingDecision) {
        alert("Please mark each uploaded document as Correct or Wrong.");
        setSaving(false);
        return;
      }

      const hasWrong = availableDocs.some((doc) => docReview[doc.key] === "wrong");
      if (hasWrong) {
        alert("One or more documents are marked wrong. Use Reject with reason.");
        setSaving(false);
        return;
      }

      await update(ref(db, `applications/${uid}/${applicationId}`), {
        status: "approved",
        reviewedAt: Date.now(),
        reviewedBy: "Priya Desai",
        printStatus: "ready",
        printed: false,
      });

      await update(ref(db, `students/${uid}/profile`), {
        verified: true,
        verificationStatus: "approved",
      });

      await updateDocumentStatuses("approved");
      await createStudentNotification("approved");

      navigate(`/admin/pass-print/${uid}/${applicationId}`);
    } catch (error) {
      console.error("Approval failed:", error);
      alert(`Failed to approve: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleReject = async () => {
    try {
      setSaving(true);

      const hasWrong = availableDocs.some((doc) => docReview[doc.key] === "wrong");
      if (!hasWrong) {
        alert("Please mark at least one document as Wrong before rejecting.");
        setSaving(false);
        return;
      }

      if (!rejectionReason.trim()) {
        alert("Please enter rejection reason.");
        setSaving(false);
        return;
      }

      await update(ref(db, `applications/${uid}/${applicationId}`), {
        status: "rejected",
        reviewedAt: Date.now(),
        reviewedBy: "Priya Desai",
        rejectionReason: rejectionReason.trim(),
      });

      await update(ref(db, `students/${uid}/profile`), {
        verified: false,
        verificationStatus: "rejected",
      });

      await updateDocumentStatuses("rejected", rejectionReason.trim());
      await createStudentNotification("rejected", rejectionReason.trim());

      navigate("/admin/verifications");
    } catch (error) {
      console.error("Rejection failed:", error);
      alert(`Failed to reject: ${error.message}`);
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
      </div>

      <div className="mt-6 rounded-[18px] bg-white p-6 shadow-[0_2px_10px_rgba(15,23,42,0.09)]">
        <h3 className="mb-5 text-[24px] font-bold text-[#111827]">
          Uploaded Documents
        </h3>

        {availableDocs.length === 0 ? (
          <p className="text-[18px] text-slate-500">No documents uploaded.</p>
        ) : (
          <div className="space-y-5">
            {availableDocs.map((doc) => {
              const file = studentDocuments[doc.key];

              return (
                <div
                  key={doc.key}
                  className="rounded-[14px] border border-slate-200 p-5"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <h4 className="text-[18px] font-bold text-[#17275f]">
                        {doc.label}
                      </h4>
                      <p className="mt-1 text-sm text-slate-500">
                        {file?.name || "Uploaded file"}
                      </p>

                      <button
                        type="button"
                        onClick={() => openDocument(file)}
                        className="mt-2 inline-block text-sm font-semibold text-[#17275f] underline"
                      >
                        View Document
                      </button>

                      <p className="mt-2 text-sm text-slate-500">
                        Current Status: {file?.status || "pending"}
                      </p>

                      {file?.adminComment && (
                        <p className="mt-1 text-sm text-red-600">
                          Reason: {file.adminComment}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-6">
                      <label className="flex items-center gap-2 text-sm font-semibold text-green-700">
                        <input
                          type="radio"
                          name={`review-${doc.key}`}
                          value="correct"
                          checked={docReview[doc.key] === "correct"}
                          onChange={(e) =>
                            setDocReview((prev) => ({
                              ...prev,
                              [doc.key]: e.target.value,
                            }))
                          }
                        />
                        Correct
                      </label>

                      <label className="flex items-center gap-2 text-sm font-semibold text-red-700">
                        <input
                          type="radio"
                          name={`review-${doc.key}`}
                          value="wrong"
                          checked={docReview[doc.key] === "wrong"}
                          onChange={(e) =>
                            setDocReview((prev) => ({
                              ...prev,
                              [doc.key]: e.target.value,
                            }))
                          }
                        />
                        Wrong
                      </label>
                    </div>
                  </div>
                </div>
              );
            })}

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Rejection Reason
              </label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Enter reason if you are rejecting the application..."
                className="h-28 w-full rounded-lg border border-slate-200 bg-slate-50 p-3"
              />
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 flex flex-wrap gap-4">
        <button
          onClick={handleApprove}
          disabled={saving}
          className="rounded-[12px] bg-[#2fa04f] px-8 py-3 text-[18px] font-semibold text-white transition hover:bg-[#23813e] disabled:opacity-60"
        >
          {saving ? "Updating..." : "Approve & Generate Pass"}
        </button>

        <button
          onClick={handleReject}
          disabled={saving}
          className="rounded-[12px] bg-[#cf4453] px-8 py-3 text-[18px] font-semibold text-white transition hover:bg-[#b53b48] disabled:opacity-60"
        >
          {saving ? "Updating..." : "Reject with Reason"}
        </button>

        <button
          onClick={() => navigate("/admin/verifications")}
          className="rounded-[12px] border border-slate-300 px-8 py-3 text-[18px] font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Back
        </button>
      </div>
    </AdminLayout>
  );
}

export default AdminVerificationDetailPage;