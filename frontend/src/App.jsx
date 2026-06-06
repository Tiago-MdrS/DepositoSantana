import React, { useState } from "react";
import { Sidebar } from "./components/Sidebar";

import { Dashboard } from "./pages/Dashboard";
import { Sales } from "./pages/Sales";
import { Inventory } from "./pages/Inventory";
import { Reports } from "./pages/Reports";
import { Settings } from "./pages/Settings";

import { DonoLogin } from "./pages/DonoLogin";
import { DonoDashboard } from "./pages/DonoDashboard";
import "./index.css";
function App() {
  const [activePage, setActivePage] = useState("sales");

  const renderPage = () => {
    switch (activePage) {
      case "sales":
        return <Sales setActivePage={setActivePage} />;

      case "inventory":
        return <Inventory />;

      case "reports":
        return <Reports />;

      case "dashboard":
        return <Dashboard />;

      case "settings":
        return <Settings setActivePage={setActivePage} />;

      case "dono-login":
        return <DonoLogin setActivePage={setActivePage} />;

      case "dono-dashboard":
        return <DonoDashboard setActivePage={setActivePage} />;

        

      default:
        return <Sales setActivePage={setActivePage} />;
    }
  };

  const isDonoPage =
    activePage === "dono-login" || activePage === "dono-dashboard";

  if (isDonoPage) {
    return renderPage();
  }

  return (
    <div className="bg-white text-gray-900 h-screen flex overflow-hidden">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />

      <main className="flex-1 overflow-auto bg-white">
        <div className="p-8 max-w-7xl mx-auto">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}

export default App;