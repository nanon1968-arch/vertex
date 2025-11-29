import { Routes, Route } from "react-router-dom";
import Auth from "./pages/Auth";
import DashboardAdmin from "./pages/DashboardAdmin";
import DashboardUser from "./pages/DashboardUser";
import Notes from "./pages/Notes"; // ⬅️ IMPORTANTE

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Auth />} />
      <Route path="/admin" element={<DashboardAdmin />} />
      <Route path="/user" element={<DashboardUser />} />

      {/* ➜ Nueva ruta para Notes */}
      <Route path="/notes" element={<Notes />} />
    </Routes>
  );
}
