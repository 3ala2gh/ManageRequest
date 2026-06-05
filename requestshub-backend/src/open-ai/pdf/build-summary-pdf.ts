import { InternalServerErrorException } from '@nestjs/common';
import PDFDocument from 'pdfkit';

export async function buildSummaryPdf(params: {
    requestCode: string;
    clientName: string;
    summary: string;
}) {
    const { requestCode, clientName, summary } = params;

    return new Promise<Buffer>((resolve, reject) => {
        const doc = new PDFDocument({
            size: 'A4',
            margin: 50,
            info: {
                Title: `Request Summary - ${requestCode}`,
                Author: 'REQ HUB',
            },
        });

        const chunks: Buffer[] = [];
        doc.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', (error) =>
            reject(
                new InternalServerErrorException(
                    `PDF generation failed: ${error.message}`,
                ),
            ),
        );

        doc.fontSize(20).text('Request Completion Summary', {
            align: 'left',
        });
        doc.moveDown(0.5);
        doc.fontSize(12).text(`Request Title: ${requestCode}`);
        doc.fontSize(12).text(`Client: ${clientName}`);
        doc.moveDown(1);
        doc.fontSize(11).text(summary, {
            align: 'left',
            lineGap: 3,
        });

        doc.end();
    });
}
