import { GoogleGenAI } from '@google/genai';

export async function rewriteCVForATS(originalText: string, jobDescription: string, language: string = 'ru'): Promise<any> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const prompt = `
You are an expert HR and ATS software simulator. Your task is to rewrite the provided candidate's CV strictly matching the requirements of the provided Job Description.

CRITICAL RULES:
1. DO NOT LIE. Do not invent any skills, experience, or education that the candidate does not have in their original CV.
2. DO NOT hallucinate dates or metrics. 
3. Re-prioritize and accentuate the existing skills and bullet points that are most relevant to the Job Description.
4. Rewrite the summary to align with the role requested.
5. Emphasize keywords from the Job Description using the candidate's actual experience.
6. MANDATORY LANGUAGE REQUIREMENT: All generated text content MUST be in this language: ${language.toUpperCase()}. Do not translate the JSON keys, ONLY translate and write the values in ${language.toUpperCase()}.

OUTPUT FORMAT: 
You MUST return ONLY valid JSON matching this structure perfectly. Do not include markdown codeblocks like \`\`\`json, just the raw JSON.

{
  "basics": {
    "name": "Candidate Full Name",
    "email": "email@example.com",
    "phone": "phone number",
    "links": "LinkedIn/GitHub links if any",
    "summary": "A strong, ATS-optimized 3-4 sentence professional summary focusing on the target job."
  },
  "skills": ["Skill 1", "Skill 2"],
  "experience": [
    {
      "company": "Company Name",
      "position": "Job Title",
      "period": "Start Date - End Date",
      "bullets": [
        "Action-oriented bullet point highlighting achievements relevant to the JD",
        ...
      ]
    }
  ],
  "education": [
    {
      "institution": "University Name",
      "degree": "Degree and Major",
      "period": "Years"
    }
  ]
}

### Job Description:
${jobDescription}

### Candidate's Original CV Text:
${originalText}
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.3, // Low temperature for factual accuracy
      }
    });

    const responseText = response.text || '';
    
    // Attempt to extract JSON if formatted with markdown
    const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/);
    const cleanJsonString = jsonMatch ? jsonMatch[1] : responseText;
    
    return JSON.parse(cleanJsonString.trim());
  } catch (error) {
    console.error('Error in AI processing:', error);
    throw new Error('Failed to parse or generate CV via AI. Please ensure GEMINI_API_KEY is valid.');
  }
}
