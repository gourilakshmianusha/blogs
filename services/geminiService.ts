
import { GoogleGenAI, Type } from "@google/genai";
import { GeneratedBlog } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateBlogContent = async (topic: string, style: string): Promise<GeneratedBlog> => {
  // Using gemini-3-pro-preview for best-in-class search grounding and citation embedding
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `Write an extensive, high-quality, professional long-form blog post about "${topic}" in a ${style} style. 
    Use Google Search to find factual, up-to-date information.
    
    IMPORTANT: You MUST embed relevant external backlinks directly into the flow of the paragraphs. 
    Whenever you mention a fact, statistic, or specific entity that can be referenced, include a clickable Markdown link in the format: [Source Title](URL). 
    Do NOT create a separate references section; put all links inside the narrative text itself.
    
    The post must be comprehensive:
    1. A catchy, SEO-optimized title.
    2. A compelling subtitle.
    3. An introductory section (without a heading).
    4. 5 to 7 detailed body sections with descriptive headings.
    5. A concluding section.
    
    Total word count should be 1200-1500 words.
    
    Also, provide 5 highly descriptive prompts for generating unique, photorealistic images: 
    - 1 for a hero image.
    - 4 for context within the text body.`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          subtitle: { type: Type.STRING },
          sections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                heading: { type: Type.STRING },
                content: { type: Type.STRING }
              },
              required: ["heading", "content"]
            }
          },
          imagePrompts: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["title", "subtitle", "sections", "imagePrompts"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No content generated");
  
  return JSON.parse(text) as GeneratedBlog;
};

export const generateBlogImage = async (prompt: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          text: `Professional, photorealistic blog photography: ${prompt}. High quality, cinematic lighting, 8k resolution, clean composition, editorial style.`,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "16:9"
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("No image data returned from API");
};
