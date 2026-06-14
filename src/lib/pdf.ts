import path from 'path';

export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  // Polyfill DOM objects that pdf.js needs in Next.js Server environments
  if (typeof global !== 'undefined') {
    (global as any).DOMMatrix = (global as any).DOMMatrix || class {};
    (global as any).Path2D = (global as any).Path2D || class {};
    (global as any).ImageData = (global as any).ImageData || class {};
  }
  const { PDFParse } = require('pdf-parse');
  const parser = new PDFParse({ data: buffer });
  const data = await parser.getText();
  await parser.destroy();
  return data.text;
}

// Generate ATS Friendly PDF
export async function generateATSFriendlyPDF(resumeData: any): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const PDFDocument = require('pdfkit');
      // Create a document
      const doc = new PDFDocument({
        margin: 50,
        size: 'A4',
        info: {
          Title: `${resumeData.basics.name} Resume`,
          Author: resumeData.basics.name,
        }
      });

      const chunks: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      // Register Fonts (Roboto supports Cyrillic)
      const fontsDir = path.join(process.cwd(), 'public', 'fonts');
      doc.registerFont('Roboto-Regular', path.join(fontsDir, 'Roboto-Regular.ttf'));
      doc.registerFont('Roboto-Bold', path.join(fontsDir, 'Roboto-Bold.ttf'));

      // Helper function
      const drawLine = () => {
        doc.moveTo(doc.x, doc.y).lineTo(doc.page.width - 50, doc.y).stroke('#0f172a');
        doc.moveDown(0.5);
      };

      // Header
      doc.font('Roboto-Bold').fontSize(24).fillColor('#0f172a').text(resumeData.basics?.name || 'Candidate Resume', { align: 'center' });
      doc.font('Roboto-Regular').fontSize(10).fillColor('#334155').text(
        `${resumeData.basics?.phone || ''} | ${resumeData.basics?.email || ''}${resumeData.basics?.links ? ' | ' + resumeData.basics.links : ''}`,
        { align: 'center' }
      );
      doc.moveDown(1.5);

      // Summary
      if (resumeData.basics.summary) {
        doc.font('Roboto-Bold').fontSize(14).fillColor('#0f172a').text('PROFESSIONAL SUMMARY');
        drawLine();
        doc.font('Roboto-Regular').fontSize(11).fillColor('#1e293b').text(resumeData.basics.summary, { align: 'justify' });
        doc.moveDown(1);
      }

      // Skills
      if (resumeData.skills && resumeData.skills.length > 0) {
        doc.font('Roboto-Bold').fontSize(14).fillColor('#0f172a').text('SKILLS');
        drawLine();
        doc.font('Roboto-Regular').fontSize(11).fillColor('#1e293b').text(resumeData.skills.join(' • '));
        doc.moveDown(1);
      }

      // Experience
      if (resumeData.experience && resumeData.experience.length > 0) {
        doc.font('Roboto-Bold').fontSize(14).fillColor('#0f172a').text('EXPERIENCE');
        drawLine();
        
        resumeData.experience.forEach((job: any) => {
          doc.font('Roboto-Bold').fontSize(12).text(job.position, { continued: true });
          doc.font('Roboto-Regular').fontSize(12).text(` at ${job.company}`, { continued: true });
          
          // Align right workaround for date
          doc.font('Roboto-Regular').fontSize(10).fillColor('#64748b').text(`   ${job.period || ''}`, { align: 'right' });
          doc.moveDown(0.2);

          doc.fillColor('#1e293b').fontSize(11);
          job.bullets?.forEach((bullet: string) => {
            doc.text(`• ${bullet}`, { indent: 15, align: 'justify' });
          });
          doc.moveDown(0.5);
        });
      }

      // Education
      if (resumeData.education && resumeData.education.length > 0) {
        doc.font('Roboto-Bold').fontSize(14).fillColor('#0f172a').text('EDUCATION');
        drawLine();

        resumeData.education.forEach((edu: any) => {
          doc.font('Roboto-Bold').fontSize(12).text(edu.degree);
          doc.font('Roboto-Regular').fontSize(11).fillColor('#334155').text(`${edu.institution} | ${edu.period || ''}`);
          doc.moveDown(0.5);
        });
      }

      doc.end();
    } catch (e) {
      reject(e);
    }
  });
}
