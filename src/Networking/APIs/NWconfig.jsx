export const BaseURl = "https://api.securityguardbank.com";

// export const BaseURl = "https://6a15-182-70-240-84.ngrok-free.app";

// export const BaseURl = "https://922d-182-70-240-84.ngrok-free.app/"; 


export const submitRegistration = "subcontractor/application"; //Submit subcontactor application

export const userDetail = "subcontractor/guard"; //Get the guard details by id

export const Login = "subcontractor/login";

export const Approvedsubmit = "subcontractor/change-guard-status"; //change  the guard application status

export const Approved_Decline_list = "subcontractor/all-guards"; //Get the guard list

export const Fastguard_IDForm = "subcontractor/fastguard-badge"; //Generate the fastguard id badge

export const Delete_Not_Aprroved = "subcontractor/guard";  //Delete the guard by id

export const Notes = "subcontractor/update-notes"; //Update the guard notes 

export const Guardprice = "subcontractor/guard-price";  //Get the guard price list

export const UpdateGuardPrice = "subcontractor/update-guard-price"; //Update the guard price

export const UploadDocs = "subcontractor/presign-upload";


//guardShift
export const GuardshiftworkEndpoint = "guard-shift/work";  // Add guard shift entry

export const GuardShiftListEndpoint = "guard-shift/works";  //Get all entries

export const GuardSwiftWorkView = "guard-shift/works";

export const updateGuardSwiftWorkEndPoint = "guard-shift/work";


// PREGI BACKEND TOKEN
 export const PrengiBaseURl = "http://192.168.1.6:5001"; // Prengi BaseURl

 export const prengibackendtoken = "prg_qX8FzK2w9M5JdL7P0cS6yA4rE3VnB1HUmT";

 export const getAllInvoiceList = "https://api.jointopsus.com/prengi/invoice/list"; // server url
// export const getAllInvoiceList = `${PrengiBaseURl}/prengi/invoice/list`;

 export const stopGuardAutomation = "https://api.jointopsus.com/prengi/stop-guard-assignment"; // server url
//  export const stopGuardAutomation = `${PrengiBaseURl}/prengi/stop-guard-assignment`;


export const InvoiceHistory = (invoiceNO) => `https://api.jointopsus.com/prengi/history?invoice_no=${invoiceNO}`; //server
// export const InvoiceHistory = (invoiceNO) => `${PrengiBaseURl}/prengi/history?invoice_no=${invoiceNO}`;




 

