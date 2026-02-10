import React, { useState, useEffect } from "react";
import { Form, Row, Col, Button, Container, Spinner } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  guardSwiftWorkList,
  updateGuardSwiftWork,
} from "../../Networking/APIs/gaurdSwiftWorkApi";

export const UpdateGuardShiftWork = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();
  const { GuardData } = useSelector((state) => state.guardSwiftWorkListSlice);

  const guardData = GuardData.data ? GuardData.data[0] : null;

  //console.log(id, guardData, "guardData");

  const [formData, setFormData] = useState({
    guard_name: "",
    guard_email: "",
    invoice_no: "",
    guard_contact_info: "",
    job_assignment: "",
    date_worked: "",
    hours_worked: "",
    work_location: "",
    agreed_rate: "",
    total_amount_due: "",
    net_terms: "",
    payment_due_date: "",
    payment_method: "",
    bank_name: "",
    account_no: "",
    routing_no: "",
    supervisor_signature: "",
    guard_signature: "",
    payment_status: "",
    payment_date: "",
    payment_paid_date: "",
  });

  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    dispatch(guardSwiftWorkList(id));
  }, []);

  useEffect(() => {
    const formatDate = (dateString) => {
      if (!dateString) return "";
      const d = new Date(dateString);
      if (isNaN(d)) return "";
      return d.toISOString().split("T")[0];
    };

    if (guardData) {
      setFormData({
        guard_name: guardData.guard_name || "",
        guard_email: guardData.guard_email || "",
        invoice_no: guardData.invoice_no || "",
        guard_contact_info: guardData.guard_contact_info || "",
        job_assignment: guardData.job_assignment || "",
        date_worked: formatDate(guardData.date_worked),
        hours_worked: guardData.hours_worked || "",
        work_location: guardData.work_location || "",
        agreed_rate: guardData.agreed_rate || "",
        total_amount_due: guardData.total_amount_due || "",
        net_terms: guardData.net_terms || "",
        payment_due_date: formatDate(guardData.payment_due_date),
        payment_method: guardData.payment_method || "",
        bank_name: guardData.bank_name || "",
        account_no: guardData.account_no || "",
        routing_no: guardData.routing_no || "",
        supervisor_signature: guardData.supervisor_signature || "",
        guard_signature: guardData.guard_signature || "",
        payment_status: guardData.payment_status || "",
        payment_date: formatDate(guardData.payment_date),

        payment_paid_date: guardData.payment_paid_date
          ? formatDate(guardData.payment_paid_date)
          : "",
      });
    }
  }, [guardData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      let updated = { ...prev, [name]: value };

      // --- Payment Status Logic ---
      if (name === "payment_status") {
        updated.payment_status = value;

        if (value !== "paid") {
          updated.payment_paid_date = "";
        }
      }

      // --- Auto Calculate Total Amount ---
      const hours =
        name === "hours_worked"
          ? parseFloat(value)
          : parseFloat(prev.hours_worked) || 0;

      const rate =
        name === "agreed_rate"
          ? parseFloat(value)
          : parseFloat(prev.agreed_rate) || 0;

      updated.total_amount_due = (hours * rate).toFixed(2);

      // --- Auto Payment Due Date (Net Terms Logic) ---
      const netDays =
        parseInt(name === "net_terms" ? value : prev.net_terms) || 0;

      const workedDate = name === "date_worked" ? value : prev.date_worked;

      if (workedDate && netDays > 0) {
        const due = new Date(workedDate);
        due.setDate(due.getDate() + netDays);
        updated.payment_due_date = due.toISOString().split("T")[0];
      }

      // --- Auto Invoice Number ---
      if (
        name === "date_worked" &&
        value &&
        !prev.invoice_no.includes("INV-")
      ) {
        const formatted = value.replace(/-/g, "");
        const random = Math.floor(1000 + Math.random() * 9000);
        updated.invoice_no = `INV-${formatted}-${random}`;
      }

      // --- Reset Bank Fields if not Direct Deposit ---
      if (name === "payment_method" && value !== "direct deposit") {
        updated.bank_name = "";
        updated.account_no = "";
        updated.routing_no = "";
      }

      return updated;
    });
  };

  const getChangedFields = (original, updated) => {
    const changed = {};

    Object.keys(updated).forEach((key) => {
      if (updated[key] !== original[key]) {
        changed[key] = updated[key];
      }
    });

    return changed;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const original = {
        guard_name: guardData.guard_name || "",
        guard_email: guardData.guard_email || "",
        guard_contact_info: guardData.guard_contact_info || "",
        job_assignment: guardData.job_assignment || "",
        date_worked: guardData.date_worked?.split("T")[0] || "",
        hours_worked: guardData.hours_worked || "",
        work_location: guardData.work_location || "",
        agreed_rate: guardData.agreed_rate || "",
        total_amount_due: guardData.total_amount_due || "",
        net_terms: guardData.net_terms || "",
        payment_due_date: guardData.payment_due_date?.split("T")[0] || "",
        payment_method: guardData.payment_method || "",
        bank_name: guardData.bank_name || "",
        account_no: guardData.account_no || "",
        routing_no: guardData.routing_no || "",
        supervisor_signature: guardData.supervisor_signature || "",
        guard_signature: guardData.guard_signature || "",
        payment_status: guardData.payment_status || "",
        payment_date: guardData.payment_date?.split("T")[0] || "",
        payment_paid_date: guardData.payment_paid_date
          ? guardData.payment_paid_date.split("T")[0]
          : "",
      };

      const changedFields = getChangedFields(original, formData);

      // Enforce payment date requirement when marked as paid
      if (formData.payment_status === "paid") {
        if (!formData.payment_paid_date) {
          toast.error("Please select a payment paid date.");
          setLoading(false);
          return;
        }
      } else {
        // Explicitly clear paid date when status is not paid
        changedFields.payment_paid_date = null;
      }

      // Add ID always (needed for backend)
      changedFields.id = guardData.id;

      if (Object.keys(changedFields).length <= 1) {
        toast.info("No changes made.");
        setLoading(false);
        return;
      }

      const result = await dispatch(
        updateGuardSwiftWork(changedFields)
      ).unwrap();

      toast.success("Shift work updated successfully!");
      setTimeout(() => navigate("/guard-swift-work-list"), 1000);
    } catch (error) {
      toast.error(error.message || "Failed to update shift");
      console.error("Update error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!guardData) {
    return (
      <Container className="text-center mt-5">
        <Spinner animation="border" />
        <p>Loading shift details...</p>
      </Container>
    );
  }

  return (
    <Container
      className="container mt-4 mb-5 mx-auto"
      style={{ maxWidth: "720px" }}
    >
      <div className="d-flex justify-content-between align-items-center my-4">
        <h3 className="fw-bold text-dark">Update Guard Shift Work</h3>
        {!isEditing && (
          <Button
            variant="primary"
            onClick={() => setIsEditing(true)}
            size="sm"
          >
            <i className="bi bi-pencil me-2"></i> Edit
          </Button>
        )}
      </div>
      <hr style={{ borderTop: "3px solid #007bff" }} />

      <Form onSubmit={handleSubmit}>
        <fieldset disabled={!isEditing}>
          <Row className="mb-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Guard Name</Form.Label>
                <Form.Control
                  type="text"
                  name="guard_name"
                  value={formData.guard_name}
                  onChange={handleChange}
                  required
                  size="sm"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Guard Email</Form.Label>
                <Form.Control
                  type="email"
                  name="guard_email"
                  value={formData.guard_email}
                  onChange={handleChange}
                  required
                  size="sm"
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Invoice No</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.invoice_no}
                  readOnly
                  className="bg-light"
                  size="sm"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Contact Info</Form.Label>
                <Form.Control
                  type="text"
                  name="guard_contact_info"
                  value={formData.guard_contact_info}
                  onChange={handleChange}
                  required
                  size="sm"
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Job Assignment</Form.Label>
                <Form.Control
                  type="text"
                  name="job_assignment"
                  value={formData.job_assignment}
                  onChange={handleChange}
                  required
                  size="sm"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Work Location</Form.Label>
                <Form.Control
                  type="text"
                  name="work_location"
                  value={formData.work_location}
                  onChange={handleChange}
                  required
                  size="sm"
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-3">
            <Col md={4}>
              <Form.Group>
                <Form.Label>Date Worked</Form.Label>
                <Form.Control
                  type="date"
                  name="date_worked"
                  value={formData.date_worked}
                  onChange={handleChange}
                  required
                  size="sm"
                />
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Hours Worked</Form.Label>
                <Form.Control
                  type="number"
                  step="0.1"
                  name="hours_worked"
                  value={formData.hours_worked}
                  onChange={handleChange}
                  required
                  size="sm"
                />
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Agreed Rate ($/hr)</Form.Label>
                <Form.Control
                  type="number"
                  step="0.01"
                  name="agreed_rate"
                  value={formData.agreed_rate}
                  onChange={handleChange}
                  required
                  size="sm"
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Total Amount Due ($)</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.total_amount_due}
                  readOnly
                  className="bg-success text-white fw-bold"
                  size="sm"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Net Terms (days)</Form.Label>
                <Form.Select
                  name="net_terms"
                  value={formData.net_terms}
                  onChange={handleChange}
                  required
                  size="sm"
                >
                  <option value="">Select</option>
                  <option value="7">Net 7</option>
                  <option value="15">Net 15</option>
                  <option value="30">Net 30</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Payment Due Date</Form.Label>
                <Form.Control
                  type="date"
                  value={formData.payment_due_date}
                  readOnly
                  size="sm"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Payment Method</Form.Label>
                <Form.Select
                  name="payment_method"
                  value={formData.payment_method}
                  onChange={handleChange}
                  required
                  size="sm"
                >
                  <option value="">Select</option>
                  <option value="direct deposit">Direct Deposit</option>
                  <option value="check">Check</option>
                  <option value="other">Other</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          {formData.payment_method === "direct deposit" && (
            <Row className="mb-3">
              <Col md={4}>
                <Form.Label>Bank Name</Form.Label>
                <Form.Control
                  placeholder="Bank Name"
                  name="bank_name"
                  value={formData.bank_name}
                  onChange={handleChange}
                  size="sm"
                />
              </Col>
              <Col md={4}>
                <Form.Label>Account No</Form.Label>
                <Form.Control
                  placeholder="Account No"
                  name="account_no"
                  value={formData.account_no}
                  onChange={handleChange}
                  size="sm"
                />
              </Col>
              <Col md={4}>
                <Form.Label>Routing No</Form.Label>
                <Form.Control
                  placeholder="Routing No"
                  name="routing_no"
                  value={formData.routing_no}
                  onChange={handleChange}
                  size="sm"
                />
              </Col>
            </Row>
          )}

          <Row className="mb-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Payment Status</Form.Label>
                <Form.Select
                  name="payment_status"
                  value={formData.payment_status}
                  onChange={handleChange}
                  required
                  size="sm"
                  className={
                    formData.payment_status === "unpaid"
                      ? "bg-danger text-white"
                      : formData.payment_status === "paid"
                        ? "bg-success text-white"
                        : ""
                  }
                >
                  <option value="" className="bg-white text-dark">
                    Select Status
                  </option>
                  <option value="unpaid" className="bg-white text-dark">
                    Unpaid
                  </option>
                  <option value="paid" className="bg-white text-dark">
                    Paid
                  </option>

                </Form.Select>
              </Form.Group>
            </Col>

            {formData.payment_status === "paid" && (
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Payment Paid Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="payment_paid_date"
                    value={formData.payment_paid_date}
                    onChange={handleChange}
                    size="sm"
                    required
                  />
                </Form.Group>
              </Col>
            )}
          </Row>

          <Row className="mb-4">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Supervisor Signature</Form.Label>
                <Form.Control
                  type="text"
                  name="supervisor_signature"
                  value={formData.supervisor_signature}
                  onChange={handleChange}
                  required
                  size="sm"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Guard Signature</Form.Label>
                <Form.Control
                  type="text"
                  name="guard_signature"
                  value={formData.guard_signature}
                  onChange={handleChange}
                  required
                  size="sm"
                />
              </Form.Group>
            </Col>
          </Row>

        </fieldset>
        <div className="d-flex gap-3">
          {isEditing ? (
            <>
              <Button
                variant="primary"
                type="submit"
                disabled={loading}
                size="sm"
              >
                {loading ? "Updating..." : "Update Shift"}
              </Button>
              <Button
                variant="secondary"
                onClick={() => setIsEditing(false)}
                size="sm"
              >
                Cancel
              </Button>
            </>
          ) : (
            <Button variant="secondary" onClick={() => navigate(-1)} size="sm">
              Back
            </Button>
          )}
        </div>
      </Form >
    </Container >
  );
};
