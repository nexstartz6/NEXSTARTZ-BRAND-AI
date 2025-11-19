import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { Competitor, Source, RegistrationGuide } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const extractSources = (response: GenerateContentResponse): Source[] => {
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (!chunks) return [];
    
    const sources: Source[] = [];
    for (const chunk of chunks) {
        if (chunk.web) {
            sources.push({
                uri: chunk.web.uri,
                title: chunk.web.title,
            });
        }
    }
    return sources;
}

export const generateBrandNames = async (description: string, keywords: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `Generate 5 creative, modern, and memorable brand names for a business with the following description and keywords. For each name, provide a short, compelling description.
        
        Description: "${description}"
        Keywords: "${keywords}"
        
        Return a JSON array where each object has "name" and "description" keys.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
          },
          required: ["name", "description"],
        },
      },
    },
  });

  const jsonText = response.text.trim();
  return JSON.parse(jsonText);
};


export const generateSlogans = async (brandName: string, description: string) => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Generate 5 catchy and professional slogans for a brand named "${brandName}".
        
        The brand is described as: "${description}".
        
        The slogans should be short, memorable, and reflect the brand's essence.
        Return a JSON array of strings.`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.STRING,
                },
            },
        },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
};

export const checkTrademark = async (brandName: string) => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Using your search tool, perform a preliminary check to see if the brand name "${brandName}" is potentially trademarked or widely used in the United States. 
        
        Search for direct matches and close variations in relevant industries. Provide a summary of your findings, including any companies or products using a similar name.
        
        IMPORTANT: Start your response with the following disclaimer, exactly as written:
        "DISCLAIMER: This is an AI-generated preliminary check and is not a substitute for a professional legal opinion or a comprehensive trademark search. Consult a qualified attorney for legal advice."
        
        Then, present your findings.`,
        config: {
            tools: [{ googleSearch: {} }],
        }
    });
    return {
        text: response.text,
        sources: extractSources(response),
    };
};

export const checkDomainRegistration = async (brandName: string) => {
    const sanitizedName = brandName.toLowerCase().replace(/\s+/g, '');
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Based on your knowledge, analyze the likely availability of the following domain names for "${brandName}".
        Check these TLDs: .com, .io, .ai, .co, .app.
        
        For each domain:
        1.  Provide a status ('LIKELY_AVAILABLE', 'LIKELY_TAKEN', or 'UNKNOWN').
        2.  Provide a brief reason for your assessment.
        3.  If LIKELY_AVAILABLE, provide a list of 2-3 popular registrars with their names and a direct search link for the domain.
        
        Return a JSON array where each object has "domain", "status", "reason", and an optional "registrars" array of objects with "name" and "link" keys.
        Example link format for GoDaddy: https://www.godaddy.com/domainsearch/find?checkAvail=1&domainToCheck=${sanitizedName}.com
        Example link format for Namecheap: https://www.namecheap.com/domains/registration/results/?domain=${sanitizedName}.com`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        domain: { type: Type.STRING },
                        status: { type: Type.STRING, enum: ['LIKELY_AVAILABLE', 'LIKELY_TAKEN', 'UNKNOWN'] },
                        reason: { type: Type.STRING },
                        registrars: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    name: { type: Type.STRING },
                                    link: { type: Type.STRING }
                                },
                                required: ['name', 'link']
                            }
                        }
                    },
                    required: ["domain", "status", "reason"],
                },
            },
        },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
};


export const checkCompetitors = async (description: string, isThinkingMode: boolean): Promise<{ competitors: Competitor[], sources: Source[] }> => {
    
    const model = isThinkingMode ? "gemini-3-pro-preview" : "gemini-2.5-flash";
    const config: any = {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                    weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ["name", "summary", "strengths", "weaknesses"],
            },
        },
    };

    if (isThinkingMode) {
        config.thinkingConfig = { thinkingBudget: 32768 };
    }

    const response = await ai.models.generateContent({
        model,
        contents: `Using your search tool, analyze the competitive landscape for a business with the following description. Identify the top 3-4 direct competitors.
        
        Business Description: "${description}"
        
        For each competitor, provide:
        1. Their name.
        2. A brief summary of what they do, based on current information.
        3. A list of 2-3 key strengths.
        4. A list of 2-3 potential weaknesses.
        
        Return a JSON array of objects, where each object represents a competitor and has the keys: "name", "summary", "strengths" (as an array of strings), and "weaknesses" (as an array of strings).`,
        config,
    });

    const jsonText = response.text.trim();
    return {
        competitors: JSON.parse(jsonText),
        sources: extractSources(response),
    };
};

export const generateRegistrationGuide = async (brandName: string, description: string): Promise<RegistrationGuide> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Act as a business startup consultant. For a business named '${brandName}' with the description '${description}', generate a concise, step-by-step guide for registering the business and trademark in the United States. Also, include steps for securing an online presence.
        IMPORTANT: Start the details for each step with an action verb.
        Return a JSON object with three keys: 'businessRegistration', 'trademarkApplication', and 'onlinePresence'. Each key should hold an array of objects, where each object has 'step' and 'details' string properties.`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    businessRegistration: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                step: { type: Type.STRING },
                                details: { type: Type.STRING }
                            },
                            required: ['step', 'details']
                        }
                    },
                    trademarkApplication: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                step: { type: Type.STRING },
                                details: { type: Type.STRING }
                            },
                            required: ['step', 'details']
                        }
                    },
                    onlinePresence: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                step: { type: Type.STRING },
                                details: { type: Type.STRING }
                            },
                            required: ['step', 'details']
                        }
                    },
                },
                required: ['businessRegistration', 'trademarkApplication', 'onlinePresence']
            },
        },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
};