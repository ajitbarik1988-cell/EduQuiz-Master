
import { GoogleGenAI, Type } from "@google/genai";
import { QuestionPattern, Difficulty, Question } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateQuizFromContent(
  content: string, 
  topic: string, 
  difficulty: Difficulty,
  patterns: QuestionPattern[],
  image?: string // base64
): Promise<Question[]> {
  const patternsList = patterns.join(', ');
  
  const prompt = `
    Acts as an expert educational content creator. Your task is to generate a structured educational quiz based on the provided material.
    Topic: ${topic}
    Difficulty: ${difficulty}
    
    STRICT QUANTITY REQUIREMENT: 
    You must generate EXACTLY 30 unique questions for EACH of the following patterns: [${patternsList}].
    
    Do NOT generate questions for any pattern not in that list.
    Total questions required: ${patterns.length * 30}.
    
    Content Source Material:
    ${content}
    
    Format Requirements:
    - For MCQ: Provide 4 options.
    - For MATCHING: Provide pairs.
    - Return as a single JSON array of objects.
  `;

  const responseSchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.STRING },
        pattern: { 
          type: Type.STRING, 
          description: `Must be exactly one of: ${patternsList}` 
        },
        text: { type: Type.STRING },
        options: { 
          type: Type.ARRAY, 
          items: { type: Type.STRING }, 
          description: "Required only for MCQ." 
        },
        correctAnswer: { type: Type.STRING, description: "Correct answer string." },
        explanation: { type: Type.STRING, description: "Why it is correct." },
        points: { type: Type.NUMBER },
        matchPairs: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              left: { type: Type.STRING },
              right: { type: Type.STRING }
            }
          },
          description: "Only for MATCHING pattern."
        }
      },
      required: ["id", "pattern", "text", "correctAnswer", "explanation"]
    }
  };

  const contents: any = { parts: [{ text: prompt }] };
  if (image) {
    contents.parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: image.split(',')[1]
      }
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents,
    config: {
      responseMimeType: "application/json",
      responseSchema: responseSchema,
      temperature: 0.7,
    }
  });

  try {
    const text = response.text;
    if (!text) throw new Error("No response text");
    const parsed: Question[] = JSON.parse(text);
    
    // Safety Enforcer: 
    // 1. Filter only selected patterns
    // 2. Ensure exactly 30 per pattern by slicing
    const finalQuestions: Question[] = [];
    
    patterns.forEach(patternType => {
      const patternQuestions = parsed.filter(q => q.pattern === patternType);
      // If AI under-generates, we keep what we have. 
      // If it over-generates (common), we slice to exactly 30.
      finalQuestions.push(...patternQuestions.slice(0, 30));
    });

    return finalQuestions;
  } catch (e) {
    console.error("Failed to parse quiz", e);
    return [];
  }
}
