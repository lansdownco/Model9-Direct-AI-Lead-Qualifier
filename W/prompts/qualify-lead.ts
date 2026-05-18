import { LeadInput } from "../lead-qualifier";

export function buildPrompt(lead: LeadInput): string {
  return `You are an expert B2B sales qualification specialist. Analyze this lead and return a JSON qualification result.

Lead Information:
- Company: ${lead.companyName}
- Industry: ${lead.industry}
- Company Size: ${lead.companySize} employees
- Annual Budget: ${lead.annualBudget}
- Primary Pain Points: ${lead.painPoints}
- Current Solutions: ${lead.currentSolutions}
- Purchase Timeframe: ${lead.purchaseTimeframe}
- Decision Maker: ${lead.decisionMakerInfo}
- Contact: ${lead.contactType} — ${lead.contactValue}

Return ONLY a valid JSON object with this exact structure:
{
  "score": <integer 0-100>,
  "tier": <"Hot" | "Warm" | "Cold">,
  "overview": [<array of 3-5 bullet strings, each 15-25 words, covering overall lead quality and fit>],
  "strengths": [<array of 3-5 bullet strings, each 15-25 words, highlighting the strongest positive signals>],
  "concerns": [<array of 3-5 bullet strings, each 15-25 words, identifying key risks, gaps, or red flags>],
  "recommendedActions": [<array of 3-5 bullet strings, each 15-25 words, on the best next steps to advance or disqualify>]
}

Scoring guidelines:
- Hot (75-100): Clear budget ($100k+), timeframe 0-3 months, decision maker engaged, strong pain point
- Warm (40-74): Some budget clarity ($10k-$100k), timeframe 3-6 months, partial authority
- Cold (0-39): Unclear or low budget (under $10k), timeframe 6+ months, no decision maker, vague needs`;
}
