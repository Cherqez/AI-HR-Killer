import { NextResponse } from 'next/server';
import { extractTextFromPDF, generateATSFriendlyPDF } from '@/lib/pdf';
import { rewriteCVForATS } from '@/lib/ai';

export const maxDuration = 60; // Allow more time for AI processing if on Vercel

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const pdfFile = formData.get('pdf') as File;
    const jobDescription = formData.get('jobDescription') as string;
    const language = (formData.get('language') as string) || 'ru';

    if (!pdfFile || !jobDescription) {
      return NextResponse.json({ error: 'Missing PDF file or Job Description' }, { status: 400 });
    }

    // Convert File to Buffer
    const arrayBuffer = await pdfFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Step 1: Extract text from uploaded PDF
    console.log('📝 Extracting text from original PDF...');
    const originalText = await extractTextFromPDF(buffer);

    // Step 2: Call Gemini AI to restructure and optimize based on Job Description
    console.log('🤖 Parsing with AI...');
    const optimizedResumeData = await rewriteCVForATS(originalText, jobDescription, language);

    // Step 3: Generate visually appealing and ATS friendly PDF
    console.log('🎨 Generating new ATS-Friendly PDF...');
    const newPdfBuffer = await generateATSFriendlyPDF(optimizedResumeData);

    // Return the PDF buffer directly so frontend can trigger download
    return new NextResponse(newPdfBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Disposition': 'attachment; filename="ATS_Optimized_Resume.pdf"',
        'Content-Type': 'application/pdf',
      },
    });

  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Error occurred while generating ATS resume.' },
      { status: 500 }
    );
  }
}
