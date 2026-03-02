import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addCallAction } from "../../Networking/APIs/CallActionApi";

const CallAction = ({ userId, isAction }) => {
  const dispatch = useDispatch();
  const [isAdding, setIsAdding] = useState(true);
  const [attempt, setAttempt] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [status, setStatus] = useState("");
  const [attempts, setAttempts] = useState([]);

  const { userData } = useSelector((state) => state.userListSlice);
  useEffect(() => {
    if (
      userData &&
      userData.call_actions &&
      Array.isArray(userData.call_actions.attempts)
    ) {
      setAttempts(userData.call_actions.attempts);
    } else {
      setAttempts([]);
    }
  }, [userData]);

  const hasAnyAnswer = attempts.some((a) => a.call_status === "Answer");
  const usedAttemptNos = new Set(attempts.map((a) => a.attempt_no));

  const handleSave = () => {
    if (!attempt || !dateTime || !status) {
      alert("Please fill all fields before saving!");
      return;
    }
    if (!userId) {
      alert("User ID missing. Please reload the page and try again.");
      return;
    }

    const attemptNoMap = {
      "First Attempt": 1,
      "Second Attempt": 2,
      "Last Attempt": 3,
    };

    const attemptObj = {
      timestamp: dateTime,
      attempt_no: attemptNoMap[attempt] || attempts.length + 1,
      call_status: status,
    };

    if (usedAttemptNos.has(attemptObj.attempt_no)) {
      alert("This attempt already exists. Choose another.");
      return;
    }

    const updatedAttempts = [...attempts, attemptObj];
    const apiBody = { guard_id: userId, attempts: updatedAttempts };

    dispatch(addCallAction(apiBody))
      .unwrap()
      .then(() => window.location.reload())
      .catch((err) => {
        console.error("❌ Error saving Call Action:", err);
        alert("Failed to save Call Action!");
      });
  };

  const formatDateTime = (isoString) => {
    if (!isoString) return "";
    const date = new Date(isoString);

    const dayName = date.toLocaleString("en-IN", { weekday: "short" });
    const day = date.getDate();
    const month = date.toLocaleString("en-IN", { month: "short" });
    const year = date.getFullYear();

    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    const hour12 = hours % 12 || 12;

    const suffix =
      day % 10 === 1 && day !== 11
        ? "st"
        : day % 10 === 2 && day !== 12
          ? "nd"
          : day % 10 === 3 && day !== 13
            ? "rd"
            : "th";

    return `${dayName}, ${day}${suffix} ${month} ${year}, ${hour12}:${minutes} ${ampm} `;
  };

  return (
    <div className="card shadow-lg bg-white shadow rounded-4 p-3 p-md-4">
      <div className="text-center mb-4">
        <h4 className="fw-bold text-dark mb-0">
          <i className="bi bi-telephone-fill me-2 text-success"></i>
          CALL ACTION
        </h4>
        <hr className="w-75 mx-auto border-success mt-2" />
      </div>

      <div
        className="position-relative border-start border-success"
        style={{ minheight: "60px" }}
      >
        {attempts.map((item, index) => (
          <div key={index} className="mb-4 position-relative">
            <div
              className="position-absolute bg-success rounded-circle"
              style={{
                width: "10px",
                height: "10px",
                left: "-6px",
                top: "8px",
              }}
            ></div>
            <div className="ms-3">
              <p className="mb-1 fw-semibold text-dark small">
                {(() => {
                  const n = item.attempt_no || index + 1;
                  const label =
                    n === 1
                      ? "First Attempt"
                      : n === 2
                        ? "Second Attempt"
                        : n === 3
                          ? "Last Attempt"
                          : `Attempt ${n}`;
                  return (
                    <>
                      {label}
                      <br />
                      <small className="text-muted">
                        {formatDateTime(item.timestamp)}
                      </small>
                      <br />
                      <span
                        className={
                          item.call_status === "Answer"
                            ? "text-success"
                            : "text-danger"
                        }
                      >
                        {item.call_status}
                      </span>
                      <br />
                    </>
                  );
                })()}
              </p>
            </div>
          </div>
        ))}

        {(userData.call_actions?.reminder_sent_at ||
          userData.call_actions?.reminder_schedule_at) && (
          <div className="mb-4 position-relative">
            <div
              className="position-absolute bg-success rounded-circle"
              style={{
                width: "10px",
                height: "10px",
                left: "-6px",
                top: "8px",
              }}
            ></div>
            <div className="ms-3">
              <p className="mb-1 fw-semibold text-dark small">
                {userData.call_actions.reminder_sent_at
                  ? "Reminder Sent"
                  : "Reminder Scheduled"}
                <br />
                <small className="text-muted">
                  {formatDateTime(
                    userData.call_actions.reminder_sent_at ||
                      userData.call_actions.reminder_schedule_at,
                  )}
                </small>
              </p>
            </div>
          </div>
        )}

        {!hasAnyAnswer && attempts.length < 3 && isAction == true && (
          <div className="flex flex-wrap items-center gap-2 mb-3 justify-start md:justify-center">
            {/* Attempt */}
            <div className="w-[85px]">
              <select
                value={attempt}
                onChange={(e) => setAttempt(e.target.value)}
                className="w-full text-xs px-2 py-1 border rounded"
              >
                <option value="">Attempt</option>
                <option value="First Attempt" disabled={usedAttemptNos.has(1)}>
                  First
                </option>
                <option value="Second Attempt" disabled={usedAttemptNos.has(2)}>
                  Second
                </option>
                <option value="Last Attempt" disabled={usedAttemptNos.has(3)}>
                  Last
                </option>
              </select>
            </div>

            {/* Date Time */}
            <div className="w-[140px]">
              <input
                type="datetime-local"
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                className="w-full text-xs px-2 py-1 border rounded"
              />
            </div>

            {/* Status */}
            <div className="w-[90px]">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full text-xs px-2 py-1 border rounded"
              >
                <option value="">Status</option>
                <option value="Answer">Answer</option>
                <option value="No Answer">No Answer</option>
              </select>
            </div>

            {/* Save Button */}
            <div>
              <button
                onClick={handleSave}
                className="text-xs px-3 py-1 border border-green-500 text-green-600 rounded hover:bg-green-500 hover:text-white transition"
              >
                Save
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CallAction;
