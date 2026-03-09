import GuardImages from "./GuardImages";
import GuardVideo from "./GuardVideo";
import AdminNotes from "./AdminNotes";
import ResumePreview from "./ResumePreview";

const GuardDetails = ({
  userData,
  note,
  setNote,
  onSaveNote,
  savingNote,
  setSelectedImage,
  onPreviewResume,
}) => {
  return (
    <>
      <div className="card mb-3 shadow-sm border-0">
        <div className="card-header bg-warning-subtle fw-bold">
          <i className="bi bi-person-fill me-2"></i>Personal Details
        </div>

        <div className="card-body row g-3">
          <div className="col-md-4">
            <strong>First Name:</strong> {userData.first_name || "N/A"}
          </div>

          <div className="col-md-4">
            <strong>Last Name:</strong> {userData.last_name || "N/A"}
          </div>

          <div className="col-md-4">
            <strong>Full Name:</strong> {userData.full_name || "N/A"}
          </div>

          <div className="col-md-4">
            <strong>Gender:</strong> {userData.gender || "N/A"}
          </div>

          <div className="col-md-4">
            <strong>Ethnicity:</strong> {userData.ethnicity || "N/A"}
          </div>

          <div className="col-md-4">
            <strong>Veteran Status:</strong> {userData.veteran_status || "N/A"}
          </div>

          <div className="col-md-4">
            <strong>Disability Status:</strong>{" "}
            {userData.disability_status || "N/A"}
          </div>

          <div className="col-md-4">
            <strong>Background:</strong> {userData.background || "N/A"}
          </div>

          <div className="col-md-4">
            <strong>License:</strong> {userData.license || "N/A"}
          </div>
        </div>
      </div>

      {/* CONTACT INFO */}

      <div className="card mb-3 shadow-sm border-0">
        <div className="card-header bg-info-subtle fw-bold">
          <i className="bi bi-envelope-fill me-2"></i>Contact Info
        </div>

        <div className="card-body row g-3">
          <div className="col-md-6">
            <strong>Email:</strong> {userData.email || "N/A"}
          </div>

          <div className="col-md-6">
            <strong>Cell Phone:</strong> {userData.cell_phone || "N/A"}
          </div>
        </div>
      </div>
      {/* Address */}

      <div className="card mb-3 shadow-sm border-0">
        <div className="card-header bg-primary-subtle text-primary fw-bold">
          <i className="bi bi-geo-alt-fill me-2"></i>Address
        </div>

        <div className="card-body row g-3">
          <div className="col-md-4">
            <strong>Street Address:</strong> {userData.street_address || "N/A"}
          </div>

          <div className="col-md-4">
            <strong>City:</strong> {userData.city || "N/A"}
          </div>

          <div className="col-md-4">
            <strong>State:</strong> {userData.state || "N/A"}
          </div>

          <div className="col-md-4">
            <strong>Zip Code:</strong> {userData.zip_code || "N/A"}
          </div>

          <div className="col-md-4">
            <strong>Country:</strong> {userData.country || "N/A"}
          </div>
        </div>
      </div>

      {/*Preferences*/}

      <div className="card mb-3 shadow-sm border-0">
        <div className="card-header bg-success-subtle text-success fw-bold">
          <i className="bi bi-sliders2-vertical me-2"></i>
          Preferences
        </div>

        <div className="card-body row g-3">
          <div className="col-md-4">
            <strong>On Call:</strong>{" "}
            <span
              className={`badge ${
                userData.on_call ? "bg-success" : "bg-secondary"
              }`}
            >
              {userData.on_call ? "Yes" : "No"}
            </span>
          </div>

          <div className="col-md-4">
            <strong>Job Alerts:</strong>{" "}
            <span
              className={`badge ${
                userData.job_alerts ? "bg-success" : "bg-secondary"
              }`}
            >
              {userData.job_alerts ? "Yes" : "No"}
            </span>
          </div>

          <div className="col-md-4">
            <strong>Smartphone:</strong> {userData.smartphone || "N/A"}
          </div>

          <div className="col-md-4">
            <strong>Transport:</strong> {userData.transport || "N/A"}
          </div>

          <div className="col-md-4">
            <strong>Referral:</strong> {userData.referral || "N/A"}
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
            <strong>Armed:</strong> {userData.armed || "N/A"}
          </div>

          <div className="col-md-4">
            <strong>UnArmed:</strong> {userData.unarmed || "N/A"}
          </div>

          <div className="col-md-4">
            <strong>License Number:</strong> {userData.license_number || "N/A"}
          </div>

          <div className="col-md-4">
            <strong>Expiration Date:</strong>{" "}
            {userData?.expiration_date
              ? (() => {
                  const date = new Date(userData.expiration_date);
                  const month = String(date.getMonth() + 1).padStart(2, "0");
                  const day = String(date.getDate()).padStart(2, "0");
                  const year = String(date.getFullYear()).slice(-2);
                  return `${month}/${day}/${year}`;
                })()
              : "N/A"}
          </div>

          <div className="col-md-4">
            <strong>Speaking English:</strong>{" "}
            {userData.english_language || "N/A"}
          </div>
        </div>
      </div>

      <GuardImages userData={userData} setSelectedImage={setSelectedImage} />

      <GuardVideo videoUrl={userData?.video_url} />

      <AdminNotes
        note={note}
        setNote={setNote}
        onSaveNote={onSaveNote}
        savingNote={savingNote}
      />

      <ResumePreview userData={userData} onPreviewResume={onPreviewResume} />
    </>
  );
};

export default GuardDetails;
