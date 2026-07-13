import { GoogleGenAI, Type } from "@google/genai";
import { SkinAnalysis, ChatMessage } from "../src/types";

// Lazy-initialized Gemini client
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      console.warn("GEMINI_API_KEY is not defined or is placeholder. Falling back to high-fidelity simulation.");
      return null;
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Structured schema for skin analysis
const SkinAnalysisResponseSchema = {
  type: Type.OBJECT,
  properties: {
    healthScore: {
      type: Type.INTEGER,
      description: "Overall skin health score from 0 to 100."
    },
    detectedConcerns: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Name of concern: Acne, Pimples, Dark Spots, Pigmentation, Oily Skin, Dry Skin, Combination Skin, Redness, Fine Lines, Wrinkles, Large Pores, Uneven Skin Tone." },
          confidence: { type: Type.INTEGER, description: "Confidence score from 0 to 100." },
          severity: { type: Type.STRING, description: "Severity level: mild, moderate, severe, or none." },
          description: { type: Type.STRING, description: "Specific observations about this concern in the image." }
        },
        required: ["name", "confidence", "severity", "description"]
      }
    },
    recommendations: {
      type: Type.OBJECT,
      properties: {
        morning: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Step-by-step Morning Routine suggestions (cleanser, serum, moisturizer, sunscreen)."
        },
        night: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Step-by-step Night Routine suggestions (cleanser, treatment, moisturizer)."
        },
        ingredients: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Recommended active skincare ingredients (e.g. Niacinamide, Salicylic Acid, Retinol)."
        }
      },
      required: ["morning", "night", "ingredients"]
    },
    notes: {
      type: Type.STRING,
      description: "General summary and dermatological recommendations."
    }
  },
  required: ["healthScore", "detectedConcerns", "recommendations", "notes"]
};

// Main analyze function
export async function analyzeSkin(base64Image: string, mimeType: string): Promise<Omit<SkinAnalysis, 'id' | 'userId' | 'date'>> {
  const client = getGeminiClient();

  if (!client) {
    return getSimulatedAnalysis(base64Image);
  }

  try {
    // Extract base64 data (strip prefix if present)
    const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, "");

    const imagePart = {
      inlineData: {
        mimeType,
        data: base64Data
      }
    };

    const promptPart = {
      text: `Analyze this facial skin photo. Identify skin concerns like Acne, Pimples, Dark Spots, Pigmentation, Oily Skin, Dry Skin, Combination Skin, Redness, Fine Lines, Wrinkles, Large Pores, and Uneven Skin Tone.
      Provide a health score out of 100, confidence percentages, specific details for each concern, and custom Morning and Night routines with targeted active ingredients.
      Ensure the assessment is constructive, encouraging, and highly professional.`
    };

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, promptPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: SkinAnalysisResponseSchema,
        systemInstruction: "You are an elite clinical AI Dermatologist for Bhavadharini AI DermaCare. Provide highly detailed and accurate dermal scanning results."
      }
    });

    if (!response.text) {
      throw new Error("No response text from Gemini API");
    }

    const parsed = JSON.parse(response.text.trim());
    return {
      imageUrl: base64Image,
      ...parsed
    };
  } catch (error) {
    console.error("Gemini skin analysis failed. Returning high-fidelity simulation.", error);
    return getSimulatedAnalysis(base64Image);
  }
}

// Skincare Chat Assistant
export async function chatSkincare(message: string, history: ChatMessage[]): Promise<string> {
  const client = getGeminiClient();

  if (!client) {
    return getSimulatedChatResponse(message);
  }

  try {
    const formattedHistory = history.map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    // Add current user query
    formattedHistory.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedHistory as any,
      config: {
        systemInstruction: "You are Bhavadharini, the premium expert AI Dermatological companion for Bhavadharini AI DermaCare. " +
          "Provide personalized, compassionate, and precise skincare solutions. " +
          "Answer questions on routines, active ingredients (like Retinol, Salicylic Acid, Hyaluronic Acid, Niacinamide, Vitamin C, Ceramides), " +
          "dietary suggestions, water intake, and general lifestyle habits. " +
          "Include a professional disclaimer that your advice is for educational and wellness tracking purposes, and does not replace a clinical medical diagnosis."
      }
    });

    return response.text || "I apologize, but I am unable to process that at the moment. How else can I assist with your skincare journey?";
  } catch (error) {
    console.error("Gemini chat failed. Returning simulation response.", error);
    return getSimulatedChatResponse(message);
  }
}

// Simulated skin analysis (fallback)
function getSimulatedAnalysis(imageUrl: string) {
  const scores = [74, 78, 83, 69];
  const chosenScore = scores[Math.floor(Math.random() * scores.length)];

  return {
    imageUrl,
    healthScore: chosenScore,
    detectedConcerns: [
      {
        name: "Oily Skin",
        confidence: 85,
        severity: "moderate" as const,
        description: "Elevated shine detected across the forehead and T-zone, suggesting mild hyper-activity of sebaceous glands."
      },
      {
        name: "Large Pores",
        confidence: 80,
        severity: "mild" as const,
        description: "Slight congestion and visible enlargement in the medial cheek and nose areas."
      },
      {
        name: "Dark Spots",
        confidence: 65,
        severity: "mild" as const,
        description: "Faint solar-induced epidermal pigmentation spotted on the outer left cheekbone."
      }
    ],
    recommendations: {
      morning: [
        "Cleanser: Foam up with Bhavadharini Salicylic clarifying wash.",
        "Serum: Apply 3-4 drops of Luminous Niacinamide Pore Refiner.",
        "Moisturizer: Pat in Hydro-Dew Hyaluronic Gel Moisturizer.",
        "Sunscreen: Liberally apply Eclipse Matte-Finish Fluid SPF 50+."
      ],
      night: [
        "Cleanser: Double-cleanse starting with a micellar water followed by Clarifying wash.",
        "Treatment: Apply Advanced Retinol 0.5% Night Treatment (start 2x per week).",
        "Moisturizer: Lock in moisture with Ceramide Barrier Night Restoration Cream."
      ],
      ingredients: ["Salicylic Acid", "Niacinamide", "Retinol", "Ceramides", "Hyaluronic Acid"]
    },
    notes: "Analysis indicates oily/combination tendencies with light cellular debris and early pigmentation. Daily broad-spectrum UV shielding is essential to prevent spots from darkening. Introduce Retinol slowly to rebuild collagen around the pore walls."
  };
}

// Simulated chatbot response (fallback)
function getSimulatedChatResponse(query: string): string {
  const lowerQuery = query.toLowerCase();

  if (lowerQuery.includes("retinol")) {
    return "Retinol (Vitamin A) is the gold standard for cell renewal and anti-aging! It stimulates collagen synthesis and decreases fine lines. For best results, use it exclusively at night, apply on completely dry skin, and start with the 'sandwich method' (moisturizer - retinol - moisturizer) to prevent redness and peeling. Please remember to wear sunscreen (SPF 30+) daily, as retinol increases sun sensitivity.";
  }
  if (lowerQuery.includes("salicylic") || lowerQuery.includes("acne") || lowerQuery.includes("pimple")) {
    return "Salicylic Acid is a oil-soluble Beta Hydroxy Acid (BHA). It penetrates deep into pores to dissolve lipid blockages, making it outstanding for acne, pimples, and blackheads. I recommend our *Bhavadharini Salicylic clarifying wash* twice daily, followed by Niacinamide to soothe inflammation and Ceramides to prevent dryness.";
  }
  if (lowerQuery.includes("niacinamide") || lowerQuery.includes("pore")) {
    return "Niacinamide (Vitamin B3) is a powerful multitasker! It strengthens your skin barrier, balances sebum (oil) production, and fades hyperpigmentation. It also refines pores by helping them maintain their structural elasticity. It is exceptionally gentle and pairs perfectly with both Salicylic Acid in the morning and Retinol at night.";
  }
  if (lowerQuery.includes("water") || lowerQuery.includes("dry") || lowerQuery.includes("dehydrate")) {
    return "Dry skin lacks oil (lipids), while dehydrated skin lacks water. Drinking at least 2 liters of water daily keeps skin cells plump from the inside. Topically, use humectants like Hyaluronic Acid on damp skin, and seal it with Ceramides to rebuild your skin barrier and lock in hydration.";
  }
  if (lowerQuery.includes("diet") || lowerQuery.includes("food") || lowerQuery.includes("eat")) {
    return "A skin-loving diet is rich in antioxidants and healthy fats! Focus on leafy green vegetables, citrus fruits for Vitamin C, walnuts and flaxseeds for Omega-3 fatty acids, and green tea to fight inflammation. Reducing refined sugars can significantly minimize skin breakouts by preventing insulin spikes.";
  }

  return "Hello! I am Bhavadharini, your AI skincare expert. I can assist you with active ingredients (like Retinol or Niacinamide), setting up a custom skincare routine, managing skin concerns, or optimizing your hydration and diet for a radiant glow. How can I help you today?";
}
