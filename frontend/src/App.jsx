
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import NewBooking from "./pages/NewBooking";
import Bookings from "./pages/Bookings";
import Customers from "./pages/Customers";
import Reports from "./pages/Reports";

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";

import "./App.css";
import "./index.css";

function MainLayout() {
  return (
    <div className="app-layout">
      <Sidebar />

      <div className="main-section">
        <Navbar />

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route element={<MainLayout />}>
          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/new-booking"
            element={<NewBooking />}
          />

          <Route
            path="/bookings"
            element={<Bookings />}
          />

          <Route
            path="/customers"
            element={<Customers />}
          />

          <Route
            path="/reports"
            element={<Reports />}
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
