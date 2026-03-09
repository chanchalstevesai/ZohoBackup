import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router-dom";
import Loader from "../../../Component/Loader";
import {
  GetuserDetail,
  NotesDetailSubmit,
} from "../../../Networking/APIs/UserGetDetails";
import PassportUploadForm from "../../../PassportForm";
import { Button, Modal } from "react-bootstrap";
import CallAction from "../../UserDetail/CallAction";
import { deletebadge } from "../../../Networking/APIs/deletebadge";
import { toast } from "react-toastify";
import { useParams } from "react-router-dom";
import { IoArrowBack } from "react-icons/io5";

export const ApprovedView = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.userListSlice);
  const navigate = useNavigate();
  const [showBadgeModal, setShowBadgeModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [show, setShow] = useState(false);
  const [note, setNote] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const downloadBadge = () => {
    if (!userData?.guard_badge) return;

    const link = document.createElement("a");
    link.href = userData.guard_badge;
    link.download = userData.first_name + ".png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const deleteBadge = async (id) => {
    try {
      setLoading(true);
      const res = await dispatch(deletebadge(id)).unwrap();
      toast.success("Badge deleted successfully!");

      if (res) {
        await fetchData();
      }
    } catch (error) {
      console.error("Error deleting badge:", error);
      toast.error("Failed to delete badge.");
    } finally {
      setLoading(false);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      await dispatch(GetuserDetail({ id }));
    } catch (error) {
      console.error("Error fetching user details:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleBadgeCreated = () => {
    fetchData();
    setShowBadgeModal(false);
  };

  const navType = useNavigationType();

  useEffect(() => {
    if (navType === "POP") {
      //console.log("Navigated back");
    }
  }, [navType]);

  useEffect(() => {
    fetchData();
  }, [dispatch, id]);

  useEffect(() => {
    if (userData?.notes) {
      setNote(userData.notes);
    }
  }, [userData]);

  const handleSaveNote = async () => {
    if (!note.trim()) {
      toast.warning("Note cannot be empty.");
      return;
    }
    setSavingNote(true);
    try {
      const payload = { id: userData.id, notes: note };
      await dispatch(NotesDetailSubmit(payload)).unwrap();
      await fetchData();
      toast.success("Note saved.");
    } catch (err) {
      toast.error(err.message || "Error saving note.");
    } finally {
      setSavingNote(false);
    }
  };

  // Shared resume preview utilities
  const inferMimeType = (nameOrUrl) => {
    if (!nameOrUrl) return null;
    let lower = nameOrUrl.toLowerCase();
    try {
      const parsed = new URL(nameOrUrl);
      lower = parsed.pathname.toLowerCase();
    } catch {
      lower = lower.split("?")[0].split("#")[0];
    }
    if (lower.endsWith(".pdf")) return "application/pdf";
    if (lower.endsWith(".png")) return "image/png";
    if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
    if (lower.endsWith(".docx"))
      return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    if (lower.endsWith(".doc")) return "application/msword";
    if (lower.endsWith(".rtf")) return "application/rtf";
    if (lower.endsWith(".txt")) return "text/plain";
    if (lower.endsWith(".html") || lower.endsWith(".htm")) return "text/html";
    return null;
  };

  const previewableTypes = [
    "application/pdf",
    "image/png",
    "image/jpeg",
    "text/html",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/rtf",
    "text/plain",
  ];

  const handleFilePreview = (user) => {
    const { resume, file_type, file_name } = user;

    if (!resume) {
      toast.warn("File data is not available for preview.");
      return;
    }

    const derivedMime =
      file_type ||
      inferMimeType(file_name) ||
      inferMimeType(resume) ||
      "application/pdf";

    // Base64 payload size guard: skip if >5MB to avoid browser freeze
    if (!resume.startsWith("http://") && !resume.startsWith("https://")) {
      const padding = (resume.match(/=+$/) || [])[0]?.length || 0;
      const base64Length = (resume.length * 3) / 4 - padding;
      const maxBytes = 5 * 1024 * 1024;
      if (base64Length > maxBytes) {
        toast.warn("File is larger than 5MB and cannot be previewed.");
        return;
      }
    }

    // Check if resume is an AWS URL (starts with http/https)
    if (resume.startsWith("http://") || resume.startsWith("https://")) {
      // It's an AWS URL, open directly
      if (previewableTypes.includes(derivedMime)) {
        window.open(resume, "_blank");
      } else {
        const a = document.createElement("a");
        a.href = resume;
        a.target = "_blank";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
      return;
    }

    // Legacy base64 handling (for backward compatibility)
    const mimeToExtMap = {
      "application/pdf": "pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        "docx",
      "application/msword": "doc",
      "application/rtf": "rtf",
      "image/png": "png",
      "image/jpeg": "jpg",
      "text/html": "html",
      "text/plain": "txt",
    };

    const extension = mimeToExtMap[derivedMime.toLowerCase()] || "bin";

    const cleanFileName = file_name?.includes(".")
      ? file_name.split(".")[0]
      : file_name || "download";

    const byteCharacters = atob(resume);
    const byteNumbers = Array.from(byteCharacters).map((c) => c.charCodeAt(0));
    const byteArray = new Uint8Array(byteNumbers);

    const blob = new Blob([byteArray], { type: derivedMime });
    const blobUrl = URL.createObjectURL(blob);

    if (previewableTypes.includes(derivedMime)) {
      window.open(blobUrl, "_blank");
    } else {
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `${cleanFileName}.${extension}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
    setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
  };

  const badgeId = userData?.guard_badge;

  if (loading) {
    return (
      <div
        className="d-flex align-items-center justify-content-center"
        style={{ height: "300px" }}
      >
        <Loader />
      </div>
    );
  }

  const handleCRM = (id) => {
    const idStr = String(id);
    //console.log(idStr, "id");

    const url = `https://crm.zoho.com/crm/org677245190/tab/Vendors/${idStr}`;
    window.open(url, "_blank");
  };

  const url = userData.resume;

  const getFileName = (url) => {
    const cleanUrl = url.split("?")[0];
    return cleanUrl.substring(cleanUrl.lastIndexOf("/") + 1);
  };

  return (
    <div>
      {userData ? (
        <div
          className="container-fluid"
          style={{
            background: "linear-gradient(135deg, #fff8dc, #fceabb)",
            minHeight: "100vh",
            padding: "20px",
          }}
        >
          <div className="row justify-content-center">
            <button
              onClick={() => navigate(-1)}
              className="btn btn-link p-0 text-black text-decoration-none d-flex align-items-center justify-content-center"
              style={{ width: "32px", height: "32px" }}
            >
              <IoArrowBack size={20} />
            </button>
            <div
              className="col-12 col-lg-8 mb-4"
              style={{ borderRadius: "12px", position: "relative" }}
            >
              {/* Large Watermark Overlay */}
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%) rotate(-30deg)",
                  zIndex: 1,
                  pointerEvents: "none",
                  opacity: 0.2,
                }}
              >
                <img
                  src="/approved.png"
                  alt="Approved Watermark"
                  style={{
                    width: "400px",
                    maxWidth: "80vw",
                    height: "auto",
                  }}
                />
              </div>

              <div
                className="shadow-sm"
                style={{
                  borderRadius: "12px",
                  background: "#fffef9",
                  overflow: "hidden",
                  position: "relative",
                  zIndex: 2,
                }}
              >
                <div
                  className="card-header d-flex flex-wrap justify-content-between align-items-center"
                  style={{
                    backgroundColor: "#d4a52e",
                    fontSize: "20px",
                    padding: "15px",
                  }}
                >
                  <div className="text-black fw-bold mb-2 mb-md-0">
                    GUARD DETAILS
                  </div>

                  <div className="d-flex flex-wrap align-items-center gap-2">
                    {userData?.vendor_id !== "None" && (
                      <button
                        className="btn btn-sm btn-dark me-3"
                        onClick={() => handleCRM(userData?.vendor_id)}
                      >
                        <i className="bi bi-journal-text me-2"></i>
                        Open in CRM
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* {!badgeId && (
                <div className="card-body text-muted small">
                  This guard don't have a <strong>Badge ID</strong> yet. Click
                  the <strong>Create Badge ID</strong> button to generate one.
                </div>
              )} */}

              <div
                className="p-4"
                style={{ borderRadius: "12px", background: "#fffef9" }}
              >
                <div className="card mb-3 shadow-sm border-0">
                  <div className="card-header bg-warning-subtle fw-bold">
                    <i className="bi bi-person-fill me-2"></i>Personal Details
                  </div>
                  <div className="card-body row g-3">
                    <div className="col-md-4">
                      <strong>First Name:</strong> {userData.first_name}
                    </div>
                    <div className="col-md-4">
                      <strong>Last Name:</strong> {userData.last_name}
                    </div>
                    <div className="col-md-4">
                      <strong>Full Name:</strong> {userData.full_name}
                    </div>
                    <div className="col-md-4">
                      <strong>Gender:</strong> {userData.gender}
                    </div>
                    <div className="col-md-4">
                      <strong>Ethnicity:</strong> {userData.ethnicity}
                    </div>
                    <div className="col-md-4">
                      <strong>Veteran Status:</strong> {userData.veteran_status}
                    </div>
                    <div className="col-md-4">
                      <strong>Disability Status:</strong>{" "}
                      {userData.disability_status}
                    </div>
                    <div className="col-md-4">
                      <strong>Background:</strong> {userData.background}
                    </div>
                    <div className="col-md-4">
                      <strong>License:</strong> {userData.license}
                    </div>
                  </div>
                </div>

                <div className="card mb-3 shadow-sm border-0">
                  <div className="card-header bg-info-subtle fw-bold">
                    <i className="bi bi-envelope-fill me-2"></i>Contact Info
                  </div>
                  <div className="card-body row g-3">
                    <div className="col-md-4">
                      <strong>Email:</strong> {userData.email}
                    </div>
                    <div className="col-md-4">
                      <strong>Cell Phone:</strong> {userData.cell_phone}
                    </div>
                  </div>
                </div>

                <div className="card mb-3 shadow-sm border-0">
                  <div className="card-header bg-primary-subtle text-primary fw-bold">
                    <i className="bi bi-geo-alt-fill me-2"></i>Address
                  </div>
                  <div className="card-body row g-3">
                    <div className="col-md-4">
                      <strong>City:</strong> {userData.city}
                    </div>
                    <div className="col-md-4">
                      <strong>State:</strong> {userData.state}
                    </div>
                    <div className="col-md-4">
                      <strong>Country:</strong> {userData.country}
                    </div>
                    <div className="col-md-4">
                      <strong>Street Address:</strong> {userData.street_address}
                    </div>
                    <div className="col-md-4">
                      <strong>Zip Code:</strong> {userData.zip_code}
                    </div>
                  </div>
                </div>

                <div className="card mb-3 shadow-sm border-0">
                  <div className="card-header bg-success-subtle text-success fw-bold">
                    <i className="bi bi-sliders2-vertical me-2"></i>Preferences
                  </div>
                  <div className="card-body row g-3">
                    <div className="col-md-4">
                      <strong>On Call:</strong>{" "}
                      <span
                        className={`badge ${
                          userData.on_call ? "bg-success" : "bg-secondary"
                        }`}
                      >
                        {userData.on_call}
                      </span>
                    </div>
                    <div className="col-md-4">
                      <strong>Job Alerts:</strong>{" "}
                      <span
                        className={`badge ${
                          userData.job_alerts ? "bg-success" : "bg-secondary"
                        }`}
                      >
                        {userData.job_alerts}
                      </span>
                    </div>
                    <div className="col-md-4">
                      <strong>Smartphone:</strong> {userData.smartphone}
                    </div>
                    <div className="col-md-4">
                      <strong>Transport:</strong> {userData.transport}
                    </div>
                    <div className="col-md-4">
                      <strong>Referral:</strong> {userData.referral}
                    </div>
                    <div className="col-md-4">
                      <strong>Privacy Consent:</strong>{" "}
                      <span
                        className={`badge ${
                          userData.privacy_consent ? "bg-success" : "bg-danger"
                        }`}
                      >
                        {userData.privacy_consent ? "Yes" : "No"}
                      </span>
                    </div>
                    <div className="col-md-4">
                      <strong>Armed:</strong> {userData.armed}
                    </div>
                    <div className="col-md-4">
                      <strong>UnArmed:</strong> {userData.unarmed}
                    </div>
                    <div className="col-md-4">
                      <strong>License Number:</strong> {userData.license_number}
                    </div>
                    <div className="col-md-4">
                      <strong>Expiration Date:</strong>{" "}
                      {userData?.expiration_date
                        ? (() => {
                            const date = new Date(userData.expiration_date);
                            const month = String(date.getMonth() + 1).padStart(
                              2,
                              "0",
                            );
                            const day = String(date.getDate()).padStart(2, "0");
                            const year = String(date.getFullYear()).slice(-2);
                            return `${month}/${day}/${year}`;
                          })()
                        : "N/A"}
                    </div>

                    <div className="col-md-4">
                      <strong>Speaking English:</strong>{" "}
                      {userData.english_language}
                    </div>
                  </div>
                </div>

                <div className="card mb-3 shadow-sm border-0">
                  <div className="card-header bg-dark text-white fw-bold">
                    <i className="bi bi-images me-2"></i>All Uploaded Images
                  </div>
                  <div className="card-body row g-3">
                    {[
                      "driver_license",
                      "firewatch_certificate",
                      "security_guard_license",
                      "social_security_card",
                    ].map((key) => {
                      // AWS URL is directly in userData[key] (presigned URL)
                      const imageUrl = userData?.[key];
                      if (!imageUrl) return null;
                      return (
                        <div
                          className="col-md-3 col-sm-6 d-flex justify-content-center align-items-center"
                          key={key}
                        >
                          <div className="text-center">
                            <p className="fw-bold text-capitalize">
                              {key.replace(/_/g, " ")}
                            </p>
                            <img
                              src={imageUrl}
                              alt={key}
                              className="img-thumbnail shadow-sm"
                              style={{
                                height: "150px",
                                width: "220px",
                                objectFit: "cover",
                                borderRadius: "10px",
                                cursor: "pointer",
                              }}
                              onClick={() => setSelectedImage(imageUrl)}
                            />
                          </div>
                        </div>
                      );
                    })}

                    {/* Headshot image - AWS URL is directly in userData.images */}
                    {userData?.images && (
                      <div className="col-md-3 col-sm-6 text-center">
                        <p className="fw-bold">HeadShot</p>
                        <div className="d-flex justify-content-center">
                          <img
                            src={userData.images}
                            alt="Headshot"
                            className="img-thumbnail shadow-sm"
                            style={{
                              height: "150px",
                              width: "220px",
                              objectFit: "cover",
                              borderRadius: "10px",
                              cursor: "pointer",
                            }}
                            onClick={() => setSelectedImage(userData.images)}
                          />
                        </div>
                      </div>
                    )}
                    {userData?.security_guard_license === null && (
                      <p className="mt-3 mb-0 w-100">
                        <span className="fw-bold">Note:-</span> Security Guard
                        License is not required in this state (as marked by the
                        guard).
                      </p>
                    )}
                  </div>
                </div>

                {selectedImage && (
                  <div
                    className="modal fade show d-block"
                    tabIndex="-1"
                    style={{ backgroundColor: "rgba(0,0,0,0.7)" }}
                    onClick={() => setSelectedImage(null)}
                  >
                    <div className="modal-dialog modal-dialog-centered modal-xl">
                      <div className="modal-content bg-transparent border-0 text-center">
                        <img
                          src={selectedImage}
                          alt="Preview"
                          className="img-fluid rounded"
                          style={{ maxHeight: "90vh", objectFit: "contain" }}
                        />
                        <button
                          className="btn btn-light mt-3 mx-auto"
                          style={{ width: "100px" }}
                          onClick={() => setSelectedImage(null)}
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="card mb-3 shadow-sm border-0">
                  <div className="card-header bg-dark text-white fw-bold">
                    <i className="bi bi-camera-video-fill me-2"></i>
                    Verification Video
                  </div>
                  <div className="card-body">
                    {userData?.video_url ? (
                      <div className="d-flex justify-content-center">
                        <video
                          src={userData.video_url}
                          controls
                          style={{
                            width: "100%",
                            maxWidth: "400px",
                            maxHeight: "225px",
                            borderRadius: "10px",
                            boxShadow: "0 0.5rem 1rem rgba(0,0,0,0.15)",
                            backgroundColor: "black",
                          }}
                        >
                          Your browser does not support the video tag.
                        </video>
                      </div>
                    ) : (
                      <p className="text-muted mb-0 text-center">
                        No verification video uploaded.
                      </p>
                    )}
                  </div>
                </div>

                <div className="card mb-3 shadow-sm border-0">
                  <div className="card-header bg-light fw-bold">
                    <i className="bi bi-journal-text me-2"></i>Admin Notes
                  </div>
                  <div className="card-body">
                    <textarea
                      className="form-control"
                      rows="4"
                      placeholder="Write your notes here..."
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                    />
                    <div className="text-end mt-3">
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={handleSaveNote}
                        disabled={savingNote}
                      >
                        {savingNote ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Saving...
                          </>
                        ) : (
                          <>
                            <i className="bi bi-save me-2"></i>Save Note
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <div
                  className="card shadow-sm mb-3 border-0"
                  style={{ margin: "0 auto" }}
                >
                  <div className="card-header bg-light fw-bold d-flex justify-content-between align-items-center">
                    <span>
                      <i className="bi bi-award me-2"></i> FAST GUARD BADGE ID
                    </span>
                    {!userData?.guard_badge && (
                      <button
                        className="btn btn-sm btn-dark me-3"
                        onClick={() => setShowBadgeModal(true)}
                      >
                        <i className="bi bi-journal-text me-2"></i>
                        Create Badge ID
                      </button>
                    )}
                  </div>
                  <div className="card-body text-center">
                    <>
                      {userData?.guard_badge ? (
                        <div className="col-lg-3 col-md-4 col-sm-6 col-12 mb-4 d-flex justify-content-center">
                          <div
                            className="card shadow-sm text-center border-0 w-100"
                            style={{
                              borderRadius: "12px",
                              overflow: "hidden",
                              maxWidth: "320px",
                              background:
                                "linear-gradient(135deg, #ffffff, #f8f9fa)",
                              display: "flex",
                              flexDirection: "column",
                              justifyContent: "space-between",
                            }}
                          >
                            <div
                              className="p-3"
                              style={{
                                backgroundColor: "#f0f0f0",
                                cursor: "pointer",
                              }}
                              onClick={handleShow}
                            >
                              <img
                                src={userData.guard_badge}
                                alt="Badge ID"
                                className="img-fluid rounded shadow-sm"
                                style={{
                                  borderRadius: "8px",
                                  width: "100%",
                                  height: "auto",
                                  maxHeight: "240px",
                                  objectFit: "cover",
                                  transition: "transform 0.3s ease",
                                }}
                                onMouseOver={(e) =>
                                  (e.currentTarget.style.transform =
                                    "scale(1.05)")
                                }
                                onMouseOut={(e) =>
                                  (e.currentTarget.style.transform = "scale(1)")
                                }
                              />
                            </div>

                            <div className="pb-3">
                              <button
                                className="btn btn-outline-danger fw-semibold"
                                onClick={() => deleteBadge(userData.id)}
                                style={{
                                  borderRadius: "8px",
                                  width: "85%",
                                  transition: "all 0.3s ease",
                                }}
                                onMouseOver={(e) => {
                                  e.currentTarget.style.backgroundColor =
                                    "#dc3545";
                                  e.currentTarget.style.color = "#fff";
                                }}
                                onMouseOut={(e) => {
                                  e.currentTarget.style.backgroundColor =
                                    "transparent";
                                  e.currentTarget.style.color = "#dc3545";
                                }}
                              >
                                <i className="bi bi-trash me-2"></i> Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <p className="text-muted mb-0">
                          Badge ID not available
                        </p>
                      )}

                      <Modal show={show} onHide={handleClose} centered>
                        <Modal.Header closeButton>
                          <Modal.Title>Badge ID</Modal.Title>
                        </Modal.Header>
                        <Modal.Body className="d-flex justify-content-center">
                          {userData?.guard_badge ? (
                            <img
                              src={userData.guard_badge}
                              alt="Badge ID"
                              className="img-fluid rounded border"
                              style={{ maxHeight: "250px" }}
                            />
                          ) : (
                            <p className="text-muted mb-0">
                              Badge ID not available
                            </p>
                          )}
                        </Modal.Body>
                        <Modal.Footer className="d-flex justify-content-center">
                          {userData?.guard_badge && (
                            <>
                              <Button variant="success" onClick={downloadBadge}>
                                Download
                              </Button>
                              <Button
                                variant="danger"
                                onClick={() => deleteBadge(userData.id)}
                              >
                                Delete
                              </Button>
                            </>
                          )}
                        </Modal.Footer>
                      </Modal>
                    </>
                  </div>
                </div>

                <div className="card mb-3 shadow-sm border-0">
                  <div className="card-header bg-secondary-subtle fw-bold">
                    <i className="bi bi-file-earmark-text-fill me-2"></i>Resume
                    Document
                  </div>

                  <div className="p-4">
                    <div
                      className="p-3 border rounded-lg bg-gray-100 
                  flex flex-col gap-3 
                  md:flex-row md:justify-between md:items-center"
                    >
                      {/* File Name Section */}
                      <div className="flex items-center text-sm break-all">
                        <i className="bi bi-file-earmark-text mr-2"></i>
                        {/* {getFileName(userData?.resume) || "No resume uploaded"} */}
                        {getFileName(userData?.resume)
                          ? getFileName(userData?.resume).length > 10
                            ? getFileName(userData?.resume).substring(0, 10) +
                              "..."
                            : getFileName(userData?.resume)
                          : "No resume uploaded"}
                      </div>

                      {/* Preview Button */}
                      {userData?.resume && (
                        <button
                          onClick={() => handleFilePreview(userData)}
                          className="self-start md:self-auto
                   text-sm px-3 py-1.5 
                   border border-blue-500 text-blue-600 
                   rounded-md 
                   hover:bg-blue-500 hover:text-white 
                   transition"
                        >
                          <i className="bi bi-eye mr-1"></i>
                          Preview
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <div
                  className="card-footer text-center text-muted mt-4"
                  style={{ fontSize: "14px" }}
                >
                  <div>
                    <strong>Approved by</strong> : {userData.status_change_by}
                  </div>
                  <i className="bi bi-clock-history me-1"></i>
                  <strong>Form submit on</strong>:{" "}
                  {userData.guard_form_submit_on &&
                  !isNaN(new Date(userData.guard_form_submit_on).getTime())
                    ? new Date(
                        userData.guard_form_submit_on,
                      ).toLocaleDateString("US")
                    : "-"}
                </div>
                {showBadgeModal && (
                  <>
                    <div
                      className="modal fade show d-block"
                      tabIndex="-1"
                      role="dialog"
                      style={{ background: "rgba(0,0,0,0.5)" }}
                    >
                      <div
                        className="modal-dialog modal-lg modal-dialog-centered"
                        role="document"
                      >
                        <div className="modal-content">
                          <div className="modal-header">
                            <h5 className="modal-title">
                              Upload FAST GUARD BADGE ID
                            </h5>
                            <button
                              type="button"
                              className="btn-close"
                              onClick={() => setShowBadgeModal(false)}
                            ></button>
                          </div>
                          <div className="modal-body">
                            <PassportUploadForm
                              email={userData?.email || ""}
                              setShowBadgeModal={setShowBadgeModal}
                              onBadgeCreated={handleBadgeCreated}
                              headshotImage={userData?.images}
                              fullName={userData?.full_name}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
            {userData.call_actions !== null && (
              <div className="col-12 col-lg-4">
                <CallAction userId={userData?.id} isAction={false} />
              </div>
            )}
          </div>
        </div>
      ) : (
        <div
          className="d-flex align-items-center justify-content-center"
          style={{ height: "300px" }}
        >
          <Loader />
        </div>
      )}
    </div>
  );
};
