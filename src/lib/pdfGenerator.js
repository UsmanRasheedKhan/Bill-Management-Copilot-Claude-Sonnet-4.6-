/**
 * PDF Generator — Construction Statement
 *
 * Uses jsPDF + jsPDF-AutoTable (imported dynamically so they are
 * never bundled into server-side code).
 *
 * Exports:
 *   generatePDF({ bills, dateRange, companyName }) → jsPDF instance
 *   viewPDF(options)      → opens PDF blob in a new browser tab
 *   downloadPDF(options)  → triggers file download
 */

import { format } from "date-fns";

const fmt = (n) =>
  (n || 0).toLocaleString("en-US", {
    style:                 "currency",
    currency:              "USD",
    minimumFractionDigits: 2,
  });

const COLOR = {
  orange:     [249, 115, 22],
  darkSlate:  [15,  23,  42],
  slate700:   [51,  65,  85],
  slate200:   [226, 232, 240],
  slate50:    [248, 250, 252],
  white:      [255, 255, 255],
  gray:       [100, 116, 139],
};

// ── Core PDF builder ─────────────────────────────────────────────────────
export const generatePDF = async ({
  bills        = [],
  dateRange    = null,
  companyName  = "Construction Co.",
}) => {
  const { default: jsPDF }    = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");

  const doc       = new jsPDF({ unit: "mm", format: "a4" });
  const W         = doc.internal.pageSize.getWidth();
  const grandTotal = bills.reduce((s, b) => s + (b.total || 0), 0);
  const now        = new Date();

  // ── Header banner ────────────────────────────────────────────────────
  doc.setFillColor(...COLOR.darkSlate);
  doc.rect(0, 0, W, 40, "F");

  // Orange accent bar (left strip)
  doc.setFillColor(...COLOR.orange);
  doc.rect(0, 0, 5, 40, "F");

  // Company name
  doc.setTextColor(...COLOR.white);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text(companyName.toUpperCase(), 14, 16);

  // Sub-title
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(226, 232, 240);
  doc.text("CONSTRUCTION STATEMENT", 14, 24);

  // Date range / generated date
  const periodText = dateRange
    ? `Period: ${format(dateRange.start, "MMM dd, yyyy")} – ${format(dateRange.end, "MMM dd, yyyy")}`
    : `Generated: ${format(now, "MMM dd, yyyy  HH:mm")}`;
  doc.text(periodText, 14, 32);

  // Statement number (top-right)
  const stmtNo = `#CBM-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}-${String(bills.length).padStart(4, "0")}`;
  doc.setFontSize(8);
  doc.setTextColor(...COLOR.orange);
  doc.text(stmtNo, W - 14, 16, { align: "right" });
  doc.setTextColor(180, 180, 180);
  doc.text(`Items: ${bills.length}`, W - 14, 24, { align: "right" });
  doc.text(`Total: ${fmt(grandTotal)}`, W - 14, 32, { align: "right" });

  // ── Summary strip ────────────────────────────────────────────────────
  doc.setFillColor(...COLOR.orange);
  doc.setTextColor(...COLOR.white);
  doc.rect(0, 40, W, 12, "F");
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("GRAND TOTAL", 14, 48);
  doc.text(fmt(grandTotal), W - 14, 48, { align: "right" });

  // ── Item table ───────────────────────────────────────────────────────
  const rows = bills.map((b, i) => [
    i + 1,
    b.name  || "—",
    b.type  || "—",
    fmt(b.unitCost),
    (b.quantity || 0).toLocaleString(),
    fmt(b.total),
    b.timestamp ? format(new Date(b.timestamp), "MMM dd, yyyy") : "—",
  ]);

  autoTable(doc, {
    startY: 58,
    head: [["#", "Item Description", "Category", "Unit Cost", "Qty", "Total", "Date"]],
    body: rows,
    theme: "striped",
    headStyles: {
      fillColor:  COLOR.darkSlate,
      textColor:  COLOR.white,
      fontStyle:  "bold",
      fontSize:   8.5,
      cellPadding: 4,
    },
    bodyStyles: {
      fontSize:    8.5,
      textColor:   COLOR.slate700,
      cellPadding: 3.5,
    },
    alternateRowStyles: { fillColor: COLOR.slate50 },
    columnStyles: {
      0: { cellWidth: 9,  halign: "center" },
      1: { cellWidth: 52 },
      2: { cellWidth: 26 },
      3: { cellWidth: 26, halign: "right"  },
      4: { cellWidth: 14, halign: "center" },
      5: { cellWidth: 28, halign: "right"  },
      6: { cellWidth: 28, halign: "center" },
    },
    margin:       { left: 14, right: 14 },
    rowPageBreak: "avoid",
  });

  // ── Footer ───────────────────────────────────────────────────────────
  const finalY = doc.lastAutoTable.finalY + 8;

  doc.setDrawColor(...COLOR.slate200);
  doc.setLineWidth(0.3);
  doc.line(14, finalY, W - 14, finalY);

  doc.setFontSize(7.5);
  doc.setFont("helvetica", "italic");
  doc.setTextColor(...COLOR.gray);
  doc.text(
    "This is a computer-generated document. No signature is required.",
    14,
    finalY + 6
  );
  doc.text(
    `© ${now.getFullYear()} ${companyName} — Confidential`,
    W - 14,
    finalY + 6,
    { align: "right" }
  );

  // ── Page numbers ─────────────────────────────────────────────────────
  const totalPages = doc.internal.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFontSize(7.5);
    doc.setTextColor(...COLOR.gray);
    doc.setFont("helvetica", "normal");
    doc.text(`Page ${p} of ${totalPages}`, W / 2, 290, { align: "center" });
  }

  return doc;
};

// ── Convenience wrappers ─────────────────────────────────────────────────
export const viewPDF = async (options) => {
  const doc  = await generatePDF(options);
  const blob = doc.output("bloburl");
  window.open(blob, "_blank");
};

export const downloadPDF = async (options) => {
  const doc      = await generatePDF(options);
  const filename = `construction-statement-${format(new Date(), "yyyy-MM-dd")}.pdf`;
  doc.save(filename);
};
