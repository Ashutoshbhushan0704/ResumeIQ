import { NextRequest, NextResponse } from 'next/server';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('resume') as File | null;
    const jobRole = formData.get('jobRole') as string | null;

    // Validation
    if (!file) return NextResponse.json({ error: 'No file uploaded.' }, { status: 400 });
    if (!jobRole?.trim()) return NextResponse.json({ error: 'Please specify a target job role.' }, { status: 400 });
    if (file.size > MAX_FILE_SIZE) return NextResponse.json({ error: 'File too large. Maximum size is 5MB.' }, { status: 400 });
    if (file.type !== 'application/pdf') return NextResponse.json({ error: 'Only PDF files are accepted.' }, { status: 400 });

    // Extract text from PDF
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    let resumeText = '';
    try {
      const pdfParse = (await import('pdf-parse')).default;
      const parsed = await pdfParse(buffer);
      resumeText = parsed.text;
    } catch {
      return NextResponse.json({ error: 'Failed to extract text from PDF. Please ensure the PDF is not scanned/image-only.' }, { status: 422 });
    }

    if (!resumeText.trim() || resumeText.trim().length < 100) {
      return NextResponse.json({ error: 'Could not extract enough text from the PDF. It may be image-based or empty.' }, { status: 422 });
    }

    // AI Analysis
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'AI service not configured.' }, { status: 500 });

    const systemPrompt = `You are an expert resume analyst and career coach. Analyze resumes objectively and return ONLY valid JSON with no markdown, no code fences, no extra text.`;

    const userPrompt = `Analyze this resume for the role: "${jobRole}"

RESUME TEXT:
${resumeText.slice(0, 6000)}

Return ONLY this exact JSON structure (no markdown, no extra text):
{
  "score": <integer 0-100>,
  "scoreLabel": "<Poor|Fair|Good|Excellent>",
  "summary": "<2-sentence overall assessment>",
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>", "<strength 4>", "<strength 5>"],
  "gaps": ["<missing skill/keyword 1>", "<missing skill/keyword 2>", "<missing skill/keyword 3>", "<missing skill/keyword 4>", "<missing skill/keyword 5>"],
  "improvements": [
    { "title": "<short title>", "detail": "<actionable 1-2 sentence tip>" },
    { "title": "<short title>", "detail": "<actionable 1-2 sentence tip>" },
    { "title": "<short title>", "detail": "<actionable 1-2 sentence tip>" }
  ],
  "experienceYears": <estimated years as integer or null>,
  "topSkills": ["<skill1>", "<skill2>", "<skill3>", "<skill4>", "<skill5>"]
}`;

    const aiRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.3,
        max_tokens: 1200,
      }),
    });

    if (!aiRes.ok) {
      const errData = await aiRes.json();
      console.error('OpenAI error:', errData);
      return NextResponse.json({ error: 'AI analysis failed. Please try again.' }, { status: 502 });
    }

    const aiData = await aiRes.json();
    const rawContent = aiData.choices?.[0]?.message?.content ?? '';

    // Safe JSON parsing — strip any accidental markdown fences
    let result;
    try {
      const cleaned = rawContent.replace(/```json|```/g, '').trim();
      result = JSON.parse(cleaned);
    } catch {
      console.error('JSON parse failed. Raw:', rawContent);
      return NextResponse.json({ error: 'AI returned an unexpected format. Please try again.' }, { status: 502 });
    }

    return NextResponse.json(result);
  } catch (err: any) {
    console.error('Unhandled error:', err);
    return NextResponse.json({ error: 'An unexpected error occurred.' }, { status: 500 });
  }
}
