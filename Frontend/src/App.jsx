import { useState } from "react";
import Login from "./components/Login";
import Register from "./components/Register";
import Dashboard from "./components/Dashboard";

function App() {
  const [view, setView] = useState("dashboard");
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem("isLoggedIn") === "true";
  });
  // demoProfile: null | "rohan" | "ragini"
  const [demoProfile, setDemoProfile] = useState(() => {
    return localStorage.getItem("demoProfile") || null;
  });

  const handleLoginSuccess = () => {
    localStorage.setItem("isLoggedIn", "true");
    localStorage.removeItem("demoProfile");
    setDemoProfile(null);
    setIsLoggedIn(true);
    setView("dashboard");
  };

  const handleDemoLogin = (profileKey) => {
    localStorage.setItem("isLoggedIn", "true");
    localStorage.setItem("demoProfile", profileKey);
    setDemoProfile(profileKey);
    setIsLoggedIn(true);
    setView("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("demoProfile");
    setDemoProfile(null);
    setIsLoggedIn(false);
    setView("dashboard");
  };

  return (
    <div>
      {view === "login" && (
        <Login
          onLoginSuccess={handleLoginSuccess}
          onGoToRegister={() => setView("register")}
          onGoToDashboard={() => setView("dashboard")}
        />
      )}

      {view === "register" && (
        <Register 
          onGoToLogin={() => setView("login")} 
          onGoToDashboard={() => setView("dashboard")}
        />
      )}

      {view === "dashboard" && (
        <Dashboard 
          isLoggedIn={isLoggedIn}
          demoProfile={demoProfile}
          onDemoLogin={handleDemoLogin}
          onLogout={handleLogout} 
          onGoToLogin={() => setView("login")}
          onGoToRegister={() => setView("register")}
        />
      )}
    </div>
  );
}

export default App;
