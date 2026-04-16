import { useEffect, useMemo, useState } from "react";
import { FiCalendar, FiArrowRight } from "react-icons/fi";
import { HiOutlineLockClosed } from "react-icons/hi";
import { push, ref, set, onValue } from "firebase/database";
import StudentLayout from "../../layouts/StudentLayout";
import { useAuth } from "../../context/AuthContext";
import { db } from "../../firebase";

function formatDateLong(dateInput) {
  const date = new Date(dateInput);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateForInput(date) {
  return date.toISOString().split("T")[0];
}

function addDays(dateString, days) {
  const date = new Date(dateString);
  date.setDate(date.getDate() + days);
  return date;
}

function ApplyPassPage() {
  const { currentUser } = useAuth();

  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const today = new Date();
  const [passType, setPassType] = useState("monthly");
  const [classType, setClassType] = useState("Second Class");
  const [startDate, setStartDate] = useState(formatDateForInput(today));
  const [confirmed, setConfirmed] = useState(true);

  useEffect(() => {
    if (!currentUser) return;

    const studentRef = ref(db, `students/${currentUser.uid}`);

    const unsubscribe = onValue(studentRef, (snapshot) => {
      const data = snapshot.val();
      setStudentData(data || null);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const passConfig = useMemo(() => {
    return passType === "monthly"
      ? { label: "Monthly", days: 30, cost: 280 }
      : { label: "Quarterly", days: 90, cost: 750 };
  }, [passType]);

  const endDate = useMemo(() => {
    return addDays(startDate, passConfig.days - 1);
  }, [startDate, passConfig.days]);

  const summary = {
    name: studentData?.profile?.fullName || currentUser?.displayName || "Not Added",
    rollNumber: studentData?.profile?.rollNumber || "Not Added",
    department: studentData?.profile?.department || "Not Added",
    academicYear: studentData?.profile?.academicYear || "",
    routeFrom: studentData?.route?.from || "Not Set",
    routeTo: studentData?.route?.to || "Not Set",
    verified: studentData?.profile?.verified || false,
  };

  const handleSubmit = async () => {
    if (!confirmed) {
      alert("Please confirm the details first");
      return;
    }

    if (!currentUser) {
      alert("User not logged in");
      return;
    }

    if (!studentData?.profile) {
      alert("Please complete your profile first");
      return;
    }

    if (!studentData?.route?.from || !studentData?.route?.to) {
      alert("Please set your route first in profile page");
      return;
    }

    try {
      setSubmitting(true);

      const applicationRef = push(ref(db, `applications/${currentUser.uid}`));

      const applicationData = {
        studentUid: currentUser.uid,
        studentName: summary.name,
        rollNumber: summary.rollNumber,
        department: summary.department,
        academicYear: summary.academicYear,
        routeFrom: summary.routeFrom,
        routeTo: summary.routeTo,
        passType,
        passLabel: passConfig.label,
        classType,
        durationDays: passConfig.days,
        cost: passConfig.cost,
        startDate,
        endDate: formatDateForInput(endDate),
        status: "pending",
        printStatus: "",
        printed: false,
        createdAt: Date.now(),
        email: currentUser.email || "",
      };

      await set(applicationRef, applicationData);

      const notificationRef = push(ref(db, "adminNotifications"));

      await set(notificationRef, {
        title: "New Pass Application",
        message: `${summary.name} (${summary.rollNumber}) submitted a ${passConfig.label} railway pass application.`,
        studentUid: currentUser.uid,
        applicationId: applicationRef.key,
        createdAt: Date.now(),
        isRead: false,
        type: "new_application",
      });

      alert("Application submitted successfully");
    } catch (error) {
      console.error("Application submit failed:", error);
      alert(`Failed to submit application: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <StudentLayout>
        <div className="p-10 text-center text-lg font-semibold text-slate-600">
          Loading application form...
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
        <div>
          <h1 className="text-[34px] font-bold tracking-tight text-slate-700 md:text-[52px]">
            Apply for Railway Pass
          </h1>
          <p className="mt-2 text-[18px] text-slate-700">
            All your personal details are pre-filled from your verified profile.
          </p>

          <div className="mt-8 overflow-hidden rounded-[18px] bg-white shadow-[0_4px_18px_rgba(15,23,42,0.08)]">
            <div className="flex items-center gap-2 bg-[#f8e7bf] px-5 py-4 text-[17px] font-medium text-[#6f5312]">
              <HiOutlineLockClosed className="text-[18px]" />
              Pre-filled from your verified profile (Read-only)
            </div>

            <div className="grid gap-y-4 px-5 py-5 text-[17px] md:grid-cols-[150px_1fr]">
              <span className="text-slate-500">Full Name</span>
              <span className="text-slate-800">{summary.name}</span>

              <span className="text-slate-500">Roll Number</span>
              <span className="text-slate-800">{summary.rollNumber}</span>

              <span className="text-slate-500">Department</span>
              <span className="text-slate-800">
                {summary.department}
                {summary.academicYear ? `, ${summary.academicYear}` : ""}
              </span>

              <span className="text-slate-500">Route</span>
              <div className="flex flex-wrap items-center gap-2 text-slate-800">
                <span>
                  {summary.routeFrom} → {summary.routeTo}
                </span>
                <button className="text-[14px] font-medium text-[#17275f] underline">
                  Why is this locked? →
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-[18px] bg-white p-5 shadow-[0_4px_18px_rgba(15,23,42,0.08)] md:p-6">
            <h2 className="text-[22px] font-bold text-[#161616]">
              Select Pass Details
            </h2>

            <div className="mt-5">
              <p className="text-[18px] font-medium text-[#161616]">Pass Type</p>

              <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-start md:gap-8">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="radio"
                    name="passType"
                    checked={passType === "monthly"}
                    onChange={() => setPassType("monthly")}
                    className="mt-1 h-5 w-5 accent-[#17275f]"
                  />
                  <div>
                    <p className="text-[18px] text-[#161616]">Monthly (30 days)</p>
                  </div>
                </label>

                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="radio"
                    name="passType"
                    checked={passType === "quarterly"}
                    onChange={() => setPassType("quarterly")}
                    className="mt-1 h-5 w-5 accent-[#17275f]"
                  />
                  <div>
                    <p className="text-[18px] text-[#161616]">Quarterly (90 days)</p>
                  </div>
                </label>
              </div>
            </div>

            <div className="mt-5">
              <p className="text-[18px] font-medium text-[#161616]">Class</p>

              <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-start md:gap-8">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="radio"
                    name="classType"
                    checked={classType === "First Class"}
                    onChange={() => setClassType("First Class")}
                    className="mt-1 h-5 w-5 accent-[#17275f]"
                  />
                  <div>
                    <p className="text-[18px] text-[#161616]">First Class</p>
                  </div>
                </label>

                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="radio"
                    name="classType"
                    checked={classType === "Second Class"}
                    onChange={() => setClassType("Second Class")}
                    className="mt-1 h-5 w-5 accent-[#17275f]"
                  />
                  <div>
                    <p className="text-[18px] text-[#161616]">Second Class</p>
                  </div>
                </label>
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-[18px] font-medium text-[#161616]">
                  Start Date
                </label>

                <div className="flex h-[56px] items-center justify-between rounded-xl border border-slate-300 bg-white px-4">
                  <input
                    type="date"
                    value={startDate}
                    min={formatDateForInput(today)}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full border-none bg-transparent text-[18px] text-[#161616] outline-none"
                  />
                  <FiCalendar className="text-slate-500" />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-[18px] font-medium text-[#161616]">
                  End Date
                </label>

                <div className="flex h-[56px] items-center justify-between rounded-xl border border-slate-300 bg-[#f7f8ff] px-4">
                  <span className="text-[18px] text-[#17275f]">
                    {formatDateLong(endDate)}
                  </span>
                  <span className="rounded-md bg-[#e8ecff] px-2 py-1 text-[13px] text-[#17275f]">
                    Auto-calculated
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <label className="flex max-w-[760px] cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={() => setConfirmed(!confirmed)}
                className="mt-1 h-5 w-5 accent-[#17275f]"
              />
              <div>
                <p className="text-[18px] text-[#161616]">
                  I confirm that all details above are correct and I understand
                  that route cannot be changed after verification.
                </p>
              </div>
            </label>
          </div>

          <div className="mt-8 flex items-center justify-between">
            <button className="text-[18px] font-medium text-slate-600 hover:text-slate-800">
              Cancel
            </button>

            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex items-center gap-3 rounded-xl bg-[#17275f] px-8 py-4 text-[20px] font-semibold text-white shadow-[0_8px_18px_rgba(23,39,95,0.2)] transition hover:bg-[#101d48] disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Submit Application"}
              <FiArrowRight />
            </button>
          </div>
        </div>

        <div>
          <div className="rounded-[18px] bg-white p-5 shadow-[0_4px_18px_rgba(15,23,42,0.08)]">
            <h2 className="text-[22px] font-bold text-[#161616]">
              Application Summary
            </h2>

            <div className="mt-6 space-y-4 text-[18px]">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#161616]">Pass Type</span>
                <span className="text-[#161616]">{passConfig.label}</span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-[#161616]">Route</span>
                <span className="text-right text-[#161616]">
                  {summary.routeFrom} → {summary.routeTo}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-[#161616]">Class</span>
                <span className="text-[#161616]">{classType}</span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-[#161616]">Duration</span>
                <span className="text-[#161616]">{passConfig.days} Days</span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-[#161616]">Valid From</span>
                <span className="text-[#161616]">{formatDateLong(startDate)}</span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-[#161616]">Valid Till</span>
                <span className="text-[#161616]">{formatDateLong(endDate)}</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </StudentLayout>
  );
}

export default ApplyPassPage;