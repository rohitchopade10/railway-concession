import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { onValue, ref, update } from "firebase/database";
import { FiArrowLeft, FiPrinter } from "react-icons/fi";
import { db } from "../../firebase";

function PassPrintPage() {
  const { uid, applicationId } = useParams();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [studentProfile, setStudentProfile] = useState(null);
  const [studentRoute, setStudentRoute] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const applicationRef = ref(db, `applications/${uid}/${applicationId}`);
    const studentRef = ref(db, `students/${uid}`);

    const unsubApplication = onValue(applicationRef, (snapshot) => {
      setApplication(snapshot.val());
      setLoading(false);
    });

    const unsubStudent = onValue(studentRef, (snapshot) => {
      const data = snapshot.val() || {};
      setStudentProfile(data.profile || data || null);
      setStudentRoute(data.route || null);
    });

    return () => {
      unsubApplication();
      unsubStudent();
    };
  }, [uid, applicationId]);

  const handlePrint = async () => {
    try {
      await update(ref(db, `applications/${uid}/${applicationId}`), {
        printed: true,
        printedAt: Date.now(),
        printStatus: "printed",
      });
    } catch (error) {
      console.error("Print status update failed:", error);
    }

    window.print();
  };

  if (loading || !application) {
    return (
      <div className="min-h-screen bg-slate-100 p-8">
        <p className="text-xl text-slate-500">Loading pass...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-6 print:bg-white print:p-0">
      <div className="mx-auto max-w-[900px]">
        <div className="mb-6 flex items-center justify-between print:hidden">
          <button
            onClick={() => navigate("/admin/pass-generation")}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-50"
          >
            <FiArrowLeft />
            Back
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 rounded-lg bg-[#17275f] px-5 py-3 font-semibold text-white hover:bg-[#101d48]"
          >
            <FiPrinter />
            Print / Save as PDF
          </button>
        </div>

        <div className="rounded-[18px] border-2 border-slate-300 bg-white p-8 shadow print:rounded-none print:border-none print:shadow-none">
          <div className="border-b-2 border-slate-300 pb-5 text-center">
            <h1 className="text-[30px] font-bold text-[#17275f]">
              VJTI Railway Concession Pass
            </h1>
            <p className="mt-2 text-[16px] text-slate-600">
              Veermata Jijabai Technological Institute
            </p>
            <p className="text-[14px] text-slate-500">
              Official Student Railway Pass Slip
            </p>
          </div>

          <div className="mt-8 grid gap-8 md:grid-cols-[1fr_220px]">
            <div className="grid gap-y-4 md:grid-cols-[180px_1fr]">
              <span className="font-semibold text-slate-600">Student Name</span>
              <span className="text-slate-800">
                {studentProfile?.fullName || application.studentName || "N/A"}
              </span>

              <span className="font-semibold text-slate-600">Roll Number</span>
              <span className="text-slate-800">
                {studentProfile?.rollNumber || application.rollNumber || "N/A"}
              </span>

              <span className="font-semibold text-slate-600">Department</span>
              <span className="text-slate-800">
                {studentProfile?.department || application.department || "N/A"}
              </span>

              <span className="font-semibold text-slate-600">Academic Year</span>
              <span className="text-slate-800">
                {studentProfile?.academicYear || "N/A"}
              </span>

              <span className="font-semibold text-slate-600">Route</span>
              <span className="text-slate-800">
                {(studentRoute?.from || application.routeFrom || "N/A")} →{" "}
                {(studentRoute?.to || application.routeTo || "N/A")}
              </span>

              <span className="font-semibold text-slate-600">Pass Type</span>
              <span className="text-slate-800">
                {application.passLabel || "N/A"}
              </span>

              <span className="font-semibold text-slate-600">Class</span>
              <span className="text-slate-800">
                {application.classType || "II Class"}
              </span>

              <span className="font-semibold text-slate-600">Duration</span>
              <span className="text-slate-800">
                {application.durationDays || 0} Days
              </span>

              <span className="font-semibold text-slate-600">Valid From</span>
              <span className="text-slate-800">{application.startDate || "N/A"}</span>

              <span className="font-semibold text-slate-600">Valid Till</span>
              <span className="text-slate-800">{application.endDate || "N/A"}</span>

              <span className="font-semibold text-slate-600">Fare</span>
              <span className="text-slate-800 font-bold">
                ₹ {application.cost || 0}
              </span>
            </div>

            <div className="flex flex-col items-center">
              <div className="flex h-[180px] w-[150px] items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-400">
                Student Photo
              </div>

              <div className="mt-6 w-full rounded-xl border border-slate-300 p-4 text-center">
                <p className="text-[14px] font-semibold text-slate-600">
                  Application ID
                </p>
                <p className="mt-1 break-all text-[15px] text-slate-800">
                  {applicationId}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-2">
            <div>
              <p className="mb-10 text-[15px] text-slate-600">
                Verified by college administration and approved for railway
                concession issuance.
              </p>
              <div className="border-t border-slate-400 pt-2 text-[14px] text-slate-700">
                Student Signature
              </div>
            </div>

            <div>
              <p className="mb-10 text-[15px] text-slate-600">
                Approved by Admin: Priya Desai
              </p>
              <div className="border-t border-slate-400 pt-2 text-[14px] text-slate-700">
                Authorized Signature & Stamp
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-200 pt-4 text-center text-[13px] text-slate-500">
            Generated on {new Date().toLocaleString()}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PassPrintPage;