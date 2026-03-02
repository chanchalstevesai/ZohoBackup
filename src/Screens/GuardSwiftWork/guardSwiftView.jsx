import React, { useEffect, useState } from "react";
import { Table, Spinner, Row, Col, Form, Modal, Button } from "react-bootstrap";
import axiosInstance from "../../Component/Interceptor";
import { GuardShiftListEndpoint } from "../../Networking/APIs/NWconfig";
import { exportToExcel } from "../../Component/exportToExcel";
import { guardSwiftWorkList } from "../../Networking/APIs/gaurdSwiftWorkApi";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export const GuardSwiftWorkList = () => {
  const [shiftData, setShiftData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRows, setSelectedRows] = useState([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [filters, setFilters] = useState({
    method: "all",
    status: "all",
    due_from: "",
    due_to: "",
    search: "",
  });

  const toggleRowSelection = (id) => {
    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const toggleSelectAll = () => {
    if (selectedRows.length === shiftData.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(shiftData.map((item) => item.id));
    }
  };

  const handleDeleteClick = () => {
    if (selectedRows.length > 0) {
      setShowDeleteModal(true);
    }
  };

  const handleCloseModal = () => {
    setShowDeleteModal(false);
  };

  const confirmDelete = async () => {
    setIsDeleting(true);

    try {
      await axiosInstance.delete(`/guard-shift/work`, {
        data: { ids: selectedRows },
      });

      toast.success("Selected records deleted successfully!");
      setSelectedRows([]);
      setTimeout(() => {
        window.location.reload();
      }, 600);
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("Failed to delete records!");
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const handleView = async (id) => {
    try {
      const res = await dispatch(guardSwiftWorkList(id)).unwrap();
      //console.log(res, "res");
      navigate(`/update-guard-shift-work/${id}`);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const fetchShiftWork = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get(GuardShiftListEndpoint, {
        params: {
          method: filters.method,
          status: filters.status,
          ...(filters.search && { search: filters.search }),
          ...(filters.due_from && { payment_due_from: filters.due_from }),
          ...(filters.due_to && { payment_due_to: filters.due_to }),
        },
      });

      setShiftData(res.data.data || []);
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShiftWork();
  }, [filters]);

  // useEffect(() => {
  //   fetchShiftWork();
  // }, [filters]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const capitalize = (text) =>
    text ? text.charAt(0).toUpperCase() + text.slice(1) : "-";

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    if (isNaN(date)) return "-";

    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    const yy = String(date.getFullYear()).slice(-2);

    return `${mm}/${dd}/${yy}`;
  };

  return (
    <div className="container py-4">
      <div className="d-flex flex-column flex-lg-row justify-content-between align-items-start align-items-lg-center gap-3 mb-4">
        <h3 className="fw-bold text-dark mb-0">
          <i className="bi bi-shield-lock-fill me-2 text-danger"></i>
          Guard Shift Work Entries
        </h3>

        <div className="d-flex flex-column justify-end flex-sm-row gap-2 w-100 w-lg-auto">
          <button
            className="btn btn-danger d-flex align-items-center justify-content-center gap-2 py-2"
            disabled={selectedRows.length === 0}
            onClick={handleDeleteClick}
            style={{ minWidth: selectedRows.length > 0 ? "auto" : "140px" }}
          >
            <i className="bi bi-trash3"></i>
            <span className="d-inline">
              Delete Selected{" "}
              {selectedRows.length > 0 && `(${selectedRows.length})`}
            </span>
          </button>

          <button
            className="btn btn-success d-flex align-items-center justify-content-center gap-2 py-2"
            onClick={() => exportToExcel(shiftData)}
            style={{ minWidth: "140px" }}
          >
            <i className="bi bi-file-earmark-excel"></i>
            <span className="d-inline">Export Excel</span>
          </button>
        </div>
      </div>

      <div className="border rounded p-3 mb-4 shadow-sm bg-light">
        <Row>
          <Col md={2}>
            <Form.Label>Method</Form.Label>
            <Form.Select
              name="method"
              value={filters.method}
              onChange={handleFilterChange}
            >
              <option value="all">All</option>
              <option value="direct deposit">Direct Deposit</option>
              <option value="check">Check</option>
              <option value="other">Other</option>
            </Form.Select>
          </Col>

          <Col md={2}>
            <Form.Label>Status</Form.Label>
            <Form.Select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
            >
              <option value="all">All</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
            </Form.Select>
          </Col>

          <Col md={2}>
            <Form.Label>Due From</Form.Label>
            <Form.Control
              type="date"
              name="due_from"
              value={filters.due_from}
              onChange={handleFilterChange}
            />
          </Col>

          <Col md={2}>
            <Form.Label>Due To</Form.Label>
            <Form.Control
              type="date"
              name="due_to"
              value={filters.due_to}
              onChange={handleFilterChange}
            />
          </Col>

          <Col md={3}>
            <Form.Label>Search</Form.Label>
            <Form.Control
              type="text"
              name="search"
              placeholder="Search by name, email, invoice "
              value={filters.search}
              onChange={handleFilterChange}
            />
          </Col>
        </Row>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="danger" />
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-striped text-nowrap">
            <thead className="table-dark">
              <tr>
                <th>
                  <input
                    type="checkbox"
                    checked={
                      shiftData.length > 0 &&
                      selectedRows.length === shiftData.length
                    }
                    onChange={toggleSelectAll}
                  />
                </th>

                <th>View</th>
                <th>Payment Status</th>
                <th>Payment Paid Date</th>
                <th>Guard Name</th>
                <th>Guard Contact Info</th>
                <th>Job/Assignment</th>
                <th>Invoice Number</th>
                <th>Date Worked</th>
                <th>Hours Worked</th>
                <th>Location of Work</th>
                <th>Agreed Rate</th>
                <th>Total Amount Due</th>
                <th>Net Terms(days)</th>
                <th>Payment Due Date</th>
                <th>Payment Method</th>
                <th>Bank Name</th>
                <th>Account Number</th>
                <th>Routing Number</th>
                <th>Supervisor Signature/Date</th>
                <th>Guard Signature/Date</th>
              </tr>
            </thead>

            <tbody>
              {shiftData.length === 0 ? (
                <tr>
                  <td colSpan="21" className="text-center py-3">
                    No records found
                  </td>
                </tr>
              ) : (
                shiftData.map((item) => (
                  <tr key={item.id} className="text-center">
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedRows.includes(item.id)}
                        onChange={() => toggleRowSelection(item.id)}
                      />
                    </td>

                    <td>
                      <button
                        className="border-0 bg-transparent text-success d-flex align-items-center justify-content-center"
                        style={{ width: "32px", height: "32px" }}
                        onClick={() => handleView(item.id)}
                        title="View"
                      >
                        <i className="bi bi-eye fs-6"></i>
                        <span className="visually-hidden">View</span>
                      </button>
                    </td>

                    <td>{capitalize(item.payment_status)}</td>
                    <td>{formatDate(item.payment_paid_date)}</td>
                    <td>{item.guard_name || "-"}</td>
                    <td>{item.guard_contact_info || "-"}</td>
                    <td>{item.job_assignment || "-"}</td>
                    <td>{item.invoice_no || "-"}</td>
                    <td>{formatDate(item.date_worked || "-")}</td>
                    <td>{item.hours_worked || "-"}</td>
                    <td>{item.work_location || "-"}</td>
                    <td>${item.agreed_rate || "0"}</td>
                    <td>${item.total_amount_due || "0"}</td>
                    <td>{item.net_terms || "-"}</td>
                    <td>{formatDate(item.payment_due_date || "-")}</td>
                    <td>{capitalize(item.payment_method || "-")}</td>
                    <td>{item.bank_name || "-"}</td>
                    <td>{item.account_no || "-"}</td>
                    <td>{item.routing_no || "-"}</td>
                    <td>{item.supervisor_signature || "-"}</td>
                    <td>{item.guard_signature || "-"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* React Bootstrap Modal */}
      <Modal show={showDeleteModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          Are you sure you want to delete the selected records?
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            Cancel
          </Button>

          <Button
            variant="danger"
            onClick={confirmDelete}
            disabled={isDeleting}
          >
            {isDeleting ? "Deleting..." : "Yes, Delete"}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};
