import { useState } from "react";
import { Layout } from "./components/Layout";
import { Login } from "./components/Login";
import { Dashboard } from "./components/Dashboard";
import { Products } from "./components/Products";
import { Sales } from "./components/Sales";
import { Customers } from "./components/Customers";
import { CustomerStore } from "./components/CustomerStore";

type AppMode = "store" | "admin-login" | "admin";

export default function App() {
  const [mode, setMode] = useState<AppMode>("store");
  const [userRole, setUserRole] = useState<string>("Admin");
  const [userName, setUserName] = useState<string>("");
  const [currentPage, setCurrentPage] = useState("dashboard");

  const handleAdminLogin = (role: string) => {
    setUserRole(role);
    setUserName(role === "Admin" ? "Admin User" : "Staff User");
    setMode("admin");
  };

  const handleLogout = () => {
    setMode("store");
    setCurrentPage("dashboard");
    setUserName("");
  };

  // Customer storefront — default landing page
  if (mode === "store") {
    return (
      <CustomerStore
        onLoginClick={() => setMode("admin-login")}
        isLoggedIn={false}
        onLogout={handleLogout}
      />
    );
  }

  // Admin login page
  if (mode === "admin-login") {
    return <Login onLogin={handleAdminLogin} onBack={() => setMode("store")} />;
  }

  // Admin panel
  const renderPage = () => {
    switch (currentPage) {
      case "dashboard": return <Dashboard />;
      case "products": return <Products />;
      case "sales": return <Sales />;
      case "customers": return <Customers />;
      case "suppliers":
        return (
          <div className="text-center py-12">
            <h2 className="mb-2">จัดการซัพพลายเออร์</h2>
            <p className="text-muted-foreground">หน้านี้อยู่ระหว่างการพัฒนา</p>
          </div>
        );
      case "stock-alert":
        return (
          <div className="text-center py-12">
            <h2 className="mb-2">แจ้งเตือนสต็อก</h2>
            <p className="text-muted-foreground">หน้านี้อยู่ระหว่างการพัฒนา</p>
          </div>
        );
      default: return <Dashboard />;
    }
  };

  return (
    <Layout
      currentPage={currentPage}
      onNavigate={setCurrentPage}
      onLogout={handleLogout}
      userRole={userRole}
    >
      {renderPage()}
    </Layout>
  );
}
