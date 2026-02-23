import { GoogleGenAI, Type } from "@google/genai";

const MODEL_NAME = "gemini-3-flash-preview";

export interface JobMatch {
  title: string;
  company: string;
  location: string;
  url: string;
  description: string;
  matchScore: number;
  matchReason: string;
  postedAt: string;
}

export async function findJobMatches(resumeText: string): Promise<JobMatch[]> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const currentDate = new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  const prompt = `
    Today's date is ${currentDate}.
    You are an expert career consultant. 
    Analyze the following resume and find 10 ACTIVELY HIRING job listings that are the most relevant matches.
    Use Google Search to find real, current job postings.
    
    CRITICAL VERIFICATION REQUIREMENTS:
    1. RECENT ONLY: Prioritize jobs posted in the last 7 days. Do not include jobs older than 14 days.
    2. DIRECT & ACTIVE LINKS: The 'url' MUST be the direct link to the specific job posting. 
    3. VERIFY STATUS: Ensure the job is still accepting applications. Avoid links that lead to "Job No Longer Available", "404 Not Found", or generic company "Careers" pages.
    4. SOURCE DIVERSITY: Look across LinkedIn, Indeed, Glassdoor, and direct company career pages.

    Resume:
    ${resumeText}

    Return the results as a JSON array of objects. Each object must have:
    - title: Job title
    - company: Company name
    - location: Job location
    - url: Direct, verified link to the specific job posting
    - description: Brief summary of the role
    - matchScore: A number from 0 to 100 indicating how well the candidate fits
    - matchReason: A short explanation of why this is a good match based on their skills.
    - postedAt: Specific posting date or relative time (e.g., "Posted 2 days ago")
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              company: { type: Type.STRING },
              location: { type: Type.STRING },
              url: { type: Type.STRING },
              description: { type: Type.STRING },
              matchScore: { type: Type.NUMBER },
              matchReason: { type: Type.STRING },
              postedAt: { type: Type.STRING },
            },
            required: ["title", "company", "location", "url", "description", "matchScore", "matchReason", "postedAt"],
          },
        },
      },
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text);
  } catch (error) {
    console.error("Error finding job matches:", error);
    throw error;
  }
}
