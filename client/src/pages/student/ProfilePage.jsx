import React, { useEffect, useState } from "react";
import {
  FiLock,
  FiArrowRight,
  FiFile,
  FiCheckCircle,
  FiAlertCircle,
  FiRepeat,
  FiMaximize,
  FiCalendar,
  FiMapPin,
} from "react-icons/fi";
import { HiOutlineSwitchHorizontal } from "react-icons/hi";
import { ref, onValue, update } from "firebase/database";
import { db } from "../../firebase";
import { useAuth } from "../../context/AuthContext";
import StudentLayout from "../../layouts/StudentLayout";

function ProfilePage() {
  const { currentUser } = useAuth();

  const [activeTab, setActiveTab] = useState("Personal Details");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [profileData, setProfileData] = useState({
    fullName: "",
    dob: "",
    gender: "Male",
    contactNumber: "",
    address: "",
    collegeName: "",
    rollNumber: "",
    department: "",
    academicYear: "2nd Year",
    admissionBatch: "",
    institutionalEmail: "",
    verified: false,
  });

  const [routeData, setRouteData] = useState({
    from: "",
    to: "",
    locked: false,
  });

  const tabs = [
    "Personal Details",
    "Academic Details",
    "Uploaded Documents",
    "Route Information",
  ];

  useEffect(() => {
    if (!currentUser) return;

    const studentRef = ref(db, `students/${currentUser.uid}`);

    const unsubscribe = onValue(studentRef, (snapshot) => {
      const data = snapshot.val();

      if (data?.profile) {
        setProfileData((prev) => ({
          ...prev,
          ...data.profile,
          institutionalEmail:
            data.profile.institutionalEmail || currentUser.email || "",
        }));
      } else {
        setProfileData((prev) => ({
          ...prev,
          institutionalEmail: currentUser.email || "",
          fullName: currentUser.displayName || "",
        }));
      }

      if (data?.route) {
        setRouteData({
          from: data.route.from || "",
          to: data.route.to || "",
          locked: data.route.locked || false,
        });
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const saveProfile = async () => {
    if (!currentUser) return;

    try {
      setSaving(true);
      setMessage("");

      await update(ref(db, `students/${currentUser.uid}`), {
        profile: {
          ...profileData,
          institutionalEmail:
            profileData.institutionalEmail || currentUser.email || "",
          updatedAt: Date.now(),
        },
      });

      setMessage("Profile saved successfully.");
    } catch (error) {
      console.error("Error saving profile:", error);
      setMessage("Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  const saveRoute = async () => {
    if (!currentUser) return;

    if (!routeData.from.trim() || !routeData.to.trim()) {
      setMessage("Please enter source and destination station.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      await update(ref(db, `students/${currentUser.uid}`), {
        route: {
          from: routeData.from,
          to: routeData.to,
          locked: true,
          updatedAt: Date.now(),
        },
      });

      setRouteData((prev) => ({
        ...prev,
        locked: true,
      }));

      setMessage("Route saved successfully.");
    } catch (error) {
      console.error("Error saving route:", error);
      setMessage("Failed to save route.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full p-10 text-center text-lg font-semibold text-slate-600">
        Loading profile...
      </div>
    );
  }

  return (
    <StudentLayout>
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-[#17275f] tracking-tight">
          My Profile
        </h1>
        <p className="text-slate-500 mt-1">
          Manage your identity and academic records.
        </p>
      </div>

      {message && (
        <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700">
          {message}
        </div>
      )}

      <div className="bg-white border border-slate-100 rounded-[32px] p-8 mb-8 flex flex-col md:flex-row items-center gap-8 shadow-sm">
        <div className="h-28 w-28 rounded-full bg-gradient-to-tr from-[#17275f] to-[#3b4b8a] flex items-center justify-center text-white text-4xl font-black border-8 border-[#eef3ff]">
          {profileData.fullName
            ? profileData.fullName
                .split(" ")
                .map((word) => word[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()
            : "ST"}
        </div>

        <div className="text-center md:text-left flex-1">
          <h2 className="text-3xl font-bold text-slate-900">
            {profileData.fullName || "Student Name"}
          </h2>
          <p className="text-slate-500 font-medium">
            {profileData.department || "Department not set"}
          </p>
          <div className="mt-3 flex flex-wrap justify-center md:justify-start gap-3">
            <span
              className={`px-4 py-1.5 rounded-full text-xs font-black border ${
                profileData.verified
                  ? "bg-green-100 text-green-700 border-green-200"
                  : "bg-yellow-100 text-yellow-700 border-yellow-200"
              }`}
            >
              {profileData.verified ? "Verified Profile" : "Pending Verification"}
            </span>
            <span className="px-4 py-1.5 rounded-full text-xs font-black bg-blue-50 text-[#17275f] border border-blue-100">
              Active Student
            </span>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-100 rounded-[32px] shadow-sm overflow-hidden min-h-[500px]">
        <div className="flex border-b border-slate-100 overflow-x-auto no-scrollbar bg-slate-50/30">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-8 py-6 text-sm font-black whitespace-nowrap transition-all border-b-4 ${
                activeTab === tab
                  ? "border-[#17275f] text-[#17275f] bg-white"
                  : "border-transparent text-slate-400 hover:text-slate-600 hover:bg-white/50"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="p-8 md:p-12">
          {activeTab === "Personal Details" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={profileData.fullName}
                    onChange={handleProfileChange}
                    className="w-full p-3 border border-slate-200 rounded-lg bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Date of Birth
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      name="dob"
                      value={profileData.dob}
                      onChange={handleProfileChange}
                      className="w-full p-3 border border-slate-200 rounded-lg bg-slate-50"
                    />
                    <FiCalendar className="absolute right-3 top-3.5 text-slate-400" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Gender
                  </label>
                  <select
                    name="gender"
                    value={profileData.gender}
                    onChange={handleProfileChange}
                    className="w-full p-3 border border-slate-200 rounded-lg bg-slate-50"
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Contact Number
                  </label>
                  <input
                    type="text"
                    name="contactNumber"
                    value={profileData.contactNumber}
                    onChange={handleProfileChange}
                    className="w-full p-3 border border-slate-200 rounded-lg bg-slate-50"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Address
                  </label>
                  <textarea
                    name="address"
                    value={profileData.address}
                    onChange={handleProfileChange}
                    className="w-full p-3 border border-slate-200 rounded-lg bg-slate-50 h-24"
                    placeholder="Enter your residential address..."
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  onClick={saveProfile}
                  disabled={saving}
                  className="bg-[#17275f] text-white px-8 py-2.5 rounded-lg font-bold hover:bg-[#1e327a] transition shadow-md disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          )}

          {activeTab === "Academic Details" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    College Name
                  </label>
                  <input
                    type="text"
                    name="collegeName"
                    value={profileData.collegeName}
                    onChange={handleProfileChange}
                    className="w-full p-3 border border-slate-200 rounded-lg bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Roll Number / ID
                  </label>
                  <input
                    type="text"
                    name="rollNumber"
                    value={profileData.rollNumber}
                    onChange={handleProfileChange}
                    className="w-full p-3 border border-slate-200 rounded-lg bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Branch / Department
                  </label>
                  <input
                    type="text"
                    name="department"
                    value={profileData.department}
                    onChange={handleProfileChange}
                    className="w-full p-3 border border-slate-200 rounded-lg bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Current Academic Year
                  </label>
                  <select
                    name="academicYear"
                    value={profileData.academicYear}
                    onChange={handleProfileChange}
                    className="w-full p-3 border border-slate-200 rounded-lg bg-slate-50"
                  >
                    <option>1st Year</option>
                    <option>2nd Year</option>
                    <option>3rd Year</option>
                    <option>4th Year</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Admission Batch
                  </label>
                  <input
                    type="text"
                    name="admissionBatch"
                    value={profileData.admissionBatch}
                    onChange={handleProfileChange}
                    className="w-full p-3 border border-slate-200 rounded-lg bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Institutional Email
                  </label>
                  <input
                    type="email"
                    name="institutionalEmail"
                    value={profileData.institutionalEmail}
                    onChange={handleProfileChange}
                    className="w-full p-3 border border-slate-200 rounded-lg bg-slate-50"
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  onClick={saveProfile}
                  disabled={saving}
                  className="bg-[#17275f] text-white px-8 py-2.5 rounded-lg font-bold hover:bg-[#1e327a] transition shadow-md disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Academic Details"}
                </button>
              </div>
            </div>
          )}

          {activeTab === "Uploaded Documents" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { name: "College ID Card", status: "Pending" },
                { name: "Aadhar Card Front/Back", status: "Pending" },
                { name: "Previous Fee Receipt", status: "Pending" },
              ].map((doc, i) => (
                <div
                  key={i}
                  className="border border-slate-200 rounded-2xl p-5 flex flex-col items-center hover:border-[#17275f]/30 transition group"
                >
                  <div className="w-full h-36 bg-slate-50 border border-dashed border-slate-200 rounded-xl mb-4 flex items-center justify-center group-hover:bg-[#eef3ff] transition">
                    <FiFile size={48} className="text-slate-300 group-hover:text-[#17275f]/50" />
                  </div>
                  <h4 className="font-bold text-slate-800 text-sm">{doc.name}</h4>
                  <span className="text-[11px] px-3 py-1 rounded-full font-bold my-3 text-yellow-700 bg-yellow-100">
                    {doc.status}
                  </span>
                  <div className="flex gap-2 w-full pt-2">
                    <button className="flex-1 text-[11px] font-bold py-2 bg-slate-100 rounded-lg flex items-center justify-center gap-1 hover:bg-slate-200 transition">
                      <FiMaximize /> View
                    </button>
                    <button className="flex-1 text-[11px] font-bold py-2 bg-slate-100 rounded-lg flex items-center justify-center gap-1 hover:bg-slate-200 transition">
                      <FiRepeat /> Replace
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "Route Information" && (
            <div className="space-y-6 animate-in fade-in zoom-in duration-300">
              {!routeData.locked ? (
                <div className="max-w-lg space-y-6">
                  <div className="bg-blue-50 p-4 rounded-xl flex gap-3 border border-blue-100">
                    <FiMapPin className="text-[#17275f] mt-1 shrink-0" />
                    <p className="text-sm text-[#17275f]">
                      Please set your primary commuting route. This will be used
                      for all future railway concession applications.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="From Station (Source)"
                      value={routeData.from}
                      onChange={(e) =>
                        setRouteData((prev) => ({ ...prev, from: e.target.value }))
                      }
                      className="p-3 border rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="To Station (Destination)"
                      value={routeData.to}
                      onChange={(e) =>
                        setRouteData((prev) => ({ ...prev, to: e.target.value }))
                      }
                      className="p-3 border rounded-lg"
                    />
                  </div>

                  <button
                    onClick={saveRoute}
                    disabled={saving}
                    className="w-full bg-[#17275f] text-white py-3 rounded-lg font-bold shadow-lg hover:bg-[#1e327a] transition disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Confirm Route"}
                  </button>
                </div>
              ) : (
                <div className="border border-slate-200 rounded-3xl p-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#17275f]/5 rounded-bl-full flex items-start justify-end p-4">
                    <FiLock className="text-amber-500 text-2xl" />
                  </div>

                  <div className="flex flex-col md:flex-row items-center justify-center gap-12 py-8">
                    <div className="text-center">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">
                        Source Station
                      </p>
                      <h3 className="text-2xl font-extrabold text-[#17275f]">
                        {routeData.from}
                      </h3>
                    </div>

                    <div className="bg-[#eef3ff] p-4 rounded-full text-[#17275f]">
                      <HiOutlineSwitchHorizontal className="text-3xl" />
                    </div>

                    <div className="text-center">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">
                        Destination Station
                      </p>
                      <h3 className="text-2xl font-extrabold text-[#17275f]">
                        {routeData.to}
                      </h3>
                    </div>
                  </div>

                  <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl flex gap-4">
                    <FiAlertCircle className="text-amber-600 mt-1 shrink-0 text-lg" />
                    <p className="text-sm text-amber-900 leading-relaxed">
                      Your route is currently <b>Locked</b>. To ensure security and
                      prevent fraudulent applications, you cannot edit this route
                      directly.
                    </p>
                  </div>

                  <button
                    onClick={() => alert("Request sent to administration.")}
                    className="w-full mt-8 bg-white border-2 border-[#17275f] text-[#17275f] py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#17275f] hover:text-white transition-all duration-300"
                  >
                    Request Route Change <FiArrowRight />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
    </StudentLayout>
  );
}

export default ProfilePage;