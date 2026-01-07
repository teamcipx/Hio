
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getEarningAdvice = async (userStats: any, availableTasks: any[]) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `
        As an AI Earning Coach for EarnFlow Pro, provide a short, motivating strategy (max 100 words) for the user to maximize their earnings today.
        
        User Context:
        - Current Balance: $${userStats.balance}
        - Total Points: ${userStats.points}
        - Available Tasks: ${JSON.stringify(availableTasks.map(t => ({ title: t.title, reward: t.reward })))}
        
        Focus on:
        1. High ROI tasks.
        2. Diversification.
        3. Daily streaks.
      `,
      config: {
        temperature: 0.7,
        topP: 0.95,
      }
    });

    return response.text;
  } catch (error) {
    console.error("Gemini advice error:", error);
    return "Keep completing tasks daily to maximize your bonus multiplier!";
  }
};

export const chatWithCoach = async (message: string, context: any) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: message,
      config: {
        systemInstruction: "You are the EarnFlow Pro AI Assistant. You help users understand how to earn more, explain task requirements, and give financial tips based on their mock app activity. Be friendly, encouraging, and concise.",
      }
    });
    return response.text;
  } catch (error) {
    console.error("Chat error:", error);
    return "I'm having trouble connecting to the network. Try again in a moment!";
  }
};
