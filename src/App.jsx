import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import AdminDashboard from "./pages/AdminDashboard";
import UserDashboard from "./pages/UserDashboard";
import AddEvent from "./pages/AddEvent";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import Scanner from "./pages/Scanner";
import MyBookings from "./pages/MyBookings";
import HomeRedirect from "./components/HomeRedirect";
import Debug from "./pages/Debug";

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
          <Navbar />
          <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />

              <Route path="/admin" element={
                <ProtectedRoute role="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              } />

              <Route path="/admin/add-event" element={
                <ProtectedRoute role="admin">
                  <AddEvent />
                </ProtectedRoute>
              } />

              <Route path="/admin/scan" element={
                <ProtectedRoute role="admin">
                  <Scanner />
                </ProtectedRoute>
              } />

              <Route path="/dashboard" element={
                <ProtectedRoute role="user">
                  <UserDashboard />
                </ProtectedRoute>
              } />

              <Route path="/my-bookings" element={
                <ProtectedRoute role="user">
                  <MyBookings />
                </ProtectedRoute>
              } />

              <Route path="/debug" element={<Debug />} />
              <Route path="/" element={<HomeRedirect />} />
            </Routes>
          </div>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
