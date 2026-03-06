import React, { useState, useEffect } from "react";
import { FaStop, FaEye } from "react-icons/fa";
import NoData from "../../../Images/NoData.png";
import Loader from "../../Component/Loader";
import { FaSearch } from "react-icons/fa";
import { toast } from "react-toastify";
import { prengibackendtoken } from "../../Networking/APIs/NWconfig";
import { getAllInvoiceList } from "../../Networking/APIs/NWconfig";
import { stopGuardAutomation } from "../../Networking/APIs/NWconfig";
import ActivityHistoryModal from "./ActivityHistoryModal";
import { fetchInvoiceHistory } from "../../Networking/APIs/historyApi";

const AutoAssignment = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [invoiceData, setInvoiceData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [filteredData, setFilteredData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const itemsPerPage = 10;
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [historyData, setHistoryData] = useState({}); 
  const [error, setError] = useState(null);

  const getUniqueStatuses = () => {
    const statuses = invoiceData
      .map((inv) => inv.status?.toUpperCase())
      .filter(Boolean);
    return ["ALL", ...new Set(statuses)];
  };

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const response = await fetch(getAllInvoiceList, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${prengibackendtoken}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("API Response:", data);

      if (data && data.invoices && Array.isArray(data.invoices)) {
        setInvoiceData(data.invoices);
        setTotal(data.count || data.invoices.length);
      } else {
        console.error("Unexpected API response format:", data);
        setInvoiceData([]);
        toast.error("Invalid data format received from server");
      }
    } catch (error) {
      console.error("Error fetching invoices:", error);
      toast.error("Failed to fetch invoice data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  useEffect(() => {
    let filtered = [...invoiceData];

    if (searchTerm.trim() !== "") {
      filtered = filtered.filter((invoice) =>
        invoice.invoice_no?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    if (statusFilter !== "ALL") {
      filtered = filtered.filter(
        (invoice) => invoice.status?.toUpperCase() === statusFilter,
      );
    }

    setFilteredData(filtered);
    setCurrentPage(1);
  }, [searchTerm, statusFilter, invoiceData]);

  const handleStopAssignment = async (invoiceNumber) => {
    const isConfirmed = window.confirm(
      `Are you sure you want to stop auto assignment for invoice ${invoiceNumber}?`,
    );
    if (!isConfirmed) {
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(stopGuardAutomation, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${prengibackendtoken}`,
        },
        body: JSON.stringify({
          invoice_no: invoiceNumber,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`,
        );
      }

      const data = await response.json();
      toast.success(
        `Assignment stopped successfully for invoice ${invoiceNumber}`,
      );

      fetchInvoices();
    } catch (error) {
      console.error("Error stopping assignment:", error);
      toast.error(error.message || "Failed to stop assignment");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusUpper = String(status || "").toUpperCase();
    switch (statusUpper) {
      case "COMPLETED":
      case "SUCCESS":
      case "APPROVED":
        return "badge bg-success";
      case "PENDING":
      case "WAITING":
        return "badge bg-warning text-dark";
      case "PROCESSING":
      case "IN_PROGRESS":
        return "badge bg-info text-dark";
      case "FAILED":
      case "REJECTED":
      case "CANCELLED":
        return "badge bg-danger";
      case "MANUALLY_STOPPED":
        return "badge bg-secondary";
      default:
        return "badge bg-secondary";
    }
  };

  // Format date from API response
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "2-digit",
        month: "2-digit",
        day: "2-digit",
      });
    } catch (e) {
      return dateString;
    }
  };

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const handleViewHistory = async (invoice) => {
    console.log("Fetching history for invoice:", invoice.invoice_no);
    setSelectedInvoice(invoice);
    setShowHistoryModal(true);
    setLoading(true);
    setError(null);

    try {
      // Fetch data from API
      const data = await fetchInvoiceHistory(invoice.invoice_no);
      console.log("dcsdcsd",data)
      setHistoryData(data);
    } catch (err) {
      console.error("Failed to fetch history:", err);
      setError("Failed to load history");
      setHistoryData({});
    } finally {
      setLoading(false);
    }
  };


  const handleCloseHistoryModal = () => {
    setShowHistoryModal(false);
    setSelectedInvoice(null);
    setHistoryData({});
    setError(null);
  };

  return (
    <div
      className="p-2 p-sm-3 p-md-5 d-flex justify-content-center"
      style={{
        background: "linear-gradient(135deg, #fffbe6, #f7e0b5)",
        minHeight: "100vh",
      }}
    >
      <div
        className="card w-100 shadow"
        style={{ borderRadius: "12px", maxWidth: "1200px" }}
      >
        {/* Header */}
        <div
          className="card-header d-flex flex-column flex-sm-row align-items-center justify-content-between"
          style={{
            backgroundColor: "#d4a52e",
            borderTopLeftRadius: "12px",
            borderTopRightRadius: "12px",
            fontSize: "clamp(16px, 4vw, 20px)",
            padding: "12px 16px",
          }}
        >
          <div className="text-center text-sm-start fw-bold text-black mb-2 mb-sm-0">
            Auto Assignment
          </div>
          <div className="text-end" style={{ minWidth: "100px" }}>
            <strong>Total:</strong> {filteredData.length} / {invoiceData.length}
          </div>
        </div>

        <div className="card-body p-2 p-sm-3">
          {/* Filters Section */}
          <div className="mb-4 d-flex flex-column flex-sm-row gap-3">
            {/* Search Filter */}
            <div className="flex-grow-1 position-relative">
              <div className="position-absolute top-50 start-0 translate-middle-y ms-3 text-secondary">
                <FaSearch />
              </div>
              <input
                type="text"
                placeholder="Search by invoice number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-control ps-5"
                style={{ paddingLeft: "2.5rem" }}
              />
            </div>

            {/* Status Filter Dropdown */}
            <div style={{ minWidth: "200px" }}>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="form-select"
              >
                <option value="ALL">All Statuses</option>
                {getUniqueStatuses()
                  .filter((s) => s !== "ALL")
                  .map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
              </select>
            </div>

            {/* Clear Filters Button */}
            {(searchTerm || statusFilter !== "ALL") && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("ALL");
                }}
                className="btn btn-secondary"
              >
                Clear Filters
              </button>
            )}
          </div>
          {loading ? (
            <div className="d-flex justify-content-center mt-5">
              <Loader />
            </div>
          ) : (
            <>
      
              <div className="table-responsive" style={{ borderRadius: "8px" }}>
                <table
                  className="table table-bordered table-striped mb-0"
                  style={{ tableLayout: "fixed", width: "100%" }}
                >
                  <thead className="hidden md:table-header-group table-dark">
                    <tr>
                      <th style={{ width: "13%" }}>Invoice Number</th>
                      <th style={{ width: "20%" }}>Status</th>
                      <th style={{ width: "15%" }}>Created Date</th>
                      <th style={{ width: "25%" }}>Error</th>
                      <th style={{ width: "12%" }}>Action</th>
                      <th style={{ width: "15%" }}>View History</th>
                    
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedData.map((invoice, i) => (
                      <tr key={invoice.prengi_invoice_id || i}>
                        <td
                          className="d-none d-md-table-cell text-truncate"
                          style={{ maxWidth: "150px" }}
                          title={invoice.invoice_no}
                        >
                          {invoice.invoice_no || "N/A"}
                        </td>
                        <td className="d-none d-md-table-cell">
                          <span
                            className={getStatusBadge(invoice.status)}
                            style={{
                              display: "inline-block",
                              whiteSpace: "normal",
                              wordBreak: "break-word",
                              maxWidth: "100%",
                              padding: "4px 8px",
                              fontSize: "10px",
                              textAlign: "left",
                            }}
                          >
                            {invoice.status || "N/A"}
                          </span>
                        </td>
                        <td className="d-none d-md-table-cell">
                          {formatDate(invoice.created_at)}
                        </td>
                        <td className="d-none d-md-table-cell">
                          {invoice.error_message ? (
                            <span
                              className="text-danger d-block"
                              style={{
                                whiteSpace: "normal",
                                wordBreak: "break-word",
                                maxHeight: "80px",
                                overflowY: "auto",
                                padding: "4px",
                                fontSize: "0.9rem",
                                lineHeight: "1.4",
                              }}
                              title={invoice.error_message}
                            >
                              {invoice.error_message.includes("-")
                                ? invoice.error_message.split("-")[1]?.trim()
                                : invoice.error_message}
                            </span>
                          ) : (
                            "-"
                          )}
                        </td>
                        <td className="d-none d-md-table-cell">
                          <div className="d-flex gap-2">
                            {invoice.status &&
                              invoice.status.toUpperCase() === "RUNNING" && (
                                <button
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() =>
                                    handleStopAssignment(invoice.invoice_no)
                                  }
                                  disabled={loading}
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "4px",
                                    fontSize: "0.875rem",
                                    padding: "0.25rem 0.5rem",
                                  }}
                                >
                                  <FaStop size={12} />
                                  Stop
                                </button>
                              )}
                          </div>
                        </td>

                        {/* New View History column for desktop */}
                        <td className="d-none d-md-table-cell">
                          <button
                            className="btn btn-sm"
                            onClick={() => handleViewHistory(invoice)}
                            style={{
                              background:
                                "linear-gradient(135deg, #D4A52E 0%, #b88d25 100%)",
                              border: "none",
                              color: "white",
                              fontWeight: 600,
                              borderRadius: "6px",
                              padding: "4px 12px",
                              fontSize: "0.875rem",
                              transition: "all 0.3s",
                              boxShadow: "0 2px 4px rgba(212, 165, 46, 0.3)",
                            }}
                            onMouseOver={(e) => {
                              e.target.style.background =
                                "linear-gradient(135deg, #b88d25 0%, #9e761f 100%)";
                              e.target.style.transform = "scale(1.02)";
                            }}
                            onMouseOut={(e) => {
                              e.target.style.background =
                                "linear-gradient(135deg, #D4A52E 0%, #b88d25 100%)";
                              e.target.style.transform = "scale(1)";
                            }}
                          >
                            View
                          </button>
                        </td>

                        <td className="d-md-none p-2" colSpan="6">
                          
                          {/* Updated colSpan from 5 to 6 */}
                          <div
                            className="mobile-card p-2"
                            style={{
                              backgroundColor: "#fff",
                              borderRadius: "8px",
                              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                              border: "1px solid #dee2e6",
                            }}
                          >
                            <div className="d-flex justify-content-between align-items-center mb-2">
                              <strong style={{ fontSize: "1rem" }}>
                                {invoice.invoice_no || "N/A"}
                              </strong>
                              <span className={getStatusBadge(invoice.status)}>
                                {invoice.status || "N/A"}
                              </span>
                            </div>

                            <div className="mb-2 text-muted small">
                              <span className="fw-bold me-2">Created:</span>
                              {formatDate(invoice.created_at)}
                            </div>

                            <div className="mb-2">
                              <span className="fw-bold me-2 small">Error:</span>
                              {invoice.error_message ? (
                                <div
                                  className="text-danger mt-1 p-2"
                                  style={{
                                    whiteSpace: "normal",
                                    wordBreak: "break-word",
                                    backgroundColor: "#fff2f0",
                                    borderRadius: "4px",
                                    fontSize: "0.9rem",
                                    lineHeight: "1.4",
                                    maxHeight: "100px",
                                    overflowY: "auto",
                                  }}
                                  title={invoice.error_message}
                                >
                                  {invoice.error_message.includes("-")
                                    ? invoice.error_message
                                        .split("-")[1]
                                        ?.trim()
                                    : invoice.error_message}
                                </div>
                              ) : (
                                "-"
                              )}
                            </div>

                            <div className="d-flex gap-2 mt-2">
                              {invoice.status &&
                                invoice.status.toUpperCase() === "RUNNING" && (
                                  <button
                                    className="btn btn-outline-danger btn-sm flex-grow-1"
                                    onClick={() =>
                                      handleStopAssignment(invoice.invoice_no)
                                    }
                                    disabled={loading}
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      gap: "6px",
                                      fontSize: "0.9rem",
                                      padding: "0.4rem",
                                    }}
                                  >
                                    <FaStop size={12} />
                                    Stop
                                  </button>
                                )}

                              {/* New View History button for mobile */}
                              <button
                                className="btn btn-sm flex-grow-1"
                                onClick={() => handleViewHistory(invoice)}
                                style={{
                                  background:
                                    "linear-gradient(135deg, #D4A52E 0%, #b88d25 100%)",
                                  border: "none",
                                  color: "white",
                                  fontWeight: 600,
                                  borderRadius: "6px",
                                  padding: "0.4rem",
                                  fontSize: "0.9rem",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  gap: "6px",
                                }}
                              >
                                View
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Modal */}
              <ActivityHistoryModal
                show={showHistoryModal}
                onHide={handleCloseHistoryModal}
                invoiceData={selectedInvoice}
                historyData={historyData}
                loading={loading}
                error={error}
              />

              {filteredData.length === 0 &&
                !loading &&
                invoiceData.length > 0 && (
                  <div className="text-center py-5 text-secondary">
                    No invoices match your search criteria
                  </div>
                )}

              {invoiceData.length > 0 && (
                <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center mt-4 gap-3">
                  <div className="text-muted text-center text-sm-start order-2 order-sm-1 small">
                    Page {currentPage} of {totalPages}
                  </div>
                  <div className="d-flex gap-2 order-1 order-sm-2">
                    <button
                      className="btn btn-sm btn-outline-secondary px-3"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      ← Prev
                    </button>
                    <button
                      className="btn btn-sm btn-outline-secondary px-3"
                      onClick={() =>
                        setCurrentPage((p) => Math.min(totalPages, p + 1))
                      }
                      disabled={currentPage === totalPages}
                    >
                      Next →
                    </button>
                  </div>
                </div>
              )}

              {/* Empty State */}
              {paginatedData.length === 0 && !loading && (
                <div
                  className="d-flex flex-column align-items-center justify-content-center mt-5"
                  style={{ minHeight: "300px" }}
                >
                  <img
                    src={NoData}
                    alt="No data"
                    style={{
                      width: "clamp(150px, 40vw, 200px)",
                      maxWidth: "100%",
                      height: "auto",
                    }}
                  />
                  <h5 className="text-muted mt-3 text-center px-3 small">
                    No invoices found.
                  </h5>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AutoAssignment;
