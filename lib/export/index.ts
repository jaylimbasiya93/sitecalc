import type { CalculationOutput, MaterialBreakdownRow } from "@/types";
import { jsPDF } from "jspdf";
import type { ProjectEstimateSummary } from "@/lib/calculations/project-estimator";

export function downloadCSV(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escapeCell = (cell: string | number) => {
    const str = String(cell ?? "");
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escapeCell).join(","), ...rows.map((r) => r.map(escapeCell).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportCalculationCSV(toolTitle: string, output: CalculationOutput, currencySymbol: string): void {
  const headers = ["Section", "Item", "Value / Quantity", "Unit", "Notes", `Est. Cost (${currencySymbol})`];
  const rows: (string | number)[][] = [];

  for (const m of output.primaryMetrics) {
    rows.push(["Summary", m.label, m.value, m.unit ?? "", m.sublabel ?? "", ""]);
  }
  for (const r of output.materialTable) {
    rows.push([
      "Materials",
      r.item,
      r.quantity,
      r.unit,
      r.notes ?? "",
      r.estimatedCost !== undefined ? r.estimatedCost.toFixed(2) : "",
    ]);
  }
  const safeSlug = toolTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  downloadCSV(`${safeSlug}-estimate.csv`, headers, rows);
}

export function exportCalculationPDF(
  toolTitle: string,
  output: CalculationOutput,
  currencySymbol: string,
  inputsSummary: { label: string; value: string }[],
): void {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const margin = 15;
  let y = 18;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(30, 64, 175);
  doc.text(`BuildCalc Pro — ${toolTitle}`, margin, y);
  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated locally in browser on ${new Date().toLocaleDateString()} | Planning Estimate Only`, margin, y);
  y += 8;

  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, 195, y);
  y += 7;

  // Inputs
  if (inputsSummary.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text("Input Parameters", margin, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    for (const item of inputsSummary.slice(0, 14)) {
      if (y > 270) {
        doc.addPage();
        y = 18;
      }
      doc.text(`${item.label}: ${item.value}`, margin + 2, y);
      y += 4.5;
    }
    y += 4;
  }

  // Primary Results
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text("Calculated Results", margin, y);
  y += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  for (const m of output.primaryMetrics) {
    if (y > 270) {
      doc.addPage();
      y = 18;
    }
    doc.text(`• ${m.label}: ${m.value} ${m.unit ?? ""} ${m.sublabel ? `(${m.sublabel})` : ""}`, margin + 2, y);
    y += 5;
  }
  y += 4;

  // Material Breakdown
  if (output.materialTable.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Material Breakdown", margin, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    output.materialTable.forEach((row: MaterialBreakdownRow) => {
      if (y > 270) {
        doc.addPage();
        y = 18;
      }
      const costStr = row.estimatedCost !== undefined ? ` | ${currencySymbol}${row.estimatedCost.toFixed(2)}` : "";
      doc.text(`${row.item}: ${row.quantity} (${row.unit})${costStr}`, margin + 2, y);
      y += 4.8;
    });
    y += 4;
  }

  // Assumptions
  if (output.assumptions.length > 0) {
    if (y > 250) {
      doc.addPage();
      y = 18;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("Assumptions & Notes", margin, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    for (const a of output.assumptions) {
      const lines = doc.splitTextToSize(`- ${a}`, 178) as string[];
      for (const l of lines) {
        if (y > 278) {
          doc.addPage();
          y = 18;
        }
        doc.text(l, margin + 2, y);
        y += 4;
      }
    }
  }

  const safeSlug = toolTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  doc.save(`${safeSlug}-report.pdf`);
}

export function exportProjectPDF(projectName: string, currencySymbol: string, summary: ProjectEstimateSummary): void {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const margin = 15;
  let y = 18;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(30, 64, 175);
  doc.text(`Project Estimate: ${projectName}`, margin, y);
  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Built-up area: ${summary.totalBuiltUpAreaSqm.toFixed(1)} m² | Generated ${new Date().toLocaleDateString()} | Planning Estimator`,
    margin,
    y,
  );
  y += 8;
  doc.line(margin, y, 195, y);
  y += 7;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text("Bill of Quantities & Cost Summary", margin, y);
  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.8);
  for (const row of summary.lineItems) {
    if (y > 268) {
      doc.addPage();
      y = 18;
    }
    doc.setFont("helvetica", "bold");
    doc.text(`${row.category} — ${row.material}`, margin, y);
    doc.setFont("helvetica", "normal");
    doc.text(
      `Qty: ${row.totalQuantity} ${row.unit} (Net ${row.netQuantity} + ${row.wastePercent}% waste) | Unit: ${currencySymbol}${row.unitPrice.toFixed(2)} | Total: ${currencySymbol}${row.totalCost.toFixed(2)}`,
      margin + 2,
      y + 4,
    );
    y += 10;
  }

  y += 3;
  doc.line(margin, y, 195, y);
  y += 6;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(`Materials Subtotal: ${currencySymbol}${summary.materialSubtotal.toFixed(2)}`, margin, y);
  y += 5.5;
  doc.text(`Labour Estimate: ${currencySymbol}${summary.labourTotal.toFixed(2)}`, margin, y);
  y += 5.5;
  doc.setTextColor(5, 150, 105);
  doc.text(`Total Estimated Project Cost: ${currencySymbol}${summary.grandTotal.toFixed(2)}`, margin, y);

  const safeSlug = projectName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "project";
  doc.save(`${safeSlug}-project-estimate.pdf`);
}

export function exportProjectCSV(projectName: string, currencySymbol: string, summary: ProjectEstimateSummary): void {
  const headers = ["Category", "Material", "Net Qty", "Waste %", "Total Qty", "Unit", `Unit Price (${currencySymbol})`, `Total Cost (${currencySymbol})`, "Notes"];
  const rows = summary.lineItems.map((r) => [
    r.category,
    r.material,
    r.netQuantity,
    r.wastePercent,
    r.totalQuantity,
    r.unit,
    r.unitPrice.toFixed(2),
    r.totalCost.toFixed(2),
    r.notes,
  ]);
  rows.push(["Summary", "Material Subtotal", "", "", "", "", "", summary.materialSubtotal.toFixed(2), ""]);
  rows.push(["Summary", "Labour Subtotal", "", "", "", "", "", summary.labourTotal.toFixed(2), ""]);
  rows.push(["Summary", "Grand Total", "", "", "", "", "", summary.grandTotal.toFixed(2), ""]);
  const safeSlug = projectName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "project";
  downloadCSV(`${safeSlug}-project-boq.csv`, headers, rows);
}
