import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup"; // Keeping old one just in case, or we can replace
import SignupWizard from "./pages/SignupWizard";
import CreateRide from "./pages/driver/CreateRide";
// import MyRides from "./pages/driver/MyRides"; // Replaced by global MyRides
import MyRides from "./pages/MyRides";
import SearchRides from "./pages/rider/SearchRides";
import RideDetails from "./pages/rider/RideDetails";
import RoleSelection from "./pages/RoleSelection";
import CompleteProfile from "./pages/CompleteProfile";
import AdminDashboard from "./pages/AdminDashboard";
import { Toaster } from "sonner";

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role && user.role !== 'ADMIN') return <Navigate to="/" />;
  return children;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <Navbar />
          <div className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />

              {/* New Signup Flow */}
              <Route path="/signup" element={<SignupWizard />} />

              {/* Admin Route */}
              <Route path="/admin" element={
                <ProtectedRoute role="ADMIN">
                  <AdminDashboard />
                </ProtectedRoute>
              } />

              <Route path="/role-selection" element={<RoleSelection />} />
              <Route path="/complete-profile" element={<CompleteProfile />} />

              {/* Driver Routes */}
              <Route path="/create-ride" element={
                <ProtectedRoute role="DRIVER">
                  <CreateRide />
                </ProtectedRoute>
              } />

              {/* My Rides - Accessible to both Driver and Rider */}
              <Route path="/my-rides" element={
                <ProtectedRoute>
                  <MyRides />
                </ProtectedRoute>
              } />

              {/* Rider Routes */}
              <Route path="/search" element={<SearchRides />} />
              <Route path="/rides/:id" element={<RideDetails />} />
            </Routes>
          </div>
          <Footer />
          <Toaster />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
