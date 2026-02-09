
import { GoogleGenAI, Type } from "@google/genai";
import { PullRequest, AIInsight, AIModelConfig } from "../types";
import { CONFIG } from "../ConfigConstants";

export const analyzePRPerformance = async (
  prs: PullRequest[], 
  config: AIModelConfig
): Promise<AIInsight[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  
  const prSummary = prs.map(pr => ({
    title: pr.title,
    author: pr.author,
    state: pr.state,
    duration: pr.mergedAt 
      ? (new Date(pr.mergedAt).getTime() - new Date(pr.createdAt).getTime()) / (1000 * 60 * 60) 
      : 'ongoing',
    comments: pr.commentsCount,
    size: pr.linesAdded + pr.linesRemoved
  }));

  const systemInstructions = `
    You are an Engineering Excellence Advisor. 
    Focus: ${config.focus}. 
    Analysis Intensity: ${config.intensity}.
    ${config.customInstructions || ''}
    Analyze the provided PR data for bottlenecks, technical debt, and team health.
  `;

  const prompt = `PR Data for Analysis: ${JSON.stringify(prSummary)}`;

  try {
    const response = await ai.models.generateContent({
      model: CONFIG.AI.MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: systemInstructions,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              severity: { type: Type.STRING },
              recommendation: { type: Type.STRING }
            },
            required: ["title", "description", "severity", "recommendation"]
          }
        }
      }
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("AI Analysis Error:", error);
    return [{
      title: "Advisor Offline",
      description: "Unable to process insights with current settings.",
      severity: "low",
      recommendation: "Verify your configuration and try again."
    }];
  }
};
