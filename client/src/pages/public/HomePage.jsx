import { Link } from "react-router-dom";

function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-blue-900 text-white shadow-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <h1 className="text-2xl font-bold">Railway Concession Platform</h1>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/login"
              className="rounded-lg bg-white px-4 py-2 font-semibold text-blue-900"
            >
              Student Login
            </Link>

            <Link
              to="/register"
              className="rounded-lg border border-white px-4 py-2 font-semibold text-white"
            >
              Register
            </Link>

            <Link
              to="/admin/login"
              className="rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white"
            >
              Admin Login
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-16 text-center">
        <h2 className="text-4xl font-bold leading-tight text-blue-900">
          Get Your Railway Pass Faster, Smarter and Without Long Queues
        </h2>

        <p className="mx-auto mt-6 max-w-3xl text-lg text-slate-600">
          A digital platform for VJTI students to apply, track, and manage railway
          concession passes easily.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            to="/register"
            className="rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white shadow-md hover:bg-orange-600"
          >
            Get Started
          </Link>

          <Link
            to="/student/dashboard"
            className="rounded-lg border border-blue-900 px-6 py-3 font-semibold text-blue-900 hover:bg-blue-50"
          >
            View Student Dashboard
          </Link>

          <Link
            to="/admin/dashboard"
            className="rounded-lg border border-orange-500 px-6 py-3 font-semibold text-orange-500 hover:bg-orange-50"
          >
            View Admin Dashboard
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-6 pb-16 md:grid-cols-3">
        <div className="rounded-2xl bg-white p-6 shadow">
          <h3 className="text-xl font-semibold text-blue-900">Register Once</h3>
          <p className="mt-3 text-slate-600">
            Create your account and save your student details only one time.
          </p>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow">
          <h3 className="text-xl font-semibold text-blue-900">Apply in Minutes</h3>
          <p className="mt-3 text-slate-600">
            Fill your pass request quickly with pre-filled profile information.
          </p>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow">
          <h3 className="text-xl font-semibold text-blue-900">Track Status</h3>
          <p className="mt-3 text-slate-600">
            Get clear application updates from submission to collection.
          </p>
        </div>
      </section>
    </div>
  );
}

export default HomePage;