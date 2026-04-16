import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { ref, set } from "firebase/database";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { auth, db } from "../../firebase";
import vjtiLogo from "../../assets/vjti-logo.png";

function RegisterPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    rollNumber: "",
    email: "",
    password: "",
    confirmPassword: "",
    agree: false,
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setError("");
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleRegister = async (e) => {
  e.preventDefault();

  if (
    !formData.rollNumber ||
    !formData.email ||
    !formData.password ||
    !formData.confirmPassword
  ) {
    setError("Please fill all fields");
    return;
  }

  if (formData.password !== formData.confirmPassword) {
    setError("Password and Confirm Password do not match");
    return;
  }

  if (!formData.agree) {
    setError("Please accept terms and conditions");
    return;
  }

  try {
    setLoading(true);
    setError("");

    const userCredential = await createUserWithEmailAndPassword(
      auth,
      formData.email,
      formData.password
    );

    const user = userCredential.user;

    await set(ref(db, `students/${user.uid}`), {
      uid: user.uid,
      rollNumber: formData.rollNumber,
      email: formData.email,
      role: "student",
      createdAt: new Date().toISOString(),
      profileVerified: false,
      fullName: "",
      department: "",
      year: "",
      phone: "",
      routeFrom: "",
      routeTo: "",
    });

    navigate("/student/dashboard");
  } catch (error) {
    setError(error.message);
    console.log(error.message);
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="railpass-auth-page">
      <div className="railpass-page-topbar">
        <div className="railpass-page-title-wrap">
          <img src={vjtiLogo} alt="VJTI Logo" className="railpass-vjti-logo" />
          <div>
            <h1 className="railpass-page-title">VJTI Railway Concession</h1>
            <p className="railpass-page-subtitle">
              Veermata Jijabai Technological Institute
            </p>
          </div>
        </div>
      </div>

      <div className="railpass-auth-shell">
        {/* Left Branding Panel */}
        <div className="railpass-auth-brand">
          <div className="railpass-auth-brand-inner">
            <h1 className="railpass-logo-text">RailPass</h1>
            <p className="railpass-tagline">Your pass. Your time. Your way.</p>

            <div className="railpass-illustration">
              <svg
                viewBox="0 0 700 420"
                className="railpass-scene"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect x="0" y="290" width="700" height="130" fill="#1e3a8a" opacity="0.28" />
                <polygon points="40,320 220,280 350,305 210,350" fill="#314ea8" opacity="0.55" />
                <polygon points="250,320 700,300 700,360 320,360" fill="#1b2f73" opacity="0.45" />

                <line x1="40" y1="170" x2="640" y2="170" stroke="#253f93" strokeWidth="3" opacity="0.45" />
                <line x1="100" y1="170" x2="70" y2="110" stroke="#253f93" strokeWidth="2" opacity="0.45" />
                <line x1="260" y1="170" x2="230" y2="120" stroke="#253f93" strokeWidth="2" opacity="0.45" />
                <line x1="450" y1="170" x2="420" y2="110" stroke="#253f93" strokeWidth="2" opacity="0.45" />
                <line x1="580" y1="170" x2="610" y2="120" stroke="#253f93" strokeWidth="2" opacity="0.45" />

                <rect x="80" y="200" width="15" height="95" fill="#eef2ff" />
                <rect x="185" y="180" width="15" height="115" fill="#eef2ff" />
                <rect x="260" y="190" width="15" height="105" fill="#eef2ff" />
                <polygon points="60,190 205,165 255,220 115,240" fill="#f28c28" />
                <polygon points="95,192 202,174 235,214 128,232" fill="#f8fafc" />
                <line x1="122" y1="188" x2="161" y2="227" stroke="#f28c28" strokeWidth="7" />
                <line x1="155" y1="182" x2="193" y2="220" stroke="#f28c28" strokeWidth="7" />
                <rect x="110" y="250" width="48" height="30" rx="2" fill="#f28c28" />
                <rect x="172" y="238" width="55" height="42" rx="2" fill="#f28c28" />

                <rect x="88" y="204" width="55" height="22" rx="2" fill="#1f3a93" />
                <text x="98" y="219" fontSize="11" fill="white" fontFamily="Arial">
                  Platform
                </text>
                <rect x="100" y="230" width="10" height="28" fill="#f8fafc" />
                <rect x="116" y="230" width="18" height="12" fill="#138808" />
                <rect x="116" y="242" width="18" height="12" fill="#ffffff" />
                <rect x="116" y="254" width="18" height="12" fill="#ff9933" />

                <polygon points="300,290 610,265 655,287 365,312" fill="#fff7ed" />
                <polygon points="335,248 598,236 632,257 370,269" fill="#f28c28" />
                <polygon points="316,287 613,265 620,320 346,336" fill="#e5e7eb" />
                <polygon points="370,269 632,257 636,320 366,312" fill="#f8fafc" />
                <rect x="395" y="278" width="68" height="18" rx="4" fill="#1f3a93" />
                <rect x="472" y="274" width="64" height="18" rx="4" fill="#1f3a93" />
                <rect x="548" y="270" width="52" height="18" rx="4" fill="#1f3a93" />
                <rect x="600" y="282" width="26" height="28" rx="4" fill="#f28c28" />

                <path
                  d="M330 312 C360 338, 388 338, 420 312"
                  stroke="#1f3a93"
                  strokeWidth="6"
                  fill="none"
                />
                <path
                  d="M585 307 C613 332, 635 332, 661 307"
                  stroke="#1f3a93"
                  strokeWidth="6"
                  fill="none"
                />
                <line x1="250" y1="350" x2="470" y2="405" stroke="#162c6c" strokeWidth="6" opacity="0.65" />
                <line x1="330" y1="338" x2="560" y2="405" stroke="#162c6c" strokeWidth="6" opacity="0.65" />
              </svg>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="railpass-auth-form-panel">
          <div className="railpass-auth-form-wrap">
            <div className="railpass-auth-head">
              <h2 className="railpass-auth-title">RailPass</h2>
              <h3 className="railpass-auth-subtitle">Create Account</h3>
              <p className="railpass-auth-description">
                Register for your RailPass account
              </p>
            </div>

            <form className="railpass-auth-form" onSubmit={handleRegister}>
              <div className="railpass-field-group">
                <label className="railpass-label">Roll Number</label>
                <input
                  type="text"
                  name="rollNumber"
                  placeholder="Enter your roll number"
                  value={formData.rollNumber}
                  onChange={handleChange}
                  className={`railpass-input ${error ? "railpass-input-error" : ""}`}
                />
              </div>

              <div className="railpass-field-group">
                <label className="railpass-label">Email Address</label>
                <input
                  type="email"
                  name="email"
                  placeholder="yourname@college.edu"
                  value={formData.email}
                  onChange={handleChange}
                  className={`railpass-input ${error ? "railpass-input-error" : ""}`}
                />
              </div>

              <div className="railpass-field-group">
                <label className="railpass-label">Password</label>
                <div className={`railpass-password-wrap ${error ? "railpass-input-error" : ""}`}>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Password"
                    value={formData.password}
                    onChange={handleChange}
                    className="railpass-input railpass-password-input"
                  />
                  <button
                    type="button"
                    className="railpass-eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                  </button>
                </div>
              </div>

              <div className="railpass-field-group">
                <label className="railpass-label">Confirm Password</label>
                <div className={`railpass-password-wrap ${error ? "railpass-input-error" : ""}`}>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    placeholder="Confirm Password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="railpass-input railpass-password-input"
                  />
                  <button
                    type="button"
                    className="railpass-eye-btn"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                  </button>
                </div>
              </div>

              <div className="railpass-auth-row">
                <label className="railpass-check-wrap">
                  <input
                    type="checkbox"
                    name="agree"
                    checked={formData.agree}
                    onChange={handleChange}
                  />
                  <span>I agree to terms & conditions</span>
                </label>
              </div>

              {error && (
                <div className="railpass-error-box">
                  <span className="railpass-error-dot">!</span>
                  <div>
                    <p>{error}</p>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="railpass-primary-btn"
              >
                {loading ? "Creating Account..." : "Register Now"}
              </button>

              <div className="railpass-divider">
                <span />
                <p>OR</p>
                <span />
              </div>

              <p className="railpass-bottom-text">
                Already have an account?{" "}
                <Link to="/login" className="railpass-bottom-link">
                  Sign In
                </Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;