
import { GoogleGenAI, Type } from "@google/genai";
import { Listing, TenantBrief } from '../types';

export const generateTenantBrief = async (listing: Listing): Promise<TenantBrief> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Act as a professional Tenant Advocate. Analyze this apartment data and provide a "Tenant Brief".
    Address: ${listing.address}
    Price: $${listing.price}
    Stabilization: ${listing.stabilizationStatus}
    Year Built: ${listing.history.yearBuilt}
    Open Violations: ${listing.history.openViolations}
    Complaints: ${listing.history.complaintsPastYear}
    Flood Risk: ${listing.risk.floodZone}

    Return a JSON response following this structure:
    {
      "summary": "A 2-3 sentence overview of the building's reliability and value.",
      "redFlags": ["List of potential issues based on data"],
      "greenFlags": ["List of positive aspects based on data"],
      "negotiationTips": ["Strategic advice for the renter"]
    }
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
            summary: { type: Type.STRING },
            redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
            greenFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
            negotiationTips: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["summary", "redFlags", "greenFlags", "negotiationTips"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("AI Brief Error:", error);
    return {
      summary: "Data synthesis currently unavailable. Manual review of violations is recommended.",
      redFlags: listing.history.openViolations > 5 ? ["High violation count detected."] : [],
      greenFlags: listing.stabilizationStatus.includes('Stabilized') ? ["Protected rent status."] : [],
      negotiationTips: ["Always request a lead paint disclosure.", "Check for heat and hot water history."]
    };
  }
};
