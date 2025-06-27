import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";


export const exportErrorDataToExcel = (emailFailures: any[], smsFailures: any[]) => {
  const emailSheet = XLSX.utils.json_to_sheet(emailFailures);
  const smsSheet = XLSX.utils.json_to_sheet(smsFailures);

  const wb = XLSX.utils.book_new();
  if (emailFailures.length) XLSX.utils.book_append_sheet(wb, emailSheet, "Email Failures");
  if (smsFailures.length) XLSX.utils.book_append_sheet(wb, smsSheet, "SMS Failures");

  const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  saveAs(new Blob([wbout], { type: "application/octet-stream" }), "FailureReport.xlsx");
};




export const exportErrorDataToPDF = (emailFailures: any[], smsFailures: any[]) => {
  const doc: any = new jsPDF();

  if (emailFailures.length) {
    autoTable(doc, {
      startY: 10,
      head: [["Full Name", "Employee No", "Email", "Personal Email", "Error Message"]],
      body: emailFailures.map((item: any) => [
        item.full_name,
        item.employee_number,
        item.email,
        item.personal_email,
        item.error_message,
      ]),
      theme: "striped",
      headStyles: { fillColor: [114, 124, 245] },
    });
  }

  if (smsFailures.length) {
    autoTable(doc, {
      startY: doc.lastAutoTable?.finalY! + 10,
      head: [["Full Name", "Employee No", "Phone No", "Error Message"]],
      body: smsFailures.map((item: any) => [
        item.full_name,
        item.employee_number,
        item.phone_number,
        item.error_message,
      ]),
      theme: "striped",
      headStyles: { fillColor: [245, 87, 87] },
    });
  }

  doc.save("FailureReport.pdf");
};
