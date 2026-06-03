import jsPDF from "jspdf";

const fmt = (n) =>
  Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2 });

function loadLogoBase64() {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext("2d").drawImage(img, 0, 0);
      resolve({
        base64: canvas.toDataURL("image/png"),
        w: img.naturalWidth,
        h: img.naturalHeight,
      });
    };
    img.onerror = () => resolve(null);
    img.src = "/images/wb_logo1.png";
  });
}

/**
 * @param {object} config
 * @param {string} config.receiptNumber
 * @param {string} config.subtitle       - e.g. "Donation Receipt"
 * @param {Array}  config.rows           - [[label, value], ...]
 * @param {string} config.amountLabel    - e.g. "Amount Donated"
 * @param {number} config.amount
 * @param {string} config.filename       - PDF filename without extension
 */
export async function generateReceiptPDF({
  receiptNumber,
  subtitle,
  rows,
  amountLabel,
  amount,
  filename,
}) {
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const W = pdf.internal.pageSize.getWidth();
  const ml = 20,
    mr = 20;
  const cw = W - ml - mr;
  let y = 18;

  // ── Logo ──────────────────────────────────────────────────────────────────
  const logo = await loadLogoBase64();
  if (logo) {
    const logoH = 18;
    const logoW = (logo.w / logo.h) * logoH;
    pdf.addImage(logo.base64, "PNG", ml, y, logoW, logoH);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);
    pdf.setTextColor(30, 30, 30);
    pdf.text("Vishwa Geeta Pratishthan", ml + logoW + 4, y + 7);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(100, 100, 100);
    pdf.text(subtitle, ml + logoW + 4, y + 13);
    y += logoH + 4;
  } else {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);
    pdf.setTextColor(30, 30, 30);
    pdf.text("Vishwa Geeta Pratishthan", ml, y + 6);
    y += 12;
  }

  // ── Divider ───────────────────────────────────────────────────────────────
  pdf.setDrawColor(200, 200, 200);
  pdf.setLineWidth(0.3);
  pdf.line(ml, y, W - mr, y);
  y += 6;

  // ── Receipt No box ────────────────────────────────────────────────────────
  pdf.setFillColor(248, 248, 248);
  pdf.setDrawColor(220, 220, 220);
  pdf.roundedRect(ml, y, cw, 10, 2, 2, "FD");
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(120, 120, 120);
  pdf.text("RECEIPT NO.", W / 2, y + 3.5, { align: "center" });
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(11);
  pdf.setTextColor(30, 30, 30);
  pdf.text(receiptNumber, W / 2, y + 8, { align: "center" });
  y += 16;

  // ── Data rows ─────────────────────────────────────────────────────────────
  const labelX = ml;
  const valueX = ml + 60;
  const rowH = 8;

  rows.forEach(([label, value], i) => {
    if (i % 2 === 0) {
      pdf.setFillColor(250, 250, 250);
      pdf.rect(ml, y - 1, cw, rowH, "F");
    }
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(110, 110, 110);
    pdf.text(label, labelX, y + 5);
    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(30, 30, 30);
    const lines = pdf.splitTextToSize(String(value ?? ""), cw - 62);
    pdf.text(lines, valueX, y + 5);
    y += rowH * Math.max(1, lines.length);
  });

  // ── Amount row ────────────────────────────────────────────────────────────
  y += 2;
  pdf.setFillColor(240, 248, 240);
  pdf.setDrawColor(180, 220, 180);
  pdf.roundedRect(ml, y, cw, 11, 2, 2, "FD");
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(60, 60, 60);
  pdf.text(amountLabel, labelX + 2, y + 7);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(12);
  pdf.setTextColor(20, 100, 60);
  pdf.text(`Rs. ${fmt(amount)}`, W - mr - 2, y + 7.5, { align: "right" });
  y += 17;

  // ── Acknowledgement ───────────────────────────────────────────────────────
  y += 2;
  pdf.setFont("helvetica", "italic");
  pdf.setFontSize(9);
  pdf.setTextColor(80, 80, 80);
  pdf.text(
    "We gratefully acknowledge receipt of your contribution.",
    W / 2,
    y,
    { align: "center" },
  );
  y += 10;

  // ── Footer ────────────────────────────────────────────────────────────────
  pdf.setDrawColor(200, 200, 200);
  pdf.setLineWidth(0.3);
  pdf.line(ml, y, W - mr, y);
  y += 5;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7.5);
  pdf.setTextColor(150, 150, 150);
  pdf.text(
    "This is a computer-generated receipt and does not require a signature.",
    W / 2,
    y,
    { align: "center" },
  );

  pdf.save(`${filename}.pdf`);
}
