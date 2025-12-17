import React from "react";
import LeadsHome from "./LeadsHome.jsx";
import "./index.css";

export default function App() {
  const demoUser = {
    name: "Joe Smith",
    company: "Joe's Epoxy",
    role: "user"
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <LeadsHome currentUser={demoUser} />
    </div>
  );
}