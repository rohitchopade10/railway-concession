import { useParams } from "react-router-dom";

function StudentDetailPage() {
  const { id } = useParams();

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <h1 className="text-3xl font-bold text-blue-900">Student Detail</h1>
      <p className="mt-2 text-slate-600">Student ID: {id}</p>
    </div>
  );
}

export default StudentDetailPage;