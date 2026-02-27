
import React, { useEffect, useRef, useState } from "react";
import { Navbar, Nav, Container, Button } from "react-bootstrap";
import { Link, useLocation, useNavigate } from "react-router-dom";
import logo from "../../../Images/logo.png";
import { useDispatch } from "react-redux";
import { ApprovedList } from "../../Networking/APIs/ApprovedApi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { guardPriceList } from "../../Networking/APIs/GuardPriceApi";
import { SlidingMenu } from "./SlidingMenu ";

export const NavbarComponent = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [navbarExpanded, setNavbarExpanded] = useState(false); // Add this state
  const menuRef = useRef(null);
  const [role, setRole] = useState("");

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const userRole = localStorage.getItem("role");
    if (userRole) {
      setRole(userRole);
    }
  }, []);

  // Function to handle navigation and close navbar
  const handleNavClick = (path, onClickHandler) => {
    if (onClickHandler) {
      onClickHandler();
    }
    setNavbarExpanded(false); // Close the navbar
    navigate(path);
  };

  const handleApprovelist = () => {
    /* no-op */
  };

  const handleRecordTouchlist = () => {
    /* no-op */
  };

  const handleGuardPricelist = () => {
    // dispatch(guardPriceList());
  };

  const handleLogout = () => {
    toast.dismiss();
    toast.error("Logged Out...");
    localStorage.removeItem("token");
    setNavbarExpanded(false); // Close navbar on logout
    setTimeout(() => {
      navigate("/login");
      setTimeout(() => {
        window.location.reload();
      }, 100);
    }, 1000);
  };

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} />
      <Navbar 
        expand="lg" 
        bg="light" 
        sticky="top" 
        className="shadow-sm py-2"
        expanded={navbarExpanded} // Control expanded state
        onToggle={setNavbarExpanded} // Update state when toggled
      >
        <Container>
          <SlidingMenu />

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
            <Nav className="mx-auto text-center">
              <Nav.Link
                as={Link}
                to="/dashboard"
                onClick={() => handleNavClick("/dashboard")}
                className={`nav-item mx-2 fw-semibold ${
                  location.pathname === "/dashboard"
                    ? "text-primary"
                    : "text-dark"
                }`}
              >
                <i className="bi bi-house-door-fill me-1"></i> Home
              </Nav.Link>

              <Nav.Link
                as={Link}
                to="/RecordTouch"
                onClick={() => handleNavClick("/RecordTouch", handleRecordTouchlist)}
                className={`nav-item mx-2 fw-semibold ${
                  location.pathname === "/RecordTouch"
                    ? "text-success"
                    : "text-dark"
                }`}
              >
                <i className="bi bi-record-circle-fill me-1"></i> Record Touch
              </Nav.Link>

              <Nav.Link
                as={Link}
                to="/ApprovedList"
                onClick={() => handleNavClick("/ApprovedList", handleApprovelist)}
                className={`nav-item mx-2 fw-semibold ${
                  location.pathname === "/ApprovedList"
                    ? "text-success"
                    : "text-dark"
                }`}
              >
                <i className="bi bi-check-circle-fill me-1"></i> Approved
              </Nav.Link>

              <Nav.Link
                as={Link}
                to="/NotApprovelist"
                onClick={() => handleNavClick("/NotApprovelist")}
                className={`nav-item mx-2 fw-semibold ${
                  location.pathname === "/NotApprovelist"
                    ? "text-danger"
                    : "text-dark"
                }`}
              >
                <i className="bi bi-x-circle-fill me-1"></i> Disqualified
              </Nav.Link>
              
              {role === "member" && (
                <Nav.Link
                  as={Link}
                  to="/Punch"
                  onClick={() => handleNavClick("/Punch")}
                  className={`nav-item mx-2 fw-semibold ${
                    location.pathname === "/Punch" ? "text-danger" : "text-dark"
                  }`}
                >
                  <i className="bi bi-clock-fill me-1"></i> Punch Time
                </Nav.Link>
              )}

              {role === "admin" && (
                <Nav.Link
                  as={Link}
                  to="/GuardPriceList"
                  onClick={() => handleNavClick("/GuardPriceList", handleGuardPricelist)}
                  className={`nav-item mx-2 fw-semibold ${
                    location.pathname === "/GuardPriceList"
                      ? "text-primary"
                      : "text-dark"
                  }`}
                >
                  <i className="bi bi-shield-lock-fill me-1"></i> Guard Price
                </Nav.Link>
              )}

              <div className="d-block d-lg-none">
                {role === "admin" && (
                  <Nav.Link
                    as={Link}
                    to="/signup"
                    onClick={() => handleNavClick("/signup")}
                    className={`nav-item mx-2 fw-semibold ${
                      location.pathname === "/signup"
                        ? "text-primary"
                        : "text-dark"
                    }`}
                  >
                    <i className="bi bi-person-plus-fill me-1"></i> Add Member
                  </Nav.Link>
                )}
                
                <Nav.Link
                  as={Link}
                  to="/Reset_password"
                  onClick={() => handleNavClick("/Reset_password")}
                  className={`nav-item mx-2 fw-semibold ${
                    location.pathname === "/Reset_password"
                      ? "text-primary"
                      : "text-dark"
                  }`}
                >
                  <i className="bi bi-key-fill me-1"></i> Reset Password
                </Nav.Link>
                
                {role === "admin" && (
                  <Nav.Link
                    as={Link}
                    to="/member-activity"
                    onClick={() => handleNavClick("/member-activity")}
                    className={`nav-item mx-2 fw-semibold ${
                      location.pathname === "/member-activity"
                        ? "text-primary"
                        : "text-dark"
                    }`}
                  >
                    <i className="bi bi-people-fill me-1"></i> Member Activity
                  </Nav.Link>
                )}
                
                {role === "admin" && (
                  <Nav.Link
                    as={Link}
                    to="/Member-Time"
                    onClick={() => handleNavClick("/Member-Time")}
                    className={`nav-item mx-2 fw-semibold ${
                      location.pathname === "/Member-Time"
                        ? "text-primary"
                        : "text-dark"
                    }`}
                  >
                    <i className="bi bi-people-fill me-1"></i> Member Time
                  </Nav.Link>
                )}
                
                {role === "admin" && (
                  <Nav.Link
                    as={Link}
                    to="/token-generator"
                    onClick={() => handleNavClick("/token-generator")}
                    className={`nav-item mx-2 fw-semibold ${
                      location.pathname === "/token-generator"
                        ? "text-primary"
                        : "text-dark"
                    }`}
                  >
                    <i className="bi bi-shield-lock me-1"></i> Token Generator
                  </Nav.Link>
                )}
                
                <Nav.Link
                  as={Link}
                  to="/auto-assignment"
                  onClick={() => handleNavClick("/auto-assignment")}
                  className={`nav-item mx-2 fw-semibold ${
                    location.pathname === "/auto-assignment"
                      ? "text-primary"
                      : "text-dark"
                  }`}
                >
                  {/* <i className="bi bi-shield-lock me-1"></i> Auto Assignment */}
          
                  <i className="bi bi-arrow-repeat me-1"></i> Auto Assignment

                </Nav.Link>

                <Nav.Link
                  as={Link}
                  to="/guard-shift-work"
                  onClick={() => handleNavClick("/guard-shift-work")}
                  className={`nav-item mx-2 fw-semibold ${
                    location.pathname === "/guard-shift-work"
                      ? "text-primary"
                      : "text-dark"
                  }`}
                >
                  <i className="bi bi-clock-history me-1"></i>Guard Shift Form
                </Nav.Link>

                <Nav.Link
                  as={Link}
                  to="/guard-swift-work-list"
                  onClick={() => handleNavClick("/guard-swift-work-list")}
                  className={`nav-item mx-2 fw-semibold ${
                    location.pathname === "/guard-swift-work-list"
                      ? "text-primary"
                      : "text-dark"
                  }`}
                >
                  <i className="bi bi-clock-history me-1"></i>Guard Shift
                  Entries
                </Nav.Link>
              </div>
            </Nav>

            <Nav className="text-end">
              <Button
                variant="outline-danger"
                className="fw-semibold rounded-pill px-3 py-1"
                onClick={handleLogout}
              >
                <i className="bi bi-box-arrow-right me-1"></i> Logout
              </Button>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </>
  );
};
