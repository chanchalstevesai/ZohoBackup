import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Navbar, Nav, Container, Button } from "react-bootstrap";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import logo from "../../../Images/logo.png";
import { SlidingMenu } from "./SlidingMenu ";

export const NavbarComponent = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const [navbarExpanded, setNavbarExpanded] = useState(false);
  const [role, setRole] = useState("");

  useEffect(() => {
    const userRole = localStorage.getItem("role");
    if (userRole) setRole(userRole);
  }, []);

  // Navigation handler
  const handleNavClick = useCallback(
    (path) => {
      setNavbarExpanded(false);
      navigate(path);
    },
    [navigate],
  );

  const handleLogout = useCallback(() => {
    toast.dismiss();
    toast.error("Logged Out...");
    localStorage.removeItem("token");
    setNavbarExpanded(false);
    setTimeout(() => {
      navigate("/login");
      setTimeout(() => window.location.reload(), 100);
    }, 1000);
  }, [navigate]);


  const navItems = useMemo(() => {
    const items = [
      {
        path: "/dashboard",
        label: "Home",
        icon: "bi-house-door-fill",
        color: "text-primary",
        show: true,
      },
      {
        path: "/RecordTouch",
        label: "Record Touch",
        icon: "bi-record-circle-fill",
        color: "text-success",
        show: true,
      },
      {
        path: "/ApprovedList",
        label: "Approved",
        icon: "bi-check-circle-fill",
        color: "text-success",
        show: true,
      },
      {
        path: "/NotApprovelist",
        label: "Disqualified",
        icon: "bi-x-circle-fill",
        color: "text-danger",
        show: true,
      },
      {
        path: "/Punch",
        label: "Punch Time",
        icon: "bi-clock-fill",
        color: "text-danger",
        show: role === "member",
      },
      {
        path: "/GuardPriceList",
        label: "Guard Price",
        icon: "bi-shield-lock-fill",
        color: "text-primary",
        show: role === "admin",
      },
    ];
    return items.filter((item) => item.show);
  }, [role]);

  // Mobile menu items
  const mobileItems = useMemo(() => {
    const items = [
      {
        path: "/signup",
        label: "Add Member",
        icon: "bi-person-plus-fill",
        show: role === "admin",
      },
      {
        path: "/Reset_password",
        label: "Reset Password",
        icon: "bi-key-fill",
        show: true,
      },
      {
        path: "/member-activity",
        label: "Member Activity",
        icon: "bi-people-fill",
        show: role === "admin",
      },
      {
        path: "/Member-Time",
        label: "Member Time",
        icon: "bi-people-fill",
        show: role === "admin",
      },
      {
        path: "/auto-assignment",
        label: "Auto Assignment",
        icon: "bi-arrow-repeat",
        show: true,
      },
      {
        path: "/guard-shift-work",
        label: "Guard Shift Form",
        icon: "bi-clock-history",
        show: true,
      },
      {
        path: "/guard-swift-work-list",
        label: "Guard Shift Entries",
        icon: "bi-clock-history",
        show: true,
      },
      {
        path: "/token-generator",
        label: "Token Generator",
        icon: "bi-shield-lock",
        show: role === "admin",
      },
    ];
    return items.filter((item) => item.show);
  }, [role]);

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} />
      <Navbar
        expand="lg"
        bg="light"
        sticky="top"
        className="shadow-sm py-2"
        expanded={navbarExpanded}
        onToggle={setNavbarExpanded}
      >
        <Container>
          <div className="d-flex align-items-center gap-2">
            <SlidingMenu />
          </div>

          <Navbar.Brand className="d-flex align-items-center">
            <img
              src={logo}
              alt="Logo"
              style={{ width: "140px" }}
              className="me-2"
            />
          </Navbar.Brand>

          <Navbar.Toggle aria-controls="main-navbar-nav" />

          <Navbar.Collapse
            id="main-navbar-nav"
            className="justify-content-between"
          >
            <Nav className="mx-auto text-center w-100">
              
              {role && (
                <div className="d-block d-lg-none text-center">
                  <div className="mb-2 px-4 py-2 bg-[#198754] text-white rounded-full text-sm font-semibold inline-flex items-center gap-2 shadow-md">
                    <i className="bi bi-person-circle"></i>
                    <span className="capitalize">{role}</span>
                  </div>
                </div>
              )}

              {navItems.map((item) => (
                <Nav.Link
                  key={item.path}
                  as={Link}
                  to={item.path}
                  onClick={() => handleNavClick(item.path)}
                  className={`nav-item mx-2 fw-semibold ${
                    location.pathname === item.path ? item.color : "text-dark"
                  }`}
                >
                  <i className={`bi ${item.icon} me-1`}></i> {item.label}
                </Nav.Link>
              ))}

              {/* Mobile Menu Items */}
              <div className="d-block d-lg-none">
                {mobileItems.map((item) => (
                  <Nav.Link
                    key={item.path}
                    as={Link}
                    to={item.path}
                    onClick={() => handleNavClick(item.path)}
                    className={`nav-item mx-2 fw-semibold ${
                      location.pathname === item.path
                        ? "text-primary"
                        : "text-dark"
                    }`}
                  >
                    <i className={`bi ${item.icon} me-1`}></i> {item.label}
                  </Nav.Link>
                ))}
              </div>
            </Nav>

        
            <Nav className="ms-auto d-flex align-items-center">
              <Button
                variant="outline-danger"
                className="fw-semibold rounded-pill px-3 py-1 d-flex align-items-center"
                onClick={handleLogout}
                size="sm"
              >
                <i className="bi bi-box-arrow-right me-1"></i>
                <span>Logout</span>
              </Button>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </>
  );
};
