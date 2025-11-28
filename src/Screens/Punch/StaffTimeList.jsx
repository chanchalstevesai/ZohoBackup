import React, { useEffect, useState } from "react";
import { Table, Spinner, Card } from "react-bootstrap";
import { useDispatch } from "react-redux";
import { getPunchTime } from "../../Networking/APIs/PunchApi";

export const StaffTime = () => {
  const dispatch = useDispatch();
  const [punchData, setPunchData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPunchData = async () => {
      try {
        const res = await dispatch(getPunchTime()).unwrap();
        setPunchData(res?.data || []);
      } catch (err) {
        console.error("Error fetching punch data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPunchData();
  }, [dispatch]);

  const formatDate = (dateStr) => {
    if (!dateStr || !dateStr.includes("-")) return dateStr;

    const [year, month, day] = dateStr.split("-");
    const dateObj = new Date(year, month - 1, day);

    if (isNaN(dateObj.getTime())) return dateStr;

    return dateObj.toLocaleDateString();
  };

  const formatTime = (isoTime) => {
    if (!isoTime) return "-";
    const date = new Date(isoTime);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <Card className="shadow-sm p-3 border-0 mt-3">
      <h5 className="fw-semibold text-secondary mb-3">
        All Members Punch Records
      </h5>

      {loading ? (
        <div className="text-center my-4">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : punchData.length === 0 ? (
        <div className="text-muted text-center">
          No punch records available.
        </div>
      ) : (
        <div className="table-responsive">
          <Table bordered hover size="sm" className="align-middle">
            <thead className="table-light">
              <tr>
                <th>Member</th>
                <th>Date</th>
                <th>Punch In</th>
                <th>Punch Out</th>
                <th>Total Hours</th>
              </tr>
            </thead>
            <tbody>
              {punchData.map((user, idx) => {
                const logs = user.logged_track || {};
                const logEntries = Object.entries(logs).sort(([a], [b]) =>
                  b.localeCompare(a)
                );

                if (logEntries.length === 0) {
                  return (
                    <tr key={idx}>
                      <td>{user.email}</td>
                      <td colSpan="4" className="text-center text-muted">
                        No records found
                      </td>
                    </tr>
                  );
                }

                return logEntries.map(([date, record], i) => {
                  const isLast = i === logEntries.length - 1;

                  return (
                    <tr
                      key={`${user.email}-${i}`}
                      style={{
                        borderBottom: isLast ? "1px solid #000" : "none",
                      }}
                    >
                      {i === 0 && (
                        <td
                          rowSpan={logEntries.length}
                          className="fw-semibold align-middle"
                          style={{
                            borderBottom: isLast ? "2px solid #ccc" : "none",
                          }}
                        >
                          {user.email}
                        </td>
                      )}
                      <td>{formatDate(date)}</td>
                      <td>{formatTime(record.punch_in)}</td>
                      <td>{formatTime(record.punch_out)}</td>
                      <td>{record.total_hours || "-"}</td>
                    </tr>
                  );
                });
              })}
            </tbody>
          </Table>
        </div>
      )}
    </Card>
  );
};
