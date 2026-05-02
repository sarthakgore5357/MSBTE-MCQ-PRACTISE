import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is missing in environment variables.");
}

const ai = new GoogleGenAI({ apiKey });

export async function generateMCQsFromSyllabus(
  syllabusText: string,
  count: number = 10,
  difficulty: 'easy' | 'medium' | 'hard' = 'medium',
  topic?: string
) {
  const prompt = `
    You are an expert examiner for MSBTE (Maharashtra State Board of Technical Education) Diploma.
    Your task is to generate ${count} high-quality Multiple Choice Questions (MCQs) based on the provided syllabus text.
    
    Level: MSBTE Diploma (Engineering Technical Level)
    Difficulty: ${difficulty.toUpperCase()}
    ${topic ? `Focus Topic: ${topic}` : ''}
    
    Types of questions to include:
    - Remember: Basic facts and terminology.
    - Understand: Conceptual understanding.
    - Apply: Scenario-based or numerical application of concepts.

    Each MCQ MUST follow this strict structure:
    - Question
    - 4 options (A, B, C, D)
    - Correct answer
    - Short explanation
    - A "Hint" section (small paragraph explaining related theory before answering)

    Syllabus Text Snippet:
    """
    ${syllabusText.substring(0, 5000)}
    """

    Return the result as a JSON array of objects.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              question: { type: Type.STRING },
              options: {
                type: Type.OBJECT,
                properties: {
                  A: { type: Type.STRING },
                  B: { type: Type.STRING },
                  C: { type: Type.STRING },
                  D: { type: Type.STRING },
                },
                required: ["A", "B", "C", "D"],
              },
              correctAnswer: { 
                type: Type.STRING,
                description: "One of 'A', 'B', 'C', 'D'"
              },
              explanation: { type: Type.STRING },
              hint: { type: Type.STRING },
              difficulty: { type: Type.STRING },
              category: { type: Type.STRING, description: "The topic or chapter name" },
            },
            required: ["id", "question", "options", "correctAnswer", "explanation", "hint", "difficulty", "category"],
          },
        },
      },
    });

    const text = response.text;
    return JSON.parse(text || "[]");
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
}
