import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import ProfilePage from "./pages/ProfilePage";
import RegisterPage from "./pages/RegisterPage";
import RequestsPage from "./pages/RequestsPage";
import SessionsPage from "./pages/SessionsPage";
import ScheduleSessionPage from "./pages/ScheduleSessionPage";
import FindMatchPage from "./pages/FindMatchPage";
import AdminPage from "./pages/AdminPage";
import AdminSkillsPage from "./pages/AdminSkillsPage";
import DashboardPage from "./pages/DashboardPage"; // Import the new page
import SessionRoomPage from "./pages/SessionRoomPage";

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected User Routes */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/requests"
          element={
            <ProtectedRoute>
              <RequestsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/sessions"
          element={
            <ProtectedRoute>
              <SessionsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/sessions/schedule"
          element={
            <ProtectedRoute>
              <ScheduleSessionPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/find-match"
          element={
            <ProtectedRoute>
              <FindMatchPage />
            </ProtectedRoute>
          }
        />

        {/* --- New Route for Dashboard Page --- */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        {/* Protected Admin Routes */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/skills"
          element={
            <AdminRoute>
              <AdminSkillsPage />
            </AdminRoute>
          }
        />
        <Route
          path="/session/:sessionId"
          element={
            <ProtectedRoute>
              <SessionRoomPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
