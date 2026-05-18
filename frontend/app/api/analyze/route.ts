import { NextRequest, NextResponse } from "next/server";
import { tasks } from "@trigger.dev/sdk/v3";
import type { LeadInput, QualificationResult } from "@/lib/types";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const payload: LeadInput = await req.json();

    const result = await tasks.triggerAndWait("lead-qualifier", payload);

    if (!result.ok) {
      return NextResponse.json({ error: "Qualification workflow failed" }, { status: 500 });
    }

    return NextResponse.json(result.output as QualificationResult);
  } catch (err) {
    console.error("Analyze error:", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
