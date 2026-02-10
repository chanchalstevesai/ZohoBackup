import React, { useState } from "react";
import { Form, Row, Col, Button, Alert, Container } from "react-bootstrap";
import axiosInstance from "../../Component/Interceptor";
import { GuardshiftworkEndpoint } from "../../Networking/APIs/NWconfig";
import { toast } from "react-toastify";

const createInitialFormState = () => ({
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
});

export const GuardShiftWork = () => {
  const [formData, setFormData] = useState(createInitialFormState());

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      let updatedData = { ...prev, [name]: value };

      if (name === "date_worked" && value) {
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        const formattedDate = value.replace(/-/g, "");
        updatedData.invoice_no = `INV-${formattedDate}-${randomNum}`;
      }

      const hours =
        parseFloat(name === "hours_worked" ? value : prev.hours_worked) || 0;
      const rate =
        parseFloat(name === "agreed_rate" ? value : prev.agreed_rate) || 0;
      updatedData.total_amount_due = (hours * rate).toFixed(2);

      const netDays = parseInt(name === "net_terms" ? value : prev.net_terms);
      const dateWorked = name === "date_worked" ? value : prev.date_worked;
      if (dateWorked && netDays) {
        const dueDate = new Date(dateWorked);
        dueDate.setDate(dueDate.getDate() + netDays);
        updatedData.payment_due_date = dueDate.toISOString().split("T")[0];
      }

      if (name === "payment_method" && value !== "direct deposit") {
        updatedData.bank_name = "";
        updatedData.account_no = "";
        updatedData.routing_no = "";
      }

      return updatedData;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    //console.log(formData, "formData");

    try {
      const response = await axiosInstance.post(
        GuardshiftworkEndpoint,
        formData
      );

      if (response.status === 201) {
        toast.success(response.data.msg);
        setFormData(createInitialFormState());
      } else {
        toast.info("Shift work processed, please verify the entry.");
      }
      //console.log(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container
      className="container mt-4 mb-5 mx-auto"
      style={{ maxWidth: "720px" }}
    >
      <div className="text-center my-4">
        <h3 className="fw-bold text-dark">
          <i className="bi bi-clock-history me-2 text-danger"></i>
          Guard Shift Work Form
        </h3>
        <hr className="" style={{ borderTop: "2px solid #dc3545" }} />
      </div>

      <Form onSubmit={handleSubmit}>
        <Row className="mb-3">
          <Col md={6}>
            <Form.Group controlId="guard_name">
              <Form.Label>Guard Name</Form.Label>
              <Form.Control
                type="text"
                name="guard_name"
                value={formData.guard_name}
                onChange={handleChange}
                required
                placeholder="Enter guard name"
                size="sm"
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group controlId="guard_email">
              <Form.Label>Guard Email</Form.Label>
              <Form.Control
                type="email"
                name="guard_email"
                value={formData.guard_email}
                onChange={handleChange}
                required
                placeholder="Enter email"
                size="sm"
              />
            </Form.Group>
          </Col>
        </Row>

        <Row className="mb-3">
          <Col md={6}>
            <Form.Group controlId="invoice_no">
              <Form.Label>Invoice No</Form.Label>
              <Form.Control
                type="text"
                name="invoice_no"
                value={formData.invoice_no}
                onChange={handleChange}
                disabled
                placeholder="Invoice number will be auto-generated"
                size="sm"
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group controlId="guard_contact_info">
              <Form.Label>Contact Info</Form.Label>
              <Form.Control
                type="text"
                name="guard_contact_info"
                value={formData.guard_contact_info}
                onChange={handleChange}
                required
                placeholder="Phone or other contact"
                size="sm"
              />
            </Form.Group>
          </Col>
        </Row>

        <Row className="mb-3">
          <Col md={12}>
            <Form.Group controlId="job_assignment">
              <Form.Label>Job Assignment</Form.Label>
              <Form.Control
                type="text"
                name="job_assignment"
                value={formData.job_assignment}
                onChange={handleChange}
                required
                placeholder="Job details"
                size="sm"
              />
            </Form.Group>
          </Col>
        </Row>

        <Row className="mb-3">
          <Col md={4}>
            <Form.Group controlId="date_worked">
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
            <Form.Group controlId="hours_worked">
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
            <Form.Group controlId="work_location">
              <Form.Label>Work Location</Form.Label>
              <Form.Control
                type="text"
                name="work_location"
                value={formData.work_location}
                onChange={handleChange}
                required
                placeholder="Location"
                size="sm"
              />
            </Form.Group>
          </Col>
        </Row>

        <Row className="mb-3">
          <Col md={4}>
            <Form.Group controlId="agreed_rate">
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
          <Col md={4}>
            <Form.Group controlId="total_amount_due">
              <Form.Label>Total Amount Due ($)</Form.Label>
              <Form.Control
                type="number"
                step="0.01"
                name="total_amount_due"
                value={formData.total_amount_due}
                onChange={handleChange}
                required
                size="sm"
              />
            </Form.Group>
          </Col>
          <Col md={4}>
            <Form.Group controlId="net_terms">
              <Form.Label>Net Terms (days)</Form.Label>
              <Form.Select
                name="net_terms"
                value={formData.net_terms}
                onChange={handleChange}
                required
                size="sm"
              >
                <option value="">Select Net Terms</option>
                <option value="7">7 days</option>
                <option value="15">15 days</option>
                <option value="30">30 days</option>
              </Form.Select>
            </Form.Group>
          </Col>
        </Row>

        <Row className="mb-3">
          <Col md={6}>
            <Form.Group controlId="payment_due_date">
              <Form.Label>Payment Due Date</Form.Label>
              <Form.Control
                type="date"
                name="payment_due_date"
                value={formData.payment_due_date}
                onChange={handleChange}
                required
                disabled
                size="sm"
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group controlId="payment_method">
              <Form.Label>Payment Method</Form.Label>
              <Form.Select
                name="payment_method"
                value={formData.payment_method}
                onChange={handleChange}
                required
                size="sm"
              >
                <option value="">Select Payment Method</option>
                <option value="direct deposit">Direct Deposit</option>
                <option value="check">Check</option>
                <option value="other">Other</option>
              </Form.Select>
            </Form.Group>
          </Col>
        </Row>

        <Row className="mb-3">
          <Col md={4}>
            <Form.Group controlId="bank_name">
              <Form.Label>Bank Name</Form.Label>
              <Form.Control
                type="text"
                name="bank_name"
                value={formData.bank_name}
                onChange={handleChange}
                disabled={formData.payment_method !== "direct deposit"}
                placeholder="Enter bank name"
                size="sm"
              />
            </Form.Group>
          </Col>
          <Col md={4}>
            <Form.Group controlId="account_no">
              <Form.Label>Account No</Form.Label>
              <Form.Control
                type="text"
                name="account_no"
                value={formData.account_no}
                onChange={handleChange}
                disabled={formData.payment_method !== "direct deposit"}
                placeholder="Enter account number"
                size="sm"
              />
            </Form.Group>
          </Col>
          <Col md={4}>
            <Form.Group controlId="routing_no">
              <Form.Label>Routing No</Form.Label>
              <Form.Control
                type="text"
                name="routing_no"
                value={formData.routing_no}
                onChange={handleChange}
                disabled={formData.payment_method !== "direct deposit"}
                placeholder="Enter routing number"
                size="sm"
              />
            </Form.Group>
          </Col>
        </Row>

        <Row className="mb-3">
          <Col md={6}>
            <Form.Group controlId="supervisor_signature">
              <Form.Label>Supervisor Signature</Form.Label>
              <Form.Control
                type="text"
                name="supervisor_signature"
                value={formData.supervisor_signature}
                onChange={handleChange}
                placeholder="Supervisor signature"
                required
                size="sm"
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group controlId="guard_signature">
              <Form.Label>Guard Signature</Form.Label>
              <Form.Control
                type="text"
                name="guard_signature"
                value={formData.guard_signature}
                onChange={handleChange}
                placeholder="Guard signature"
                required
                size="sm"
              />
            </Form.Group>
          </Col>
        </Row>

        <Button variant="primary" type="submit" disabled={loading} size="sm">
          {loading ? "Submitting..." : "Submit"}
        </Button>
      </Form>
    </Container>
  );
};
