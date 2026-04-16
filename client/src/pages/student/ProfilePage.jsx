import React, { useEffect, useState } from "react";
import {
  FiLock,
  FiArrowRight,
  FiFile,
  FiAlertCircle,
  FiRepeat,
  FiMaximize,
  FiCalendar,
  FiMapPin,
  FiUpload,
  FiTrash2,
  FiCheckCircle,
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
  const [messageType, setMessageType] = useState("info");
  const [uploadingDoc, setUploadingDoc] = useState("");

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
    verificationStatus: "pending",
  });

  const [routeData, setRouteData] = useState({
    from: "",
    to: "",
    locked: false,
  });

  const [documents, setDocuments] = useState({
    collegeId: null,
    aadharCard: null,
    feeReceipt: null,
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

      if (data?.documents) {
        setDocuments({
          collegeId: data.documents.collegeId || null,
          aadharCard: data.documents.aadharCard || null,
          feeReceipt: data.documents.feeReceipt || null,
        });
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const showMessage = (text, type = "info") => {
    setMessage(text);
    setMessageType(type);
  };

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
      showMessage("");

      await update(ref(db, `students/${currentUser.uid}`), {
        profile: {
          ...profileData,
          institutionalEmail:
            profileData.institutionalEmail || currentUser.email || "",
          updatedAt: Date.now(),
        },
      });

      showMessage("Profile saved successfully.", "success");
    } catch (error) {
      console.error("Error saving profile:", error);
      showMessage("Failed to save profile.", "error");
    } finally {
      setSaving(false);
    }
  };

  const saveRoute = async () => {
    if (!currentUser) return;

    if (!routeData.from.trim() || !routeData.to.trim()) {
      showMessage("Please enter source and destination station.", "error");
      return;
    }

    try {
      setSaving(true);
      showMessage("");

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

      showMessage("Route saved successfully.", "success");
    } catch (error) {
      console.error("Error saving route:", error);
      showMessage("Failed to save route.", "error");
    } finally {
      setSaving(false);
    }
  };

  const validateDocument = (file) => {
    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/jpg",
      "application/pdf",
    ];

    if (!allowedTypes.includes(file.type)) {
      return "Only PNG, JPG, JPEG, or PDF files are allowed.";
    }

    // For demo with Realtime DB base64, keep raw file manageable
    if (file.type === "application/pdf" && file.size > 500 * 1024) {
      return "PDF must be smaller than 500 KB.";
    }

    if (file.type !== "application/pdf" && file.size > 5 * 1024 * 1024) {
      return "Image is too large. Please select a smaller image.";
    }

    return "";
  };

  const fileToDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });

  const compressImageToDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        const img = new Image();

        img.onload = () => {
          const maxWidth = 1000;
          const maxHeight = 1000;

          let { width, height } = img;

          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }

          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }

          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);

          const compressed = canvas.toDataURL("image/jpeg", 0.7);
          resolve(compressed);
        };

        img.onerror = (error) => reject(error);
        img.src = reader.result;
      };

      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });

  const approxBytesFromDataUrl = (dataUrl) => {
    const commaIndex = dataUrl.indexOf(",");
    const base64 = commaIndex >= 0 ? dataUrl.slice(commaIndex + 1) : dataUrl;
    return Math.ceil((base64.length * 3) / 4);
  };

  const handleDocumentUpload = async (docKey, file) => {
    if (!currentUser || !file) return;

    const validationError = validateDocument(file);
    if (validationError) {
      showMessage(validationError, "error");
      alert(validationError);
      return;
    }

    try {
      setUploadingDoc(docKey);
      showMessage("");

      let dataUrl = "";

      if (file.type === "application/pdf") {
        dataUrl = await fileToDataUrl(file);
      } else {
        dataUrl = await compressImageToDataUrl(file);
      }

      const approxSize = approxBytesFromDataUrl(dataUrl);

      if (approxSize > 900 * 1024) {
        const errorText =
          "Compressed file is still too large for free demo upload. Please choose a smaller image or PDF.";
        showMessage(errorText, "error");
        alert(errorText);
        return;
      }

      await update(ref(db, `students/${currentUser.uid}/documents`), {
        [docKey]: {
          name: file.name,
          type: file.type,
          originalSize: file.size,
          storedApproxSize: approxSize,
          dataUrl,
          status: "pending",
          adminComment: "",
          uploadedAt: Date.now(),
        },
      });

      showMessage(`${file.name} uploaded and saved successfully.`, "success");
      alert("Document uploaded successfully.");
    } catch (error) {
      console.error("Upload failed:", error);
      showMessage("Failed to upload document.", "error");
      alert("Failed to upload document.");
    } finally {
      setUploadingDoc("");
    }
  };

  const handleDeleteDocument = async (docKey) => {
    if (!currentUser) return;

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this document?"
    );
    if (!confirmDelete) return;

    try {
      setUploadingDoc(docKey);
      showMessage("");

      await update(ref(db, `students/${currentUser.uid}/documents`), {
        [docKey]: null,
      });

      showMessage("Document deleted successfully.", "success");
    } catch (error) {
      console.error("Delete failed:", error);
      showMessage("Failed to delete document.", "error");
    } finally {
      setUploadingDoc("");
    }
  };

  const messageClass =
    messageType === "success"
      ? "border-green-200 bg-green-50 text-green-700"
      : messageType === "error"
      ? "border-red-200 bg-red-50 text-red-700"
      : "border-slate-200 bg-slate-50 text-slate-700";

  const renderDocumentCard = (docKey, title) => {
    const doc = documents[docKey];
    const isBusy = uploadingDoc === docKey;

    const statusClass =
      doc?.status === "approved"
        ? "bg-green-100 text-green-700"
        : doc?.status === "rejected"
        ? "bg-red-100 text-red-700"
        : "bg-yellow-100 text-yellow-700";

    const isPdf = doc?.type === "application/pdf";

    return (
      <div
        key={docKey}
        className="border border-slate-200 rounded-2xl p-5 flex flex-col items-center hover:border-[#17275f]/30 transition group"
      >
        <div className="w-full h-36 bg-slate-50 border border-dashed border-slate-200 rounded-xl mb-4 flex items-center justify-center overflow-hidden group-hover:bg-[#eef3ff] transition">
          {doc?.dataUrl && !isPdf ? (
            <img
              src={doc.dataUrl}
              alt={title}
              className="h-full w-full object-cover rounded-xl"
            />
          ) : (
            <FiFile
              size={48}
              className="text-slate-300 group-hover:text-[#17275f]/50"
            />
          )}
        </div>

        <h4 className="font-bold text-slate-800 text-sm text-center">{title}</h4>

        <span
          className={`text-[11px] px-3 py-1 rounded-full font-bold my-3 ${statusClass}`}
        >
          {doc?.status ? doc.status.toUpperCase() : "NOT UPLOADED"}
        </span>

        {doc?.name && (
          <p className="text-xs text-slate-500 text-center break-all mb-2">
            {doc.name}
          </p>
        )}

        {doc?.adminComment && (
          <p className="text-xs text-red-600 text-center mb-3">
            Reason: {doc.adminComment}
          </p>
        )}

        {doc ? (
          <div className="flex gap-2 w-full pt-2">
            <a
              href={doc.dataUrl}
              target="_blank"
              rel="noreferrer"
              className="flex-1 text-[11px] font-bold py-2 bg-slate-100 rounded-lg flex items-center justify-center gap-1 hover:bg-slate-200 transition"
            >
              <FiMaximize /> View
            </a>

            <label className="flex-1 cursor-pointer text-[11px] font-bold py-2 bg-slate-100 rounded-lg flex items-center justify-center gap-1 hover:bg-slate-200 transition">
              <FiRepeat /> Replace
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.pdf"
                className="hidden"
                onChange={(e) => {
                  const selectedFile = e.target.files?.[0] || null;
                  handleDocumentUpload(docKey, selectedFile);
                  e.target.value = "";
                }}
              />
            </label>

            <button
              onClick={() => handleDeleteDocument(docKey)}
              disabled={isBusy}
              className="px-3 text-[11px] font-bold py-2 bg-red-50 text-red-600 rounded-lg flex items-center justify-center gap-1 hover:bg-red-100 transition disabled:opacity-60"
            >
              <FiTrash2 />
            </button>
          </div>
        ) : (
          <label className="mt-2 w-full cursor-pointer bg-[#17275f] text-white px-4 py-2.5 rounded-lg text-sm font-bold hover:bg-[#1e327a] transition flex items-center justify-center gap-2">
            <FiUpload />
            {isBusy ? "Uploading..." : "Upload File"}
            <input
              type="file"
              accept=".png,.jpg,.jpeg,.pdf"
              className="hidden"
              onChange={(e) => {
                const selectedFile = e.target.files?.[0] || null;
                handleDocumentUpload(docKey, selectedFile);
                e.target.value = "";
              }}
            />
          </label>
        )}
      </div>
    );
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
        <div className={`mb-6 rounded-xl border px-4 py-3 text-sm font-medium ${messageClass}`}>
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
            <div>
              <div className="mb-5 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-medium text-[#17275f]">
                Documents are saved automatically after you select a file.
                After successful upload, View / Replace / Delete buttons will appear.
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {renderDocumentCard("collegeId", "College ID Card")}
                {renderDocumentCard("aadharCard", "Aadhar Card / Government ID")}
                {renderDocumentCard("feeReceipt", "Previous Pass")}
              </div>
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