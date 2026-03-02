import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { getPunchTime, PunchTime } from "../../Networking/APIs/PunchApi";

export const Punch = () => {
  const [punchInTime, setPunchInTime] = useState(null);
  const [punchOutTime, setPunchOutTime] = useState(null);
  const [status, setStatus] = useState("Inactive");
  const [punchHistory, setPunchHistory] = useState({});
  const [showModal, setShowModal] = useState(false);
  const dispatch = useDispatch();

  const fetchPunchTime = async () => {
    try {
      const res = await dispatch(getPunchTime()).unwrap();
      const allRecords = res?.logged_track || {};
      setPunchHistory(allRecords);

      const today = new Date().toISOString().split("T")[0];
      const todayData = allRecords[today];

      if (todayData) {
        setPunchInTime(todayData.punch_in || null);
        setPunchOutTime(todayData.punch_out || null);
        setStatus(todayData.punch_out ? "Inactive" : "Active");
      } else {
        setPunchInTime(null);
        setPunchOutTime(null);
        setStatus("Inactive");
      }
    } catch (err) {
      console.error("Error fetching punch time:", err);
    }
  };

  useEffect(() => {
    fetchPunchTime();
  }, [dispatch]);

  const handlePunchIn = () => {
    const currentTime = new Date().toISOString();
    setPunchInTime(currentTime);
    setStatus("Active");

    dispatch(PunchTime({ punch_in: currentTime }))
      .unwrap()
      .then(() => {
        alert("Punch In successful! You are now Active.");
      })
      .catch((error) => {
        console.error("Punch In Error:", error);
        const status = error?.status || error?.response?.status;
        const message =
          error?.message || error?.response?.data?.message || "Unknown error.";

        if (status === 409 || message.includes("Already punch-in")) {
          alert("You have already punched in today. Please punch out first.");
        } else if (status === 401) {
          alert("Unauthorized. Please log in again.");
        } else {
          alert("Failed to Punch In. Please try again later.");
        }
        setPunchInTime(null);
        setStatus("Inactive");
      });
  };

  const handlePunchOut = () => {
    const currentTime = new Date().toISOString();
    setPunchOutTime(currentTime);
    setStatus("Inactive");

    dispatch(PunchTime({ punch_out: currentTime }))
      .unwrap()
      .then(() => {
        alert("Punch Out successful! You are now Inactive.");
      })
      .catch((error) => {
        console.error("Punch Out Error:", error);
        if (
          error?.status === 409 ||
          error?.message?.includes("No active punch")
        ) {
          alert("No active punch found. Please punch in first.");
        } else if (error?.status === 401) {
          alert("Unauthorized. Please log in again.");
        } else {
          alert("Failed to Punch Out. Please try again.");
        }
        setPunchOutTime(null);
        setStatus("Active");
      });
  };

  const handleShowPrevious = async () => {
    await fetchPunchTime();
    setShowModal(true);
  };
  const handleCloseModal = () => setShowModal(false);

  const formatDisplayDate = (dateKey) => {
    if (!dateKey || !dateKey.includes("-")) return dateKey;

    const [year, month, day] = dateKey.split("-");
    const dateObj = new Date(year, month - 1, day);

    if (isNaN(dateObj.getTime())) return dateKey;

    return dateObj.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (isoString) => {
    if (!isoString) return "—";
    return new Date(isoString).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div
      className="container d-flex justify-content-center align-items-center"
      style={{
        minHeight: "90vh",
        background:
          "linear-gradient(135deg, #f0f4ff 0%, #e6ecff 50%, #ffffff 100%)",
      }}
    >
      <div
        className="card shadow-lg p-4"
        style={{
          borderRadius: "16px",
          width: "100%",
          maxWidth: "420px",
          backgroundColor: "#ffffff",
          border: "none",
        }}
      >
        <div className="text-center mb-4">
          <span
            className={`badge px-4 py-2 fs-6 fw-semibold ${
              status === "Active" ? "bg-success" : "bg-danger"
            }`}
            style={{
              borderRadius: "30px",
              boxShadow:
                status === "Active"
                  ? "0 0 10px rgba(40, 167, 69, 0.4)"
                  : "0 0 10px rgba(220, 53, 69, 0.4)",
              transition: "0.3s ease",
            }}
          >
            {status === "Active" ? "Active" : "Inactive"}
          </span>
        </div>

        <div className="d-flex justify-content-around mb-4">
          <button
            onClick={handlePunchIn}
            className="btn btn-lg btn-outline-success rounded-pill px-4"
            disabled={status === "Active"}
          >
            Punch In
          </button>
          <button
            onClick={handlePunchOut}
            className="btn btn-lg btn-outline-danger rounded-pill px-4"
            disabled={status === "Inactive" || !punchInTime}
          >
            Punch Out
          </button>
        </div>



{/* <div className="flex flex-col sm:flex-row justify-center sm:justify-around items-stretch sm:items-center gap-3 sm:gap-4 mb-4">
  <button
    onClick={handlePunchIn}
    className={`
      flex items-center justify-center
      px-6 sm:px-8 py-3 sm:py-2.5
      rounded-full font-semibold text-base sm:text-lg
      transition-all duration-200 transform active:scale-95
      ${status === "Active" 
        ? 'bg-gray-100 text-gray-400 border-2 border-gray-300 cursor-not-allowed' 
        : 'bg-white text-green-600 border-2 border-green-500 hover:bg-green-50 hover:shadow-lg hover:-translate-y-0.5'
      }
    `}
    disabled={status === "Active"}
  >
    <i className="bi bi-box-arrow-in-right text-xl sm:text-base me-0 sm:me-2"></i>
    <span className="hidden sm:inline">Punch In</span>
    <span className="sm:hidden">In</span>
  </button>
  
  <button
    onClick={handlePunchOut}
    className={`
      flex items-center justify-center
      px-6 sm:px-8 py-3 sm:py-2.5
      rounded-full font-semibold text-base sm:text-lg
      transition-all duration-200 transform active:scale-95
      ${(status === "Inactive" || !punchInTime)
        ? 'bg-gray-100 text-gray-400 border-2 border-gray-300 cursor-not-allowed' 
        : 'bg-white text-red-600 border-2 border-red-500 hover:bg-red-50 hover:shadow-lg hover:-translate-y-0.5'
      }
    `}
    disabled={status === "Inactive" || !punchInTime}
  >
    <i className="bi bi-box-arrow-right text-xl sm:text-base me-0 sm:me-2"></i>
    <span className="hidden sm:inline">Punch Out</span>
    <span className="sm:hidden">Out</span>
  </button>
</div> */}
        <div
          className="card border-0 shadow-sm p-3"
          style={{ borderRadius: "12px", background: "#f8f9fa" }}
        >
          <h6 className="fw-semibold text-secondary mb-2">Today's Session</h6>
          <div className="border-top pt-2">
            <p className="mb-1">
              <strong>Punch In:</strong>{" "}
              {punchInTime
                ? new Date(punchInTime).toLocaleString()
                : "— Not punched in yet"}
            </p>
            <p className="mb-0">
              <strong>Punch Out:</strong>{" "}
              {punchOutTime
                ? new Date(punchOutTime).toLocaleString()
                : "— Not punched out yet"}
            </p>
          </div>
        </div>

        <div className="text-center mt-4">
          <button
            onClick={handleShowPrevious}
            className="btn btn-outline-primary rounded-pill px-4"
          >
            View Previous Records
          </button>
        </div>
      </div>

      {showModal && (
        <div
          className="modal fade show"
          style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
          tabIndex="-1"
        >
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content rounded-4 shadow">
              <div className="modal-header border-0">
                <h5 className="modal-title fw-bold text-primary">
                  Previous Days Records
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={handleCloseModal}
                ></button>
              </div>
              <div className="modal-body" style={{ maxHeight: "70vh" }}>
                {punchHistory && Object.keys(punchHistory).length > 0 ? (
                  <div className="d-flex flex-column gap-3">
                    {Object.entries(punchHistory)
                      .sort(([a], [b]) => b.localeCompare(a))
                      .map(([date, data]) => (
                        <div
                          key={date}
                          className="card border-0 shadow-sm rounded-3 p-3"
                          style={{ backgroundColor: "#f8f9fa" }}
                        >
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <h6 className="mb-0 text-secondary fw-semibold">
                              {formatDisplayDate(date)}
                            </h6>
                            <span
                              className="badge bg-light text-dark border"
                              style={{ fontSize: "0.8rem" }}
                            >
                              {data.total_hours || 0} hrs
                            </span>
                          </div>
                          <div className="row text-muted small">
                            <div className="col-md-6 mb-2">
                              <p className="mb-1">
                                <strong>Punch In:</strong>{" "}
                                <span className="text-dark">
                                  {formatTime(data.punch_in)}
                                </span>
                              </p>
                            </div>
                            <div className="col-md-6 mb-2">
                              <p className="mb-1">
                                <strong>Punch Out:</strong>{" "}
                                <span className="text-dark">
                                  {formatTime(data.punch_out)}
                                </span>
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-5 text-muted">
                    No previous records found.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
