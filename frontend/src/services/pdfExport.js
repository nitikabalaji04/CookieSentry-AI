
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export function exportInvestigationPDF(result) {
  if (!result?.evidence) {
    throw new Error("Generate an investigation report first.");
  }

  const doc = new jsPDF();
  const evidence = result.evidence;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  let y = 15;

  const overallRisk =
    evidence.high_risk_cookies > 0 ||
    evidence.session_alerts > 0
      ? "High"
      : evidence.cookie_evidence.some(
          (c) => c.security.risk_level === "Medium"
        )
      ? "Medium"
      : "Low";

  function ensureSpace(height) {
    if (y + height > pageHeight - 20) {
      doc.addPage();
      y = 20;
    }
  }

  function heading(title) {
    ensureSpace(20);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(15, 82, 107);
    doc.text(title, margin, y);
    y += 8;
  }

  function paragraph(content) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(45, 55, 72);

    const lines = doc.splitTextToSize(
      String(content || "Not available"),
      pageWidth - margin * 2
    );

    lines.forEach((line) => {
      ensureSpace(6);
      doc.text(line, margin, y);
      y += 5;
    });

    y += 4;
  }

  function table(headers, rows) {
    ensureSpace(25);

    autoTable(doc, {
      startY: y,
      head: [headers],
      body: rows,
      theme: "grid",
      margin: {
        top: 20,
        bottom: 20,
        left: margin,
        right: margin
      },
      headStyles: {
        fillColor: [15, 82, 107],
        textColor: [255, 255, 255]
      },
      styles: {
        fontSize: 9,
        cellPadding: 3,
        overflow: "linebreak"
      },
      alternateRowStyles: {
        fillColor: [240, 245, 250]
      }
    });

    y = doc.lastAutoTable.finalY + 12;
  }

  // REPORT HEADER

  doc.setFillColor(10, 25, 45);
  doc.rect(0, 0, pageWidth, 43, "F");

  doc.setTextColor(80, 230, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(23);
  doc.text("COOKIE SENTRY AI", margin, 17);

  doc.setFontSize(10);
  doc.setTextColor(220, 230, 240);
  doc.text("CYBER INTELLIGENCE SYSTEM", margin, 25);

  doc.setFontSize(12);
  doc.text("Security Investigation Report", margin, 35);

  y = 54;

  paragraph(`Generated: ${new Date().toLocaleString()}`);
  paragraph("Environment: Simulated security data");

  // SECURITY SUMMARY

  heading("01. Security Overview");

  table(
    ["Metric", "Result"],
    [
      ["Overall security risk", overallRisk],
      ["Cookies analyzed", evidence.total_cookies],
      ["High-risk cookies", evidence.high_risk_cookies],
      ["High privacy-risk cookies", evidence.high_privacy_risk_cookies],
      ["Session events", evidence.total_events],
      ["Session alerts", evidence.session_alerts],
      ["Decision mode", result.decision_mode],
      ["Analysis mode", result.analysis_mode]
    ]
  );

  // COOKIE ANALYSIS

  heading("02. Cookie Security and Privacy");

  table(
    ["Cookie", "Security Risk", "Category", "Privacy Risk"],
    evidence.cookie_evidence.map((cookie) => [
      cookie.cookie_name,
      cookie.security.risk_level,
      cookie.privacy.category,
      cookie.privacy.privacy_risk
    ])
  );

  evidence.cookie_evidence.forEach((cookie) => {
    heading(cookie.cookie_name);

    if (cookie.security.findings.length === 0) {
      paragraph("No security issues detected by current rules.");
    }

    cookie.security.findings.forEach((finding) => {
      paragraph(
        `${finding.issue} (${finding.severity})\n` +
        `${finding.description}\n` +
        `Recommendation: ${finding.recommendation}`
      );
    });

    paragraph(
      `Privacy recommendation: ${cookie.privacy.recommendation}`
    );
  });

  // SESSION ANALYSIS

  heading("03. Session Threat Analysis");

  const sessionFindings =
    evidence.session_evidence.findings || [];

  if (sessionFindings.length === 0) {
    paragraph("No suspicious session activity detected.");
  } else {
    table(
      ["Threat", "Severity", "User", "Evidence"],
      sessionFindings.map((finding) => [
        finding.type,
        finding.severity,
        finding.user_id,
        finding.evidence.join(", ")
      ])
    );

    sessionFindings.forEach((finding) => {
      paragraph(
        `${finding.type}\n` +
        `${finding.description}\n` +
        `Recommendation: ${finding.recommendation}`
      );
    });
  }

  // AGENTIC AI EXECUTION

  heading("04. Agentic AI Execution");

  paragraph(`Decision mode: ${result.decision_mode}`);

  paragraph(
    `Selected tools: ${(result.selected_tools || []).join(", ")}`
  );

  table(
    ["Investigation Tool", "Execution Status"],
    (result.execution_log || []).map((item) => [
      item.tool,
      item.status
    ])
  );

  // INVESTIGATION REPORT

  heading("05. Investigation Report");

  paragraph(
    String(result.investigation_report || "")
      .replace(/\*\*/g, "")
      .replace(/^#{1,6}\s*/gm, "")
  );

  // LIMITATIONS

  heading("06. Investigation Limitations");

  paragraph(
    "This report is generated using simulated cookie metadata " +
    "and session logs. Detected risks and suspicious patterns " +
    "do not establish a confirmed security breach. " +
    "Recommendations require human review. No automatic " +
    "session revocation or security remediation is performed."
  );

  // PAGE FOOTERS

  const totalPages = doc.getNumberOfPages();

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);

    doc.setDrawColor(15, 82, 107);
    doc.line(
      margin,
      pageHeight - 15,
      pageWidth - margin,
      pageHeight - 15
    );

    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);

    doc.text(
      "CookieSentry AI | Simulated Security Investigation",
      margin,
      pageHeight - 9
    );

    doc.text(
      `Page ${i} of ${totalPages}`,
      pageWidth - margin,
      pageHeight - 9,
      { align: "right" }
    );
  }

  doc.save(
    `CookieSentry-Investigation-${Date.now()}.pdf`
  );
}
