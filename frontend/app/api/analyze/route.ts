import { NextRequest, NextResponse } from "next/server";
import { tasks, runs } from "@trigger.dev/sdk/v3";
import type { LeadInput, QualificationResult } from "@/lib/types";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const payload: LeadInput = await req.json();

    const handle = await tasks.trigger("lead-qualifier", payload);
    const run = await runs.poll(handle.id, { pollIntervalMs: 2000 });

    if (run.status !== "COMPLETED") {
      return NextResponse.json({ error: "Qualification workflow failed" }, { status: 500 });
    }

    return NextResponse.json(run.output as QualificationResult);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("Analyze error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
