import * as XLSX from "xlsx-js-style";
import { saveAs } from "file-saver";

const toTitleCase = (value) => {
  if (value === null || value === undefined) return "";
  const str = value.toString().trim();
  if (!str) return "";
  return str.replace(/\w\S*/g, (txt) => {
    return txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase();
  });
};

const formatDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (isNaN(date)) return "";
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const yyyy = date.getFullYear();
  return `${mm}-${dd}-${yyyy}`;
};

export const exportToExcel = (data) => {
  if (!data || data.length === 0) {
    alert("No data to export");
    return;
  }

  const headers = [
    "Guard Name",
    "Guard Contact Info",
    "Job/Assignment",
    "Invoice Number",
    "Date Worked",
    "Hours Worked",
    "Location of Work",
    "Agreed Rate",
    "Total Amount Due",
    "Net Terms (days)",
    "Payment Due Date",
    "Payment Method",
    "Bank Name",
    "Account Number",
    "Routing Number",
    "Supervisor Signature / Date",
    "Guard Signature / Date",
    "Payment Status",
    "Payment Paid Date",
  ];

  const rows = data.map((item) => [
    toTitleCase(item.guard_name),
    item.guard_contact_info || "",
    toTitleCase(item.job_assignment),
    item.invoice_no || "",
    formatDate(item.date_worked),
    item.hours_worked || "",
    toTitleCase(item.work_location),
    item.agreed_rate || "",
    item.total_amount_due || "",
    item.net_terms || "",
    formatDate(item.payment_due_date),
    toTitleCase(item.payment_method || ""),
    toTitleCase(item.bank_name),
    item.account_no || "",
    item.routing_no || "",
    toTitleCase(item.supervisor_signature),
    toTitleCase(item.guard_signature),
    toTitleCase(item.payment_status || ""),
    formatDate(item.payment_paid_date),
  ]);

  const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);

  const filterRange = XLSX.utils.encode_range({
    s: { r: 0, c: 0 },
    e: { r: rows.length, c: headers.length - 1 },
  });
  worksheet["!autofilter"] = { ref: filterRange };

  // Header styling
  headers.forEach((header, index) => {
    const cell = XLSX.utils.encode_cell({ r: 0, c: index });
    worksheet[cell].s = {
      font: { bold: true, sz: 12 },
      alignment: { horizontal: "center" },
    };
  });

  // Auto width for all columns
  worksheet["!cols"] = headers.map((h, i) => {
    const maxLength = Math.max(
      h.length,
      ...rows.map((row) =>
        row[i]
          ? row[i] instanceof Date
            ? 12 // Approx length for mm/dd/yyyy
            : row[i].toString().length
          : 0
      )
    );
    return { wch: maxLength + 2 };
  });

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Guard Shift Work");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const fileData = new Blob([excelBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  saveAs(fileData, `GuardShiftWork_${Date.now()}.xlsx`);
};
