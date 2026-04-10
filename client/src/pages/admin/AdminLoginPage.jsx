import { useNavigate } from "react-router-dom";
import { useState } from "react";

function AdminLoginPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      alert("Please fill all fields");
      return;
    }

    if (formData.email === "admin@vjti.com" && formData.password === "admin123") {
      alert("Admin login successful");
      navigate("/admin/dashboard");
    } else {
      alert("Invalid admin credentials");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-200 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <h2 className="text-3xl font-bold text-blue-900">Admin Login</h2>

        <form className="mt-6 space-y-4" onSubmit={handleAdminLogin}>
          <input
            type="email"
            name="email"
            placeholder="Admin Email"
            value={formData.email}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-300 px-4 py-3"
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-300 px-4 py-3"
          />

          <button
            type="submit"
            className="w-full rounded-lg bg-blue-900 py-3 font-semibold text-white"
          >
            Login
          </button>
        </form>

        <p className="mt-3 text-sm text-slate-500">
          Demo admin: admin@vjti.com / admin123
        </p>
      </div>
    </div>
  );
}

export default AdminLoginPage;