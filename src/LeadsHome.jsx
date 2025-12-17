// === DEMO VERSION ===
// Simplified standalone demo with localStorage persistence

import React, { useState, useMemo, useEffect } from "react";
import LeadModal from "./LeadModal.jsx";
import CalendarView from "./CalendarView.jsx";
import PhoneLookupModal from "./PhoneLookupModal.jsx";
import { mockLeads } from "./mockLeads.js";

export default function LeadsHome({ currentUser }) {
  const [leads, setLeads] = useState([]);
  const [activeTab, setActiveTab] = useState("Leads");
  const [selectedLead, setSelectedLead] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isNewLead, setIsNewLead] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showPhoneLookup, setShowPhoneLookup] = useState(false);
  const [leadSource, setLeadSource] = useState("");
  const [fromView, setFromView] = useState(null);

  const statusColors = {
    Lead: "bg-gradient-to-r from-slate-500 to-slate-600",
    "Appointment Set": "bg-gradient-to-r from-blue-600 to-blue-700",
    Sold: "bg-gradient-to-r from-emerald-600 to-emerald-700",
    "Not Sold": "bg-gradient-to-r from-red-600 to-red-700",
    Complete: "bg-gradient-to-r from-amber-500 to-amber-600",
  };

  const tabs = ["Leads", "Booked Appt", "Sold", "Not Sold", "Completed", "All", "Enter New Lead", "Calendar"];

  const formatDate = (value) => {
    if (!value) return "Not Set";
    const date = new Date(value + "T00:00:00Z");
    if (isNaN(date)) return "Not Set";
    const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(date.getUTCDate()).padStart(2, "0");
    const yyyy = date.getUTCFullYear();
    return `${mm}-${dd}-${yyyy}`;
  };

  const formatTime = (value) => {
    if (!value) return "Not Set";
    const [hour, minute] = value.split(":");
    const h = parseInt(hour, 10);
    if (isNaN(h)) return "Not Set";
    const ampm = h >= 12 ? "PM" : "AM";
    const displayHour = h % 12 || 12;
    return `${displayHour}:${minute} ${ampm}`;
  };

  const getStatusBarText = (lead) => {
    if (lead.status === "Appointment Set" && lead.apptDate && lead.apptTime) {
      return `Booked Appt - ${formatDate(lead.apptDate)} ${formatTime(lead.apptTime)}`;
    }
    if (lead.status === "Sold" && lead.installDate) {
      return `Sold - Install ${formatDate(lead.installDate)}`;
    }
    if (lead.status === "Complete") {
      return "Completed";
    }
    return lead.status;
  };

  // Load leads from localStorage - with initialization
  useEffect(() => {
    const loadLeads = () => {
      try {
        const storedLeads = localStorage.getItem('demoLeads');
        if (storedLeads) {
          const parsedLeads = JSON.parse(storedLeads);
          setLeads(parsedLeads);
          console.log(`✅ Loaded ${parsedLeads.length} leads from localStorage`);
        } else {
          // No data exists - initialize with mock data
          console.log('🔄 No data found, initializing with mock leads');
          localStorage.setItem('demoLeads', JSON.stringify(mockLeads));
          setLeads(mockLeads);
          console.log(`✅ Initialized with ${mockLeads.length} demo leads`);
        }
      } catch (err) {
        console.error("Error loading leads:", err);
        // If there's an error, just use mock data
        setLeads(mockLeads);
      } finally {
        setLoading(false);
      }
    };

    loadLeads();
  }, []);

  // Save leads to localStorage whenever they change
  useEffect(() => {
    if (!loading && leads.length > 0) {
      localStorage.setItem('demoLeads', JSON.stringify(leads));
      console.log(`💾 Saved ${leads.length} leads to localStorage`);
    }
  }, [leads, loading]);

  const counts = useMemo(() => {
    return {
      Leads: leads.filter((l) => l.status === "Lead").length,
      "Booked Appt": leads.filter((l) => l.status === "Appointment Set").length,
      Sold: leads.filter((l) => l.status === "Sold").length,
      "Not Sold": leads.filter((l) => l.status === "Not Sold").length,
      Completed: leads.filter((l) => l.status === "Complete").length,
      All: leads.length,
    };
  }, [leads]);

  const filteredLeads = useMemo(() => {
    let filtered = leads;

    if (activeTab === "Leads") filtered = leads.filter((l) => l.status === "Lead");
    else if (activeTab === "Booked Appt") filtered = leads.filter((l) => l.status === "Appointment Set");
    else if (activeTab === "Sold") filtered = leads.filter((l) => l.status === "Sold");
    else if (activeTab === "Not Sold") filtered = leads.filter((l) => l.status === "Not Sold");
    else if (activeTab === "Completed") filtered = leads.filter((l) => l.status === "Complete");
    else if (activeTab === "All") filtered = leads;

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (l) =>
          l.name.toLowerCase().includes(term) ||
          l.city.toLowerCase().includes(term) ||
          l.phone.toLowerCase().includes(term)
      );
    }

    return filtered;
  }, [leads, activeTab, searchTerm]);

  const handleNewLead = () => {
    setShowPhoneLookup(true);
  };

  const handlePhoneLookupCreateNew = (phoneNumber, source) => {
    const newLead = {
      name: "",
      email: "",
      phone: phoneNumber,
      address: "",
      city: "",
      state: "",
      zip: "",
      projectType: "",
      buyerType: "",
      companyName: "",
      estimatePrice: "",
      contractPrice: "",
      timeline: "",
      preferredContact: "Phone",
      notes: "",
      leadSource: source || "Website",
      added: new Date().toISOString().split("T")[0],
      apptDate: "",
      apptTime: "",
      installDate: "",
      installTentative: false,
      status: "Lead",
      notSoldReason: "",
    };

    setLeadSource(source || "Website");
    setIsNewLead(true);
    setFromView({ view: "home" });
    setSelectedLead(newLead);
    setShowPhoneLookup(false);
  };

  const handlePhoneLookupEditExisting = (existingLead) => {
    setLeadSource(existingLead.leadSource || "Website");
    setIsNewLead(false);
    setFromView({ view: "home" });
    setSelectedLead(existingLead);
    setShowPhoneLookup(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 pb-6">
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-emerald-600 shadow-xl sticky top-0 z-40">
        <div className="px-4 py-5 flex justify-between items-center max-w-7xl mx-auto">
          <div className="flex-1">
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">JobFlow Web App Demo</h1>
            <p className="text-lg sm:text-xl font-semibold text-white/90 mt-1 leading-tight">
              {currentUser?.company} - {currentUser?.name}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-8 gap-3 mb-6">
          {tabs.map((tab) => {
            const count = counts[tab];
            const label =
              tab === "Enter New Lead"
                ? "+ New Lead"
                : count > 0 && !["Calendar", "Enter New Lead"].includes(tab)
                ? `${tab} (${count})`
                : tab;

            const isNewLead = tab === "Enter New Lead";
            const isActive = activeTab === tab;

            return (
              <button
                key={tab}
                onClick={() => {
                  if (isNewLead) handleNewLead();
                  else setActiveTab(tab);
                }}
                className={`
                  px-4 py-3.5 rounded-xl text-base font-bold
                  transition-all duration-200 active:scale-95 touch-target shadow-md
                  ${
                    isNewLead
                      ? "bg-gradient-to-r from-emerald-600 to-emerald-700 text-white hover:from-emerald-700 hover:to-emerald-800 shadow-lg hover:shadow-xl"
                      : isActive
                      ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg ring-2 ring-blue-300"
                      : "bg-white text-gray-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-emerald-50 border border-gray-200"
                  }
                `}
              >
                {label}
              </button>
            );
          })}
        </div>

        {activeTab !== "Calendar" && (
          <div className="mb-6 animate-fade-in">
            <input
              type="text"
              placeholder="Search by name, city, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all shadow-sm"
            />
          </div>
        )}

        {loading && (
          <div className="text-center py-16">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600"></div>
            <p className="text-gray-600 mt-4 font-medium">Loading leads...</p>
          </div>
        )}

        {filteredLeads.length === 0 && !loading && activeTab !== "Calendar" && (
          <div className="text-center py-16 bg-white rounded-2xl shadow-md">
            <div className="text-gray-400 text-6xl mb-4">📋</div>
            <p className="text-gray-600 text-xl font-semibold">No leads found</p>
            <p className="text-gray-500 mt-2">Add a new lead to get started</p>
          </div>
        )}

        {activeTab === "Calendar" ? (
          <div className="animate-fade-in">
            <CalendarView
              leads={leads}
              onSelectLead={(lead, subView = "month", date = null) => {
                setFromView({ view: "calendar", subView, date });
                setSelectedLead(lead);
              }}
            />
          </div>
        ) : (
          <div className="space-y-4 animate-fade-in">
            {filteredLeads.map((lead, idx) => (
              <div
                key={idx}
                className="rounded-xl overflow-hidden bg-white shadow-md hover:shadow-xl transition-all duration-200 cursor-pointer transform hover:-translate-y-1"
                onClick={() => {
                  setFromView({ view: activeTab.toLowerCase() });
                  setSelectedLead(lead);
                }}
              >
                <div className={`${statusColors[lead.status] || "bg-slate-500"} text-white text-center py-3 px-4`}>
                  <span className="font-bold text-sm tracking-wide">{getStatusBarText(lead)}</span>
                </div>

                <div className="p-4">
                  <div className="mb-2">
                    <p className="text-base text-gray-900">
                      <span className="font-bold text-lg">{lead.name}</span>
                      {lead.buyerType && (
                        <span className="ml-2 text-sm bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full font-medium">
                          {lead.buyerType}
                        </span>
                      )}
                    </p>
                    {lead.buyerType && lead.buyerType !== "Residential" && lead.companyName && (
                      <p className="text-sm text-gray-700 font-semibold mt-1">
                        {lead.companyName}
                      </p>
                    )}
                  </div>
                  {lead.projectType && (
                    <p className="text-sm text-gray-600 mb-1">
                      <span className="font-semibold">Project:</span> {lead.projectType}
                    </p>
                  )}
                  <p className="text-sm text-gray-500">
                    <span className="font-medium">{lead.city}, {lead.state}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-12 pb-6 text-center">
        <p className="text-gray-600 text-sm">
          © {new Date().getFullYear()} <span className="font-semibold">EpoxyProfitFormula</span>. All rights reserved.
        </p>
      </div>

      {selectedLead && (
        <LeadModal
          lead={selectedLead}
          fromView={fromView}
          currentUser={currentUser}
          leadSource={leadSource}
          onClose={(context) => {
            if (context?.view === "calendar") {
              setActiveTab("Calendar");
            } else if (context?.view && context.view !== "home") {
              setActiveTab(context.view.charAt(0).toUpperCase() + context.view.slice(1));
            }
            setSelectedLead(null);
            setIsNewLead(false);
          }}
          onSave={(updatedLead) => {
            if (isNewLead) {
              setLeads((prev) => [...prev, updatedLead]);
            } else {
              setLeads((prev) =>
                prev.map((l) => (l.email === updatedLead.email ? updatedLead : l))
              );
            }
            setSelectedLead(updatedLead);
            setIsNewLead(false);
          }}
          onDelete={(leadToDelete) => {
            setLeads((prev) => prev.filter((l) => l.email !== leadToDelete.email));
            setSelectedLead(null);
          }}
        />
      )}

      {showPhoneLookup && (
        <PhoneLookupModal
          leads={leads}
          onCreateNew={handlePhoneLookupCreateNew}
          onEditExisting={handlePhoneLookupEditExisting}
          onClose={() => setShowPhoneLookup(false)}
        />
      )}
    </div>
  );
}