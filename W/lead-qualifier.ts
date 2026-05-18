import { task } from "@trigger.dev/sdk/v3";
import OpenAI from "openai";
import { buildPrompt } from "./prompts/qualify-lead";

const deepseek = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: "https://api.deepseek.com",
});

export type CompanySize =
  | "1-10"
  | "11-50"
  | "51-200"
  | "201-500"
  | "501-1000"
  | "1000+";

export type AnnualBudget =
  | "Under $10k"
  | "$10k-$50k"
  | "$50k-$100k"
  | "$100k-$500k"
  | "$500k-$1M"
  | "Over $1M";

export type PurchaseTimeframe =
  | "0-3 months"
  | "3-6 months"
  | "6-12 months"
  | "12+ months";

export type ContactType = "phone" | "email";

export interface LeadInput {
  companyName: string;
  industry: string;
  companySize: CompanySize;
  annualBudget: AnnualBudget;
  painPoints: string;
  currentSolutions: string;
  purchaseTimeframe: PurchaseTimeframe;
  decisionMakerInfo: string;
  contactType: ContactType;
  contactValue: string;
}

export interface QualificationResult {
  score: number;
  tier: "Hot" | "Warm" | "Cold";
  overview: string[];
  strengths: string[];
  concerns: string[];
  recommendedActions: string[];
}

export const leadQualifier = task({
  id: "lead-qualifier",
  run: async (payload: LeadInput): Promise<QualificationResult> => {
    const prompt = buildPrompt(payload);

    const response = await deepseek.chat.completions.create({
      model: "deepseek-chat",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const raw = response.choices[0].message.content;
    if (!raw) throw new Error("DeepSeek returned empty response");

    const result = JSON.parse(raw) as QualificationResult;
    return result;
  },
});
