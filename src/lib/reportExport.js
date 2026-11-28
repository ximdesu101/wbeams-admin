const EXTENSIONS = {
    pdf: "pdf",
    excel: "xlsx",
    word: "docx",
};

const cellText = (value) => {
    if (value === null || value === undefined || value === "") return "—";
    if (typeof value === "boolean") return value ? "Yes" : "No";
    return String(value);
};

const tableBody = (section) =>
    section.rows.map((row) =>
        section.columns.map((column) => cellText(row[column.key]))
    );

const footerText = (title, generatedAt) =>
    `NwSSU Alerts · ${title} · Generated ${generatedAt.toLocaleString()}`;

const downloadBlob = (blob, fileName) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const buildFileName = (reportName, format, generatedAt) => {
    const stamp = [
        generatedAt.getFullYear(),
        String(generatedAt.getMonth() + 1).padStart(2, "0"),
        String(generatedAt.getDate()).padStart(2, "0"),
        "_",
        String(generatedAt.getHours()).padStart(2, "0"),
        String(generatedAt.getMinutes()).padStart(2, "0"),
    ].join("");

    return `${reportName}_${stamp}.${EXTENSIONS[format]}`;
};

const exportPdf = async ({ title, subtitle, sections, fileName, generatedAt }) => {
    const [{ jsPDF }, { autoTable }] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
    ]);

    const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 40;

    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, pageWidth, 72, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text(title, margin, 32);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(subtitle, margin, 52);

    doc.setTextColor(15, 23, 42);
    let cursorY = 96;

    sections.forEach((section) => {
        if (cursorY > doc.internal.pageSize.getHeight() - 100) {
            doc.addPage();
            cursorY = margin;
        }

        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.text(section.heading, margin, cursorY);
        cursorY += 10;

        autoTable(doc, {
            head: [section.columns.map((column) => column.label)],
            body: tableBody(section),
            startY: cursorY,
            styles: { fontSize: 8, cellPadding: 4, overflow: "linebreak" },
            headStyles: {
                fillColor: [30, 64, 175],
                textColor: 255,
                fontStyle: "bold",
            },
            alternateRowStyles: { fillColor: [244, 246, 250] },
            margin: { left: margin, right: margin },
        });

        cursorY = (doc.lastAutoTable?.finalY ?? cursorY) + 26;
    });

    const pageCount = doc.internal.getNumberOfPages();
    for (let page = 1; page <= pageCount; page += 1) {
        doc.setPage(page);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text(
            `${footerText(title, generatedAt)} · Page ${page} of ${pageCount}`,
            margin,
            doc.internal.pageSize.getHeight() - 18
        );
    }

    doc.save(fileName);
};

const safeSheetName = (heading, index) => {
    const cleaned = heading.replace(/[[\]:*?/\\]/g, " ").trim();

    return `${cleaned || "Section"}`.slice(0, 28) + ` ${index + 1}`;
};

const exportExcel = async ({ title, subtitle, sections, fileName, generatedAt }) => {
    const { default: ExcelJS } = await import("exceljs/dist/exceljs.min.js");
    const workbook = new ExcelJS.Workbook();
    workbook.creator = "NwSSU Alerts Admin";
    workbook.created = generatedAt;

    sections.forEach((section, index) => {
        const sheet = workbook.addWorksheet(safeSheetName(section.heading, index));

        sheet.getCell("A1").value = title;
        sheet.getCell("A1").font = { bold: true, size: 14 };
        sheet.getCell("A2").value = subtitle;
        sheet.getCell("A3").value = `Generated: ${generatedAt.toLocaleString()}`;

        const headerRow = sheet.addRow(
            section.columns.map((column) => column.label)
        );
        headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
        headerRow.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FF1E3A8A" },
        };
        headerRow.alignment = { vertical: "middle" };
        headerRow.height = 20;

        section.rows.forEach((row, rowIndex) => {
            const values = section.columns.map((column) =>
                row[column.key] === null || row[column.key] === undefined
                    ? "—"
                    : row[column.key]
            );
            const excelRow = sheet.addRow(values);

            if (rowIndex % 2 === 1) {
                excelRow.fill = {
                    type: "pattern",
                    pattern: "solid",
                    fgColor: { argb: "FFF3F4F6" },
                };
            }
        });

        section.columns.forEach((column, columnIndex) => {
            const lengths = section.rows.map((row) => cellText(row[column.key]).length);
            const longest = lengths.length > 0 ? Math.max(...lengths) : 0;
            sheet.getColumn(columnIndex + 1).width = Math.min(
                48,
                Math.max(12, column.label.length + 2, longest + 2)
            );
        });

        sheet.views = [{ state: "frozen", ySplit: 4 }];
        if (section.rows.length > 0) {
            sheet.autoFilter = {
                from: { row: 4, column: 1 },
                to: { row: 4 + section.rows.length, column: section.columns.length },
            };
        }
    });

    const buffer = await workbook.xlsx.writeBuffer();
    downloadBlob(
        new Blob([buffer], {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }),
        fileName
    );
};

const exportWord = async ({ title, subtitle, sections, fileName, generatedAt }) => {
    const {
        AlignmentType,
        Document: DocxDocument,
        HeadingLevel,
        Packer,
        Paragraph,
        ShadingType,
        Table: DocxTable,
        TableCell,
        TableRow,
        TextRun,
        WidthType,
    } = await import("docx");

    const makeCell = (text, isHeader) =>
        new TableCell({
            shading: isHeader
                ? { fill: "1E3A8A", type: ShadingType.CLEAR }
                : undefined,
            margins: { top: 60, bottom: 60, left: 80, right: 80 },
            children: [
                new Paragraph({
                    children: [
                        new TextRun({
                            text,
                            bold: isHeader,
                            color: isHeader ? "FFFFFF" : "000000",
                            size: 18,
                        }),
                    ],
                }),
            ],
        });

    const children = [
        new Paragraph({
            text: title,
            heading: HeadingLevel.TITLE,
            alignment: AlignmentType.CENTER,
        }),
        new Paragraph({
            text: subtitle,
            alignment: AlignmentType.CENTER,
            spacing: { after: 80 },
        }),
        new Paragraph({
            text: `Generated ${generatedAt.toLocaleString()}`,
            alignment: AlignmentType.CENTER,
            spacing: { after: 320 },
        }),
    ];

    sections.forEach((section) => {
        const rows = [
            new TableRow({
                tableHeader: true,
                children: section.columns.map((column) =>
                    makeCell(column.label, true)
                ),
            }),
        ];

        if (section.rows.length === 0) {
            rows.push(
                new TableRow({
                    children: [
                        new TableCell({
                            columnSpan: section.columns.length,
                            children: [new Paragraph({ text: "No data available" })],
                        }),
                    ],
                })
            );
        } else {
            section.rows.forEach((row) => {
                rows.push(
                    new TableRow({
                        children: section.columns.map((column) =>
                            makeCell(cellText(row[column.key]), false)
                        ),
                    })
                );
            });
        }

        children.push(
            new Paragraph({
                text: section.heading,
                heading: HeadingLevel.HEADING_1,
                spacing: { before: 280, after: 120 },
            }),
            new DocxTable({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows,
            })
        );
    });

    const document = new DocxDocument({
        creator: "NwSSU Alerts Admin",
        title,
        sections: [{ children }],
    });

    downloadBlob(await Packer.toBlob(document), fileName);
};

/**
 * Generates and downloads a report in the requested format.
 * The file-format libraries are loaded only when an export is requested.
 *
 * @param {object} options
 * @param {"pdf" | "excel" | "word"} options.format
 * @param {string} options.reportName  File name prefix, e.g. "alert-report".
 * @param {string} options.title       Report title shown in the document.
 * @param {string} options.subtitle    Report subtitle shown in the document.
 * @param {Array<{heading: string, columns: Array<{key: string, label: string}>, rows: Array<object>}>} options.sections
 */
export const exportReport = async ({
    format,
    reportName,
    title,
    subtitle,
    sections,
}) => {
    const generatedAt = new Date();
    const fileName = buildFileName(reportName, format, generatedAt);
    const payload = { title, subtitle, sections, fileName, generatedAt };

    if (format === "pdf") {
        await exportPdf(payload);
    } else if (format === "excel") {
        await exportExcel(payload);
    } else if (format === "word") {
        await exportWord(payload);
    } else {
        throw new Error(`Unsupported report format: ${format}`);
    }

    return fileName;
};
