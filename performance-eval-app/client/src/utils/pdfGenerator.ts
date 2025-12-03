import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Inline types for PDF generator
interface EvaluationAnswer {
    questionId: number;
    rating: number;
    score: number;
}

interface EvaluationResult {
    id: number;
    evaluateeId: number;
    evaluatorName: string;
    evaluatorType: string;
    totalScore: number;
    createdAt: string;
    answers: EvaluationAnswer[];
}

interface Employee {
    id: number;
    name: string;
    position: string;
    departmentId: number;
}

interface Question {
    id: number;
    text: string;
    categoryId: number;
    weights: any[];
}

interface Category {
    id: number;
    name: string;
    questions: Question[];
}

export const generatePDF = (
    evaluation: EvaluationResult,
    employee: Employee,
    categories: Category[]
) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // Title with underline
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('PERFORMANCE EVALUATION REPORT', pageWidth / 2, 20, { align: 'center' });
    doc.setLineWidth(0.5);
    doc.line(14, 25, pageWidth - 14, 25);

    // Header Info Box
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');

    const headerY = 35;
    doc.setFillColor(245, 245, 245);
    doc.rect(14, headerY, pageWidth - 28, 45, 'F');

    doc.setFont('helvetica', 'bold');
    doc.text('Employee Information:', 18, headerY + 8);
    doc.setFont('helvetica', 'normal');
    doc.text(`Name: ${employee.name}`, 18, headerY + 15);
    doc.text(`Position: ${employee.position}`, 18, headerY + 22);

    doc.setFont('helvetica', 'bold');
    doc.text('Evaluation Details:', 110, headerY + 8);
    doc.setFont('helvetica', 'normal');
    doc.text(`Evaluator: ${evaluation.evaluatorName}`, 110, headerY + 15);
    doc.text(`Type: ${evaluation.evaluatorType}`, 110, headerY + 22);
    doc.text(`Date: ${new Date(evaluation.createdAt).toLocaleDateString()}`, 110, headerY + 29);

    // Total Score Box
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setFillColor(63, 81, 181);
    doc.setTextColor(255, 255, 255);
    doc.rect(14, headerY + 32, pageWidth - 28, 10, 'F');
    doc.text(`TOTAL SCORE: ${evaluation.totalScore.toFixed(2)}`, pageWidth / 2, headerY + 39, { align: 'center' });
    doc.setTextColor(0, 0, 0);

    let finalY = headerY + 50;

    // Categories Tables
    categories.forEach((category) => {
        const tableData = category.questions.map((q) => {
            const answer = evaluation.answers.find((a) => a.questionId === q.id);
            return [
                q.text,
                answer ? answer.rating.toString() : '-',
                answer ? answer.score.toFixed(2) : '-'
            ];
        });

        // Calculate Category Total
        const categoryTotal = category.questions.reduce((sum, q) => {
            const answer = evaluation.answers.find((a) => a.questionId === q.id);
            return sum + (answer ? answer.score : 0);
        }, 0);

        // Check if we need a new page
        if (finalY > pageHeight - 80) {
            doc.addPage();
            finalY = 20;
        }

        // Category Header
        doc.setFontSize(13);
        doc.setFont('helvetica', 'bold');
        doc.setFillColor(230, 230, 250);
        doc.rect(14, finalY, pageWidth - 28, 8, 'F');
        doc.text(`${category.name}`, 18, finalY + 6);
        doc.text(`Total: ${categoryTotal.toFixed(2)}`, pageWidth - 18, finalY + 6, { align: 'right' });
        finalY += 10;

        autoTable(doc, {
            startY: finalY,
            head: [['Question', 'Rating', 'Score']],
            body: tableData,
            theme: 'striped',
            headStyles: {
                fillColor: [63, 81, 181],
                fontSize: 10,
                fontStyle: 'bold',
                halign: 'center'
            },
            bodyStyles: {
                fontSize: 9
            },
            columnStyles: {
                0: { cellWidth: 120 },
                1: { cellWidth: 25, halign: 'center' },
                2: { cellWidth: 30, halign: 'right' }
            },
            margin: { left: 14, right: 14 },
            didDrawPage: () => {
                // Add page numbers
                doc.setFontSize(8);
                doc.setFont('helvetica', 'normal');
                doc.text(
                    `Page ${doc.getCurrentPageInfo().pageNumber}`,
                    pageWidth / 2,
                    pageHeight - 10,
                    { align: 'center' }
                );
            }
        });

        // @ts-ignore
        finalY = doc.lastAutoTable.finalY + 12;
    });

    // Signatures Section
    if (finalY > pageHeight - 60) {
        doc.addPage();
        finalY = 30;
    }

    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('SIGNATURES', 14, finalY);
    finalY += 10;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);

    // Evaluator Signature
    doc.text('Evaluator:', 20, finalY);
    doc.line(20, finalY + 15, 90, finalY + 15);
    doc.text('Signature', 20, finalY + 20);
    doc.line(20, finalY + 30, 90, finalY + 30);
    doc.text('Date', 20, finalY + 35);

    // Employee Signature
    doc.text('Employee:', 110, finalY);
    doc.line(110, finalY + 15, 180, finalY + 15);
    doc.text('Signature', 110, finalY + 20);
    doc.line(110, finalY + 30, 180, finalY + 30);
    doc.text('Date', 110, finalY + 35);

    finalY += 45;

    // Remarks Section
    if (finalY > pageHeight - 50) {
        doc.addPage();
        finalY = 30;
    }

    doc.setFont('helvetica', 'bold');
    doc.text('REMARKS / COMMENTS:', 14, finalY);
    finalY += 5;
    doc.setFont('helvetica', 'normal');
    doc.rect(14, finalY, pageWidth - 28, 40);

    // Save
    doc.save(`Evaluation_${employee.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`);
};
