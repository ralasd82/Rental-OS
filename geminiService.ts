
import { GoogleGenAI, Type } from "@google/genai";
import { AppState, Tenant, Payment } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getRentalInsights = async (state: AppState) => {
  if (state.tenants.length === 0) return [];

  const prompt = `
    Analyze this rental property management data:
    Apartments: ${JSON.stringify(state.apartments.map(a => ({ name: a.name, rent: a.monthlyRent })))}
    Tenants: ${JSON.stringify(state.tenants.map(t => ({ name: t.name, status: t.status, checkIn: t.checkInDate })))}
    Payments: ${JSON.stringify(state.payments.slice(-20).map(p => ({ amount: p.amount, type: p.type, date: p.date })))}
    
    Provide exactly 3 strategic management insights for the property manager. 
    Focus on: Revenue health, tenant retention risks, or collection optimization.
    
    Format: JSON { "insights": [ { "title": string, "description": string, "impact": "low" | "medium" | "high" } ] }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            insights: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  impact: { type: Type.STRING }
                },
                required: ["title", "description", "impact"]
              }
            }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text);
    return parsed.insights;
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    return [];
  }
};

export const generateTenantNotice = async (tenant: Tenant, balance: number) => {
  const prompt = `
    Generate a professional and kind rent reminder notice for ${tenant.name}.
    Current Overdue Balance: $${balance}.
    The notice should be supportive but firm, suggesting a conversation if they are having difficulties.
    Format as HTML with clean typography.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Notice Error:", error);
    return "Error generating notice.";
  }
};
