import { Component, OnInit } from '@angular/core';
import { ReportService } from 'src/app/core/services/report.service';
import Swal from 'sweetalert2';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-report',
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.css']
})
export class ReportComponent implements OnInit {

  reports: any[] = [];
  loading = true;

  showReportModal = false;
  selectedReport: any = null;
  isEditMode = false;

  // Holds parsed + editable parameter rows when editing a param-wise report
  editableParams: any[] = [];

  constructor(private reportService: ReportService) {}

  ngOnInit(): void {
    this.loadReports();
  }

  loadReports() {
    this.loading = true;
    this.reportService.getAllReports().subscribe({
      next: (res) => {
        this.reports = res;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        Swal.fire('Error', 'Failed to load reports', 'error');
      }
    });
  }

  // ============================================================
  // HELPERS — detect and parse parameter-wise JSON result
  // ============================================================
  isParameterResult(result: string): boolean {
    try {
      const parsed = JSON.parse(result);
      return Array.isArray(parsed);
    } catch {
      return false;
    }
  }

  parseParameterResults(result: string): any[] {
    try {
      return JSON.parse(result);
    } catch {
      return [];
    }
  }

  // ============================================================
  // MODAL
  // ============================================================
  viewReport(report: any) {
    this.selectedReport = { ...report };
    this.isEditMode     = false;
    this.editableParams = [];
    this.showReportModal = true;
  }

  enableEdit() {
    this.isEditMode = true;

    // If parameter-wise, clone params into editableParams so we can bind to them
    if (this.isParameterResult(this.selectedReport.result)) {
      this.editableParams = this.parseParameterResults(this.selectedReport.result)
        .map(p => ({ ...p }));
    }
  }

  updateReport() {
    // If parameter-wise, serialize editableParams back into the result string
    if (this.isParameterResult(this.selectedReport.result) && this.editableParams.length > 0) {
      this.selectedReport.result = JSON.stringify(
        this.editableParams.map(p => ({
          parameterName: p.parameterName,
          normalRange:   p.normalRange,
          resultValue:   p.resultValue,
          status:        p.status
        }))
      );
    }

    const payload = {
      id:          this.selectedReport.id,
      orderId:     this.selectedReport.orderId,
      testId:      this.selectedReport.testId,
      testName:    this.selectedReport.testName,
      patientName: this.selectedReport.patientName,
      result:      this.selectedReport.result,
      reportDate:  this.selectedReport.reportDate
    };

    this.reportService.updateReport(this.selectedReport.id, payload).subscribe({
      next: () => {
        Swal.fire('Success', 'Report updated successfully', 'success');
        this.loadReports();
        this.closeModal();
      },
      error: (err) => {
        console.log(err);
        Swal.fire('Error', 'Failed to update report', 'error');
      }
    });
  }

  closeModal() {
    this.showReportModal = false;
    this.selectedReport  = null;
    this.isEditMode      = false;
    this.editableParams  = [];
  }

  // ============================================================
  // DOWNLOAD ALL PDF
  // ============================================================
  downloadAllPDF() {
    if (this.reports.length === 0) {
      Swal.fire('Info', 'No reports to download', 'info');
      return;
    }

    const pdf = new jsPDF();
    this.addPDFHeader(pdf, 'All Lab Reports');

    autoTable(pdf, {
      startY: 38,
      head: [['#', 'Patient', 'Doctor', 'Test', 'Report Date']],
      body: this.reports.map((r, i) => [
        i + 1,
        r.patientName,
        r.doctorName,
        r.testName,
        new Date(r.reportDate).toLocaleDateString()
      ]),
      styles:           { fontSize: 10, cellPadding: 3 },
      headStyles:       { fillColor: [41, 128, 185], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [240, 248, 255] }
    });

    this.addPDFFooter(pdf);
    pdf.save(`lab-reports-${Date.now()}.pdf`);
  }

  // ============================================================
  // DOWNLOAD SINGLE PDF
  // ============================================================
  downloadSinglePDF(report: any) {
    const pdf = new jsPDF();

    // Page border
    pdf.setDrawColor(41, 128, 185);
    pdf.setLineWidth(0.5);
    pdf.rect(10, 10, 190, 277);

    // Title
    pdf.setFontSize(20);
    pdf.setTextColor(41, 128, 185);
    pdf.setFont('helvetica', 'bold');
    pdf.text('All is well Laboratory', 105, 22, { align: 'center' });

    pdf.setFontSize(12);
    pdf.setTextColor(100);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Official Lab Report', 105, 29, { align: 'center' });

    // Divider
    pdf.setDrawColor(41, 128, 185);
    pdf.setLineWidth(0.5);
    pdf.line(14, 33, 196, 33);

    // Meta
    pdf.setFontSize(9);
    pdf.setTextColor(130);
    pdf.text(`Generated: ${new Date().toLocaleString()}`, 196, 40, { align: 'right' });
    pdf.text(`Report ID: ${report.id ?? 'N/A'}`,          196, 46, { align: 'right' });

    // Patient section header
    pdf.setFontSize(12);
    pdf.setTextColor(255, 255, 255);
    pdf.setFillColor(41, 128, 185);
    pdf.rect(14, 50, 182, 8, 'F');
    pdf.setFont('helvetica', 'bold');
    pdf.text('PATIENT INFORMATION', 16, 56);

    // Patient details table
    autoTable(pdf, {
      startY: 58,
      body: [
        [
          { content: 'Patient Name', styles: { fontStyle: 'bold', cellWidth: 45 } },
          { content: report.patientName ?? 'N/A' },
          { content: 'Doctor Name',  styles: { fontStyle: 'bold', cellWidth: 45 } },
          { content: report.doctorName ?? 'N/A' }
        ],
        [
          { content: 'Test Name', styles: { fontStyle: 'bold', cellWidth: 45 } },
          { content: report.testName ?? 'N/A' },
          { content: 'Order ID',  styles: { fontStyle: 'bold', cellWidth: 45 } },
          { content: report.orderId ?? 'N/A' }
        ],
        [
          { content: 'Report Date', styles: { fontStyle: 'bold', cellWidth: 45 } },
          { content: new Date(report.reportDate).toLocaleDateString('en-GB', {
              day: '2-digit', month: 'long', year: 'numeric'
            })
          },
          { content: 'Status', styles: { fontStyle: 'bold', cellWidth: 45 } },
          { content: report.status ?? 'Completed' }
        ]
      ],
      styles:         { fontSize: 10, cellPadding: 4 },
      tableLineColor: [200, 200, 200],
      tableLineWidth: 0.3
    });

    const afterPatientTable = (pdf as any).lastAutoTable.finalY + 10;

    // Result section header
    pdf.setFontSize(12);
    pdf.setTextColor(255, 255, 255);
    pdf.setFillColor(41, 128, 185);
    pdf.rect(14, afterPatientTable, 182, 8, 'F');
    pdf.setFont('helvetica', 'bold');
    pdf.text('TEST RESULT', 16, afterPatientTable + 6);

    const resultY = afterPatientTable + 10;

    // ── Parameter-wise result → render as table in PDF ──
    if (this.isParameterResult(report.result)) {
      const params = this.parseParameterResults(report.result);

      autoTable(pdf, {
        startY: resultY,
        head: [['#', 'Parameter', 'Normal Range', 'Result Value', 'Status']],
        body: params.map((p: any, idx: number) => [
          idx + 1,
          p.parameterName,
          p.normalRange || '—',
          p.resultValue,
          p.status
        ]),
        styles:     { fontSize: 10, cellPadding: 4 },
        headStyles: { fillColor: [41, 128, 185], textColor: 255, fontStyle: 'bold' },
        alternateRowStyles: { fillColor: [240, 248, 255] },
        // Color status cell based on value
        didParseCell: (data: any) => {
          if (data.section === 'body' && data.column.index === 4) {
            const status = data.cell.raw;
            if (status === 'High' || status === 'Critical') {
              data.cell.styles.textColor = [220, 53, 69];
              data.cell.styles.fontStyle = 'bold';
            } else if (status === 'Low') {
              data.cell.styles.textColor = [255, 140, 0];
              data.cell.styles.fontStyle = 'bold';
            } else {
              data.cell.styles.textColor = [25, 135, 84];
            }
          }
        }
      });

    // ── Plain text result ──
    } else {
      const resultText = report.result ?? 'No result available.';

      pdf.setDrawColor(200, 200, 200);
      pdf.setFillColor(248, 250, 252);
      pdf.rect(14, resultY, 182, 60, 'FD');

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(11);
      pdf.setTextColor(50, 50, 50);
      const splitResult = pdf.splitTextToSize(resultText, 172);
      pdf.text(splitResult, 20, resultY + 10);
    }

    // Footer
    pdf.setFontSize(9);
    pdf.setTextColor(150);
    pdf.setFont('helvetica', 'italic');
    pdf.text(
      'This is a computer-generated report and does not require a signature.',
      105, 282, { align: 'center' }
    );

    pdf.save(`report-${report.patientName}-${Date.now()}.pdf`);
  }

  // ============================================================
  // SHARED PDF HELPERS
  // ============================================================
  private addPDFHeader(pdf: jsPDF, title: string) {
    pdf.setFontSize(18);
    pdf.setTextColor(40, 40, 40);
    pdf.text('Lab Management System', 14, 15);

    pdf.setFontSize(13);
    pdf.setTextColor(80);
    pdf.text(title, 14, 23);

    pdf.setFontSize(10);
    pdf.setTextColor(130);
    pdf.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);

    pdf.setDrawColor(41, 128, 185);
    pdf.setLineWidth(0.5);
    pdf.line(14, 33, 196, 33);
  }

  private addPDFFooter(pdf: jsPDF) {
    const pageCount = (pdf as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      pdf.setPage(i);
      pdf.setFontSize(9);
      pdf.setTextColor(150);
      pdf.text(
        `Page ${i} of ${pageCount}`,
        pdf.internal.pageSize.getWidth() / 2,
        pdf.internal.pageSize.getHeight() - 10,
        { align: 'center' }
      );
    }
  }
}