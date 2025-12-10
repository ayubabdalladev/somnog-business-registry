import { jsPDF } from "jspdf";

type LicensePdfData = {
  applicationNumber?: string | null;
  licenseNumber: string;
  licenseIssuedAt?: string | null;
  businessName?: string | null;
  industry?: string | null;
  city?: string | null;
  applicantName?: string | null;
  applicantEmail?: string | null;
  status?: string | null;
};

const formatDate = (value?: string | null) => {
  if (!value) return "N/A";
  try {
    return new Date(value).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return value;
  }
};

export const downloadLicensePdf = (data: LicensePdfData) => {
  if (!data.licenseNumber) return;

  const doc = new jsPDF();
  const margin = 16;
  let cursorY = margin;

  // Header
  doc.setFillColor(18, 82, 47);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 36, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text("Business License Certificate", margin, 22);
  doc.setFontSize(11);
  doc.text(`Status: ${data.status ?? "APPROVED"}`, margin, 30);

  doc.setTextColor(34, 34, 34);
  cursorY = 48;

  doc.setFontSize(12);
  doc.text("License Details", margin, cursorY);
  cursorY += 8;
  doc.setFontSize(10);
  doc.text(`License Number: ${data.licenseNumber}`, margin, cursorY);
  cursorY += 7;
  doc.text(`Application Number: ${data.applicationNumber ?? "N/A"}`, margin, cursorY);
  cursorY += 7;
  doc.text(`Issue Date: ${formatDate(data.licenseIssuedAt)}`, margin, cursorY);
  cursorY += 12;

  doc.setFontSize(12);
  doc.text("Business", margin, cursorY);
  cursorY += 8;
  doc.setFontSize(10);
  doc.text(`Name: ${data.businessName ?? "N/A"}`, margin, cursorY);
  cursorY += 7;
  doc.text(`Industry: ${data.industry ?? "N/A"}`, margin, cursorY);
  cursorY += 7;
  doc.text(`City: ${data.city ?? "N/A"}`, margin, cursorY);
  cursorY += 12;

  doc.setFontSize(12);
  doc.text("Applicant", margin, cursorY);
  cursorY += 8;
  doc.setFontSize(10);
  doc.text(`Name: ${data.applicantName ?? "N/A"}`, margin, cursorY);
  cursorY += 7;
  doc.text(`Email: ${data.applicantEmail ?? "N/A"}`, margin, cursorY);
  cursorY += 12;

  doc.setDrawColor(200, 200, 200);
  doc.line(margin, cursorY, doc.internal.pageSize.getWidth() - margin, cursorY);
  cursorY += 10;

  doc.setFontSize(9);
  doc.text(
    "This document certifies that the above business has been approved and issued a license.",
    margin,
    cursorY
  );
  cursorY += 6;
  doc.text(`Generated on: ${formatDate(new Date().toISOString())}`, margin, cursorY);

  const filename =
    data.licenseNumber?.replace(/\s+/g, "-").toLowerCase() || "business-license";
  doc.save(`${filename}.pdf`);
};
