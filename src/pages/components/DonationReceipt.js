import { formatDate } from "../../utils/dateFormat";
import { jsPDF } from "jspdf";
import { devoteeName } from "../../services/devotees/devoteeService";
export async function createDonationReceipt(devotee, donation, share = false) {
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  pdf.setFillColor(247, 249, 251); pdf.rect(10, 10, 190, 277, "F");
  pdf.setDrawColor(35, 91, 132); pdf.setLineWidth(1); pdf.rect(15, 15, 180, 267);
  pdf.setTextColor(28, 74, 108); pdf.setFont("helvetica", "bold"); pdf.setFontSize(20); pdf.text("GURUJI - DONATION ACKNOWLEDGEMENT", 105, 35, { align: "center" });
  pdf.setFontSize(10); pdf.setFont("helvetica", "normal"); pdf.setTextColor(75, 88, 100); pdf.text("Thank you for supporting our charitable and spiritual services.", 105, 44, { align: "center" });
  pdf.setDrawColor(190, 202, 212); pdf.line(28, 55, 182, 55);
  const fields = [["Receipt / Reference", donation.id], ["Donor Name", devoteeName(devotee)], ["Devotee ID", devotee.devoteeId || devotee.id], ["Date", formatDate(donation.createdAtMs)], ["Donation Amount", `INR ${Number(donation.amount || 0).toLocaleString("en-IN")}`], ["Payment Through", donation.paymentType], ["Donation For", donation.donationFor], ["Donation Type", donation.donationType]];
  let y = 75;
  fields.forEach(([label, value]) => { pdf.setFont("helvetica", "bold"); pdf.setTextColor(60, 75, 90); pdf.text(`${label}:`, 32, y); pdf.setFont("helvetica", "normal"); pdf.text(String(value || "-"), 85, y); y += 15; });
  pdf.setFontSize(9); pdf.setTextColor(100, 110, 120); pdf.text(`This acknowledgement is generated electronically from Guruji-Admin.
It is not a statutory 80G tax certificate; issue the official certificate only after verification.`, 105, 250, { align: "center" });
  const filename = `Donation-${devotee.devoteeId || devotee.id}-${donation.id}.pdf`;
  if (share && navigator.share && typeof File !== "undefined") { const blob = pdf.output("blob"); const file = new File([blob], filename, { type: "application/pdf" }); if (navigator.canShare?.({ files: [file] })) { await navigator.share({ title: "Donation acknowledgement", files: [file] }); return; } }
  pdf.save(filename);
}
