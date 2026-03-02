
import React, { useEffect, useState } from "react";
import { memberActivity } from "../../Networking/APIs/MemberActivityApi";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setSelectedUsermail } from "../../Networking/Slice/GetMailSlice";

const MemberActivity = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        setLoading(true);
        const data = await memberActivity();
        setMembers(data);
      } catch (err) {
        setError("Failed to load members");
      } finally {
        setLoading(false);
      }
    };

    fetchMembers();
  }, []);

  const handleClick = (email) => {
    dispatch(setSelectedUsermail(email));
    localStorage.setItem("selectedEmail", email);
    navigate("/view-activity");
  };

  if (loading) {
    return (
      <div style={{ 
        minHeight: "100vh", 
        background: "linear-gradient(135deg, #fffbe6, #f7e0b5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px"
      }}>
        <div className="text-center bg-white p-4 rounded shadow">
          <div className="spinner-border text-warning mb-3" role="status" style={{ width: "3rem", height: "3rem" }}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-muted mb-0 fw-medium">Loading members...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ 
        minHeight: "100vh", 
        background: "linear-gradient(135deg, #fffbe6, #f7e0b5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px"
      }}>
        <div className="text-center bg-white p-4 rounded shadow">
          <div className="text-danger mb-3" style={{ fontSize: "48px" }}>⚠️</div>
          <p className="text-danger fw-medium mb-3">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="btn btn-warning px-4"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div  className="p-2 p-sm-3 p-md-4" style={{ 
      minHeight: "100vh", 
      background: "linear-gradient(135deg, #fffbe6, #f7e0b5)",
      
    }}>
      <div className="container py-4" style={{ maxWidth: "900px" }}>
        {/* Header with Count */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="h4 fw-bold text-dark mb-0">Member Activity</h2>
          <span className="badge bg-warning text-dark px-3 py-2 rounded-pill">
            Total: {members.length}
          </span>
        </div>

        {/* Members List Card */}
        <div className="card shadow-sm border-0 rounded-3 overflow-hidden">
          {members.length > 0 ? (
            <div className="list-group list-group-flush">
              {members.map((member, index) => (
                <div
                  key={member.id}
                  className="list-group-item p-3 d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3"
                  style={{ 
                    backgroundColor: index % 2 === 0 ? '#fff' : '#faf9f8',
                    borderLeft: '3px solid #d4a52e'
                  }}
                >
                  <div className="d-flex align-items-center gap-2">
                    <div 
                      className="rounded-circle bg-warning bg-opacity-10 d-flex align-items-center justify-content-center"
                      style={{ width: "36px", height: "36px" }}
                    >
                      <i className="bi bi-person text-warning"></i>
                    </div>
                    <span className="fw-medium text-dark">{member.email}</span>
                  </div>
                  
                  <button
                    onClick={() => handleClick(member.email)}
                    className="btn btn-warning btn-sm w-30 w-sm-auto px-4"
                    style={{ 
                      backgroundColor: "#d4a52e",
                      borderColor: "#d4a52e",
                      color: "white",
                      minWidth: "130px"
                    }}
                    onMouseOver={(e) => {
                      e.target.style.backgroundColor = "#b88d25";
                      e.target.style.borderColor = "#b88d25";
                    }}
                    onMouseOut={(e) => {
                      e.target.style.backgroundColor = "#d4a52e";
                      e.target.style.borderColor = "#d4a52e";
                    }}
                  >
                    <i className="bi bi-eye me-2"></i>
                    View Activity
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-5">
              <div className="mb-3" style={{ fontSize: "48px" }}>👥</div>
              <p className="text-muted mb-2 fw-medium">No members found</p>
              <p className="text-muted small">Add members to see them here</p>
            </div>
          )}
        </div>

        {/* Footer Note */}
        {members.length > 0 && (
          <div className="text-center mt-3">
            <small className="text-muted">
              <i className="bi bi-info-circle me-1"></i>
              Click on "View Activity" to see detailed member activity
            </small>
          </div>
        )}
      </div>
    </div>
  );
};

export default MemberActivity;
