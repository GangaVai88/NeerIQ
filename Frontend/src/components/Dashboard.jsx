import { useState, useEffect, useMemo } from "react";
import logo from "../assets/logo.png";
import { DEMO_PROFILES } from "../data/demoProfiles";
import SensorView from "./SensorView";
import s from "./dashboard.module.css";

function Dashboard({
  isLoggedIn,
  demoProfile,
  onDemoLogin,
  onLogout,
  onGoToLogin,
  onGoToRegister,
}) {
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState("sensing");
  const [isSensingExpanded, setIsSensingExpanded] = useState(true);
  const [activeArea, setActiveArea] = useState("household"); // household | Kitchen | Bathroom | Garden | Overhead Tank
  const [showNotifications, setShowNotifications] = useState(false);

  // ── Dynamic notifications for demo profiles ──
  const notifications = useMemo(() => {
    if (demoProfile === "ragini") {
      return [
        {
          id: "ragini-ph-alert",
          date: "Friday, October 23",
          badge: "Critical Alert",
          targetArea: "Kitchen",
          textBefore: "Your pH levels are dangerously Low today, click here for ",
          textAfter: ".",
        },
      ];
    }
    if (demoProfile === "rohan") {
      return [
        {
          id: "rohan-tds-alert",
          date: "Wednesday, October 21",
          badge: "Critical Alert",
          targetArea: "Bathroom",
          textBefore: "Your TDS levels are dangerously High today, click here for ",
          textAfter: ".",
        },
      ];
    }
    return [];
  }, [demoProfile]);

  // ── Fetch real profile (only when logged in via backend, not demo) ──
  useEffect(() => {
    const fetchProfile = async () => {
      if (!isLoggedIn || demoProfile) return;
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/dashboard/profile`,
          { method: "GET", credentials: "include" }
        );
        const data = await response.json();
        if (!response.ok) {
          if (response.status === 401 || response.status === 403) onLogout();
          return;
        }
        setProfile(data.profile);
      } catch (error) {
        console.error("Failed to fetch profile:", error);
      }
    };
    fetchProfile();
  }, [isLoggedIn, demoProfile, onLogout]);

  // ── Resolve display profile ──
  const displayProfile = demoProfile
    ? DEMO_PROFILES[demoProfile]
    : profile;

  const initials = displayProfile?.username
    ? displayProfile.username.slice(0, 2).toUpperCase()
    : "U";

  // ── Sidebar items ──
  const sidebarItems = [
    { id: "sensing", label: "Sensing and monitoring", expandable: true },
    { id: "ai", label: "AI intelligence" },
    { id: "accountability", label: "Accountability engine" },
    { id: "behavioural", label: "Behavioural Engine" },
    { id: "help", label: "Help and Support" },
  ];

  const sensorLocations = [
    { id: "X7B9A2", location: "Kitchen" },
    { id: "M4Q1L8", location: "Bathroom" },
    { id: "T9V3C4", location: "Garden" },
    { id: "W2F8N5", location: "Overhead Tank" },
  ];

  const handleTabClick = (itemId) => {
    setActiveTab(itemId);
    if (itemId === "sensing") {
      setIsSensingExpanded((prev) => !prev);
      setActiveArea("household"); // reset to household view
    }
  };

  const handleSensorClick = (location) => {
    setActiveArea(location);
    setActiveTab("sensing");
  };

  // ── Notification redirect handlers ──
  const handleReportRedirect = (targetArea) => {
    setActiveTab("sensing");
    setIsSensingExpanded(true);
    setActiveArea(targetArea);
    setShowNotifications(false);
  };

  const handleHelpRedirect = () => {
    setActiveTab("help");
    setShowNotifications(false);
  };

  // ── Render ──
  return (
    <div className={s.dashPage}>
      {/* ── Navbar (Sticky) ── */}
      <nav className={s.navbar}>
        <div className={s.navBrand}>
          <span style={{ fontSize: "1.4rem", fontWeight: "bold", color: "#fff", letterSpacing: "1px" }}>
            Neer<span style={{ color: "var(--dash-accent)" }}>IQ</span>
          </span>
        </div>

        {/* Search bar */}
        <div className={s.searchContainer}>
          <svg className={s.searchIcon} xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
            <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
          </svg>
          <input type="text" className={s.searchInput} placeholder="Search..." />
        </div>

        <div className={s.navActions}>
          {/* Notification bell */}
          <button
            type="button"
            className={s.notificationBtn}
            onClick={() => setShowNotifications(true)}
            aria-label="View notifications"
            title="Notifications"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
              <path d="M8 16a2 2 0 0 0 2-2H6a2 2 0 0 0 2 2m.995-14.901a1 1 0 1 0-1.99 0A5 5 0 0 0 3 6c0 1.098-.5 6-2 7h14c-1.5-1-2-5.902-2-7 0-2.42-1.72-4.44-4.005-4.901" />
            </svg>
            {notifications.length > 0 && <span className={s.notifBadgeDot} />}
          </button>

          {isLoggedIn ? (
            <div className={s.navProfile}>
              <div className={s.navAvatar}>{initials}</div>
              {displayProfile && (
                <span className={s.navUsername}>{displayProfile.username}</span>
              )}
              <button type="button" className={s.btnNav} onClick={onLogout}>
                Log Out
              </button>
            </div>
          ) : (
            <>
              <button type="button" className={s.btnNav} onClick={onGoToLogin}>
                Login
              </button>
              <button type="button" className={s.btnPrimary} onClick={onGoToRegister}>
                Register
              </button>
            </>
          )}
        </div>
      </nav>

      {/* ── Notification Modal ── */}
      {showNotifications && (
        <div className={s.modalOverlay} onClick={() => setShowNotifications(false)}>
          <div className={s.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={s.modalHeader}>
              <h3>Notifications &amp; Alerts</h3>
              <button
                type="button"
                className={s.modalClose}
                onClick={() => setShowNotifications(false)}
                aria-label="Close notifications"
              >
                ✕
              </button>
            </div>
            <div className={s.modalBody}>
              {notifications.length === 0 ? (
                <div className={s.emptyNotifications}>
                  <div className={s.zeroNotificationCircle}>0</div>
                  <p className={s.noNotifText}>No notifications</p>
                  <p className={s.noNotifSub}>
                    Currently there are no alerts or warnings.
                  </p>
                </div>
              ) : (
                <ul className={s.notifList}>
                  {notifications.map((notif) => (
                    <li key={notif.id} className={s.notifItem}>
                      <div className={s.notifHeaderRow}>
                        <span className={s.notifBadgeTag}>{notif.badge}</span>
                        <span className={s.notifDate}>{notif.date}</span>
                      </div>
                      <p className={s.notifText}>
                        {notif.textBefore}
                        <button
                          type="button"
                          className={s.notifLink}
                          onClick={() => handleReportRedirect(notif.targetArea)}
                        >
                          report
                        </button>
                        {" or "}
                        <button
                          type="button"
                          className={s.notifLink}
                          onClick={handleHelpRedirect}
                        >
                          help
                        </button>
                        {notif.textAfter}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Dashboard Body ── */}
      <div className={s.dashBody}>
        {/* Sidebar (Sticky) */}
        <aside className={s.sidebar}>
          {/* Logo */}
          <div style={{ padding: "16px", display: "flex", justifyContent: "center", marginBottom: "8px" }}>
            <img src={logo} alt="NeerIQ Logo" style={{ maxWidth: "140px", height: "auto" }} />
          </div>

          {/* Demo profile picker (only when NOT logged in) */}
          {!isLoggedIn && (
            <div className={s.demoSection}>
              <span className={s.demoLabel}>Demo Profiles</span>
              {Object.entries(DEMO_PROFILES).map(([key, p]) => (
                <button
                  key={key}
                  type="button"
                  className={s.demoBtn}
                  onClick={() => onDemoLogin(key)}
                >
                  <span className={s.demoAvatar}>{p.username.slice(0, 2).toUpperCase()}</span>
                  <span>{p.username}</span>
                </button>
              ))}
            </div>
          )}

          {/* Sidebar tabs */}
          {sidebarItems.map((item) => (
            <div key={item.id} className={s.sidebarItemWrapper}>
              <div
                className={`${s.sidebarItem} ${activeTab === item.id ? s.active : ""}`}
                onClick={() => handleTabClick(item.id)}
              >
                <div className={s.sidebarItemHeader}>
                  <span>{item.label}</span>
                  {item.expandable && (
                    <span className={`${s.chevronIcon} ${isSensingExpanded ? s.chevronRotated : ""}`}>
                      ▼
                    </span>
                  )}
                </div>
              </div>

              {/* Expanding sensor locations */}
              {item.expandable && isSensingExpanded && (
                <div className={s.sidebarSensorList}>
                  {/* Whole household option */}
                  <div
                    className={`${s.sidebarSensorItem} ${activeArea === "household" ? s.sidebarSensorActive : ""}`}
                    onClick={() => handleSensorClick("household")}
                    style={{ cursor: "pointer" }}
                  >
                    <span className={s.sidebarSensorLocation}>🏠 Whole Household</span>
                  </div>
                  {sensorLocations.map((sensor) => (
                    <div
                      key={sensor.id}
                      className={`${s.sidebarSensorItem} ${activeArea === sensor.location ? s.sidebarSensorActive : ""}`}
                      onClick={() => handleSensorClick(sensor.location)}
                      style={{ cursor: "pointer" }}
                    >
                      <span className={s.sidebarSensorLocation}>{sensor.location}</span>
                      <span className={s.sidebarSensorBadge}>{sensor.id}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </aside>

        {/* Main Screen (Scrollable) */}
        <main className={s.mainScreen}>
          {activeTab === "sensing" && isLoggedIn ? (
            <SensorView
              profileKey={demoProfile || null}
              activeArea={activeArea === "household" ? null : activeArea}
              deviceId={
                !demoProfile && activeArea !== "household"
                  ? sensorLocations.find((loc) => loc.location === activeArea)?.id || null
                  : null
              }
              onAuthError={onLogout}
            />
          ) : activeTab === "help" ? (
            <div className={s.helpContainer}>
              <div className={s.helpHeader}>
                <h2 className={s.helpTitle}>Help &amp; Support Center</h2>
                <p className={s.helpSubtitle}>24/7 Water Intelligence Technical Support &amp; Emergency Assistance</p>
              </div>

              {demoProfile && (
                <div className={s.helpAlertBanner}>
                  <span className={s.helpAlertIcon}>⚠️</span>
                  <div>
                    <div className={s.helpAlertTitle}>
                      Active Advisory for {displayProfile?.username}
                    </div>
                    <div className={s.helpAlertDesc}>
                      {demoProfile === "ragini"
                        ? "Kitchen sensor reported critical pH dip (< 5.0). Neutralization and carbon filter inspection recommended."
                        : "Bathroom sensor reported elevated TDS (> 600 ppm). RO membrane inspection and water hardness check advised."}
                    </div>
                  </div>
                </div>
              )}

              <div className={s.helpGrid}>
                <div className={s.helpCard}>
                  <h3 className={s.helpCardTitle}>📞 Emergency Helpline</h3>
                  <p className={s.helpCardText}>For immediate contamination alerts, burst pipes, or severe water quality anomalies.</p>
                  <div className={s.helpContactItem}>
                    <span>Toll-Free Helpline</span>
                    <span className={s.helpContactBadge}>1800-NEER-911</span>
                  </div>
                  <div className={s.helpContactItem}>
                    <span>Support Desk</span>
                    <span className={s.helpContactBadge}>support@neeriq.org</span>
                  </div>
                  <button
                    type="button"
                    className={s.helpBtnAction}
                    onClick={() => alert("Emergency helpline triggered. A water specialist will call your registered contact.")}
                  >
                    Call Emergency Response
                  </button>
                </div>

                <div className={s.helpCard}>
                  <h3 className={s.helpCardTitle}>🔧 Technician Dispatch</h3>
                  <p className={s.helpCardText}>Request an on-site technician to inspect household plumbing, replace sensor nodes, or service filtration filters.</p>
                  <div className={s.helpContactItem}>
                    <span>Next Available Slot</span>
                    <span className={s.helpContactBadge}>Today, within 2 hrs</span>
                  </div>
                  <div className={s.helpContactItem}>
                    <span>Diagnostic Fee</span>
                    <span className={s.helpContactBadge}>Free (Under Warranty)</span>
                  </div>
                  <button
                    type="button"
                    className={s.helpBtnAction}
                    onClick={() => alert("Technician request registered! Our nearest engineer will contact you shortly.")}
                  >
                    Request Home Visit
                  </button>
                </div>

                <div className={s.helpCard}>
                  <h3 className={s.helpCardTitle}>📖 Water Parameter Safety Guide</h3>
                  <p className={s.helpCardText}>Recommended standard ranges according to WHO and BIS water potability norms:</p>
                  <div className={s.helpContactItem}>
                    <span>pH Range</span>
                    <span className={s.helpContactBadge}>6.5 – 8.5</span>
                  </div>
                  <div className={s.helpContactItem}>
                    <span>Safe TDS</span>
                    <span className={s.helpContactBadge}>&lt; 300 ppm (Excellent)</span>
                  </div>
                  <div className={s.helpContactItem}>
                    <span>Turbidity</span>
                    <span className={s.helpContactBadge}>&lt; 5 NTU</span>
                  </div>
                </div>

                <div className={s.helpCard}>
                  <h3 className={s.helpCardTitle}>🔄 Sensor Recalibration</h3>
                  <p className={s.helpCardText}>Experiencing erratic readings or zero flow? Perform remote sensor ping and zero-point calibration.</p>
                  <div className={s.helpContactItem}>
                    <span>Connected Nodes</span>
                    <span className={s.helpContactBadge}>4 / 4 Active</span>
                  </div>
                  <button
                    type="button"
                    className={s.helpBtnAction}
                    onClick={() => alert("All 4 IoT sensor nodes pinged successfully. Calibration baseline refreshed.")}
                  >
                    Run IoT Diagnostics
                  </button>
                </div>
              </div>
            </div>
          ) : activeTab === "sensing" && !isLoggedIn ? (
            <div className={s.mainPlaceholder}>
              <p>Please log in or select a demo profile to view sensor data.</p>
            </div>
          ) : (
            <div className={s.mainPlaceholder}>
              <p>{sidebarItems.find(i => i.id === activeTab)?.label} section coming soon.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
