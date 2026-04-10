import { FiLogOut } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

function AdminLayout({
  children,
  active = "dashboard",
  verificationCount = 15,
  passCount = 42,
  adminName = "Priya Desai",
}) {
  const navigate = useNavigate();

  const navItemClass = (key) =>
    `relative flex items-center gap-2 px-1 py-6 text-[17px] font-medium transition ${
      active === key
        ? "text-[#17888c]"
        : "text-[#111827] hover:text-[#17888c]"
    }`;

  const badgeClass = (type) =>
    `inline-flex min-w-[28px] items-center justify-center rounded-full px-2 py-[2px] text-[13px] font-semibold ${
      type === "red"
        ? "bg-[#cf4453] text-white"
        : "bg-[#f2b718] text-[#111827]"
    }`;

  return (
    <div className="min-h-screen bg-[#f4f7f8] text-slate-800">
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-[0_2px_12px_rgba(15,23,42,0.08)]">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 xl:px-10">
          <div className="flex items-center gap-8 xl:gap-14">
            <button
              onClick={() => navigate("/admin/dashboard")}
              className="flex items-center gap-3 py-4"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#17888c] text-xl font-bold text-white shadow-sm">
                R
              </div>
              <div className="text-left">
                <h1 className="text-[20px] font-bold leading-none tracking-tight text-[#111827]">
                  <span className="text-[#17888c]">RailPass</span> Admin
                </h1>
              </div>
            </button>

            <nav className="hidden items-center gap-6 lg:flex xl:gap-8">
              <button
                onClick={() => navigate("/admin/dashboard")}
                className={navItemClass("dashboard")}
              >
                Dashboard
                {active === "dashboard" && (
                  <span className="absolute bottom-0 left-0 h-[3px] w-full rounded-full bg-[#17888c]" />
                )}
              </button>

              <button
                onClick={() => navigate("/admin/verifications")}
                className={navItemClass("verifications")}
              >
                <span>Verifications</span>
                <span className={badgeClass("red")}>{verificationCount}</span>
                {active === "verifications" && (
                  <span className="absolute bottom-0 left-0 h-[3px] w-full rounded-full bg-[#17888c]" />
                )}
              </button>

              <button
                onClick={() => navigate("/admin/pass-generation")}
                className={navItemClass("pass-generation")}
              >
                <span>Pass Generation</span>
                <span className={badgeClass("yellow")}>{passCount}</span>
                {active === "pass-generation" && (
                  <span className="absolute bottom-0 left-0 h-[3px] w-full rounded-full bg-[#17888c]" />
                )}
              </button>

              <button
                onClick={() => navigate("/admin/students")}
                className={navItemClass("students")}
              >
                All Students
                {active === "students" && (
                  <span className="absolute bottom-0 left-0 h-[3px] w-full rounded-full bg-[#17888c]" />
                )}
              </button>

              <button className={navItemClass("reports")}>
                Reports
                {active === "reports" && (
                  <span className="absolute bottom-0 left-0 h-[3px] w-full rounded-full bg-[#17888c]" />
                )}
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <button className="hidden text-[17px] font-medium text-[#111827] md:block">
              {adminName}
            </button>

            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#dbe2ea] text-[17px] font-medium text-slate-700">
              PD
            </div>

            <button
              onClick={() => navigate("/admin/login")}
              className="rounded-lg p-2 text-slate-700 transition hover:bg-slate-100"
              title="Logout"
            >
              <FiLogOut size={21} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-6 py-8 xl:px-10 xl:py-9">
        {children}
      </main>
    </div>
  );
}

export default AdminLayout;