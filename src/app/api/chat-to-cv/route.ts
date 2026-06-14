import { NextResponse } from 'next/server';
import { generateATSFriendlyPDF } from '@/lib/pdf';
import { rewriteCVForATS } from '@/lib/ai';

export const maxDuration = 60; // Allow more time for AI processing if on Vercel

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { answers, jobDescription, language } = body;

    if (!answers || !Array.isArray(answers)) {
      return NextResponse.json({ error: 'Missing chat answers' }, { status: 400 });
    }

    // Convert answers to a structured text format
    const originalText = answers.map((a: any) => `Вопрос: ${a.questionText}\nОтвет: ${a.answerText}`).join('\n\n');

    // Call Gemini AI to restructure and optimize based on Job Description
    console.log('🤖 Parsing Chat Answers with AI...');
    const optimizedResumeData = await rewriteCVForATS(originalText, jobDescription || "General Position", language);

    // Generate visually appealing and ATS friendly PDF
    console.log('🎨 Generating new ATS-Friendly PDF from chat data...');
    const newPdfBuffer = await generateATSFriendlyPDF(optimizedResumeData);

    // Return the PDF buffer directly so frontend can trigger download
    return new NextResponse(newPdfBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Disposition': `attachment; filename="ATS_Generated_CV_${language ? language.toUpperCase() : 'RU'}.pdf"`,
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
