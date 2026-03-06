
import { InvoiceHistory, prengibackendtoken } from "./NWconfig";

export const fetchInvoiceHistory = async (invoiceNo) => {
  try {

    const url = InvoiceHistory(invoiceNo);
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${prengibackendtoken}`,
        "Content-Type": "application/json",
      },
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error("5. Error response:", errorText);
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();

    return data;
  } catch (error) {
    console.error("Error in fetchInvoiceHistory:", error);
    throw error;
  }
};