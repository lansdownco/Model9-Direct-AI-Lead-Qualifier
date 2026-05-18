"use client";

import { useState, useEffect } from "react";
import type { LeadInput, CompanySize, AnnualBudget, PurchaseTimeframe, QualificationResult } from "@/lib/types";

const COMPANY_SIZES: CompanySize[] = ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"];
const ANNUAL_BUDGETS: AnnualBudget[] = ["Under $10k", "$10k-$50k", "$50k-$100k", "$100k-$500k", "$500k-$1M", "Over $1M"];
const PURCHASE_TIMEFRAMES: PurchaseTimeframe[] = ["0-3 months", "3-6 months", "6-12 months", "12+ months"];

const TIER = {
  Hot:  { color: "#12C5BE", bg: "rgba(18,197,190,0.12)",  border: "rgba(18,197,190,0.25)",  label: "Hot Lead"  },
  Warm: { color: "#4AB8EE", bg: "rgba(74,184,238,0.12)",  border: "rgba(74,184,238,0.25)",  label: "Warm Lead" },
  Cold: { color: "#8A9BB0", bg: "rgba(138,155,176,0.12)", border: "rgba(138,155,176,0.25)", label: "Cold Lead" },
};

const DEFAULT: LeadInput = {
  companyName: "", industry: "", companySize: "1-10", annualBudget: "Under $10k",
  painPoints: "", currentSolutions: "", purchaseTimeframe: "0-3 months",
  decisionMakerInfo: "", contactType: "email", contactValue: "",
};

function ScoreGauge({ score, tier }: { score: number; tier: "Hot" | "Warm" | "Cold" }) {
  const [count, setCount] = useState(0);
  const r = 54;
  const circ = 2 * Math.PI * r;

  useEffect(() => {
    let n = 0;
    const step = score / 50;
    const id = setInterval(() => {
      n = Math.min(n + step, score);
      setCount(Math.round(n));
      if (n >= score) clearInterval(id);
    }, 20);
    return () => clearInterval(id);
  }, [score]);

  const offset = circ - (count / 100) * circ;
  const c = TIER[tier].color;

  return (
    <svg width="148" height="148" viewBox="0 0 148 148">
      <circle cx="74" cy="74" r={r} fill="none" stroke="#1E3050" strokeWidth="8" />
      <circle cx="74" cy="74" r={r} fill="none" stroke={c} strokeWidth="8"
        strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
        transform="rotate(-90 74 74)"
        style={{ transition: "stroke-dashoffset 0.02s linear", filter: `drop-shadow(0 0 10px ${c}70)` }}
      />
      <text x="74" y="68" textAnchor="middle" dominantBaseline="middle"
        fill="#EEF2F8" fontSize="36" fontWeight="800" fontFamily="Bricolage Grotesque, sans-serif">
        {count}
      </text>
      <text x="74" y="92" textAnchor="middle"
        fill="#4A6A8A" fontSize="12" fontFamily="Plus Jakarta Sans, sans-serif">
        out of 100
      </text>
    </svg>
  );
}

const inp = "w-full bg-[#0A1A2E] border border-[#1E3050] text-[#EEF2F8] rounded-xl px-4 py-3 text-[15px] transition-all duration-200 focus:outline-none focus:border-[#12C5BE] focus:shadow-[0_0_0_3px_rgba(18,197,190,0.1)] placeholder-[#2A4060] font-ui appearance-none";
const lbl = "block text-[12px] font-semibold tracking-[0.08em] uppercase text-[#12C5BE] mb-2";

export default function LeadQualifier() {
  const [form, setForm] = useState<LeadInput>(DEFAULT);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<QualificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const analyze = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setLoading(true); setResult(null); setError(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      res.ok ? setResult(data) : setError(data.error ?? "An error occurred.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#071225] flex flex-col">

      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 border-b border-[#1E3050]/60 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#12C5BE]/15 border border-[#12C5BE]/35 flex items-center justify-center">
            <span className="w-3 h-3 rounded-full bg-[#12C5BE] shadow-[0_0_8px_rgba(18,197,190,0.8)]" />
          </div>
          <span className="font-display text-[18px] font-bold text-[#EEF2F8]">Lead Intelligence</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-[14px] font-bold text-[#4AB8EE] font-ui">
          <span className="hover:text-[#EEF2F8] cursor-pointer transition-colors">How it Works</span>
          <span className="hover:text-[#EEF2F8] cursor-pointer transition-colors">Features</span>
          <span className="hover:text-[#EEF2F8] cursor-pointer transition-colors">About</span>
        </div>
        <button className="px-5 py-2 rounded-full text-[14px] font-semibold border border-[#EEF2F8]/20 text-[#EEF2F8] hover:bg-[#EEF2F8]/5 transition-colors font-ui">
          Contact us
        </button>
      </nav>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">

        {/* Left panel */}
        <div className="hidden lg:flex w-[42%] flex-col justify-center px-12 py-10 border-r border-[#1E3050]/60 overflow-y-auto">

          {/* Hero state */}
          {!result && !loading && (
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#12C5BE]/10 border border-[#12C5BE]/25 mb-7">
                <span className="w-1.5 h-1.5 rounded-full bg-[#12C5BE]" />
                <span className="text-[12px] font-semibold text-[#12C5BE] tracking-wide font-ui">AI-Powered Qualification</span>
              </div>

              <h1 className="font-display text-[48px] font-extrabold text-[#EEF2F8] leading-[1.08] mb-5">
                Qualify every<br />
                <em className="text-[#12C5BE] not-italic">lead</em> with<br />
                precision AI
              </h1>

              <p className="text-[#7A93B8] text-[15px] leading-relaxed mb-10 font-ui">
                Fill in the lead details and let our AI analyze budget signals, buying intent, and decision-maker authority to give you an instant score.
              </p>

              {/* Stat cards */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Budget Signal",      value: "6 Ranges"  },
                  { label: "Timeframe Stages",   value: "4 Stages"  },
                  { label: "Decision Authority", value: "Analyzed"  },
                  { label: "Pain Point Match",   value: "AI Scored" },
                ].map(c => (
                  <div key={c.label} className="bg-[#0D1B32] border border-[#1E3050] rounded-2xl p-4">
                    <p className="text-[11px] uppercase tracking-widest text-[#4A6A8A] font-semibold mb-1 font-ui">{c.label}</p>
                    <p className="font-display text-[20px] font-bold text-[#EEF2F8]">{c.value}</p>
                  </div>
                ))}
              </div>

              {/* Bottom badges */}
              <div className="flex items-center gap-4 mt-8">
                {["Instant Results", "DeepSeek AI", "BANT Framework"].map(b => (
                  <span key={b} className="flex items-center gap-1.5 text-[12px] text-[#5A7595] font-ui">
                    <svg className="w-3.5 h-3.5 text-[#12C5BE]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    {b}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className="flex flex-col items-center justify-center gap-7">
              <div className="relative w-28 h-28">
                <div className="absolute inset-0 rounded-full border-2 border-[#1E3050]" />
                <div className="absolute inset-0 rounded-full border-2 border-[#12C5BE] border-t-transparent animate-spin" />
                <div className="absolute inset-[8px] rounded-full border border-[#1E3050]" />
                <div className="absolute inset-[8px] rounded-full border border-[#12C5BE]/30 border-b-transparent animate-spin"
                  style={{ animationDuration: "2s", animationDirection: "reverse" }} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="w-3 h-3 rounded-full bg-[#12C5BE] shadow-[0_0_16px_rgba(18,197,190,0.9)]" />
                </div>
              </div>
              <div className="text-center">
                <p className="font-display text-[20px] font-bold text-[#EEF2F8] mb-1.5">Analyzing lead…</p>
                <p className="text-[14px] text-[#5A7595] font-ui">DeepSeek AI is processing the data</p>
              </div>
            </div>
          )}

          {/* Result state */}
          {result && (
            <div className="animate-slideInRight">
              <p className="font-display text-[22px] font-bold text-[#EEF2F8] mb-6">Qualification Result</p>

              {/* Score + tier */}
              <div className="flex items-center gap-6 mb-7">
                <ScoreGauge score={result.score} tier={result.tier} />
                <div>
                  <div className="px-5 py-2 rounded-full text-[13px] font-bold tracking-[0.08em] uppercase font-ui mb-3 inline-block"
                    style={{ color: TIER[result.tier].color, background: TIER[result.tier].bg, border: `1px solid ${TIER[result.tier].border}` }}>
                    {TIER[result.tier].label}
                  </div>
                  <p className="text-[13px] text-[#5A7595] font-ui leading-relaxed">
                    Based on budget, intent,<br />timeframe &amp; authority
                  </p>
                </div>
              </div>

              {/* Analysis sections */}
              <div className="space-y-3 mb-4">
                {([
                  { label: "Assessment Overview",  text: result.overview },
                  { label: "Strengths",             text: result.strengths },
                  { label: "Concerns",              text: result.concerns },
                  { label: "Recommended Actions",   text: result.recommendedActions },
                ] as const).map(s => (
                  <div key={s.label} className="bg-[#0D1B32] border border-[#1E3050] rounded-2xl p-5">
                    <p className="font-display text-[22px] font-bold text-[#EEF2F8] mb-3">{s.label}</p>
                    <ul className="space-y-2">
                      {s.text.map((pt, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-[14px] text-[#A8BCCF] font-ui leading-relaxed">
                          <span className="mt-[8px] w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: TIER[result.tier].color }} />
                          {pt}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <button onClick={() => { setResult(null); setForm(DEFAULT); }}
                className="w-full py-2.5 rounded-xl text-[12px] font-semibold tracking-[0.1em] uppercase font-ui border border-[#1E3050] text-[#5A7595] hover:border-[#12C5BE]/40 hover:text-[#12C5BE] transition-colors">
                Analyze Another Lead
              </button>
            </div>
          )}
        </div>

        {/* Right panel — Form */}
        <div className="w-full lg:w-[58%] overflow-y-auto px-8 lg:px-14 py-10">
          <form onSubmit={analyze} className="max-w-lg space-y-9">

            {/* Company */}
            <section>
              <h2 className="font-display text-[22px] font-bold text-[#EEF2F8] mb-5">Company</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={lbl}>Name</label>
                    <input name="companyName" value={form.companyName} onChange={set} required className={inp} placeholder="Acme Corp" />
                  </div>
                  <div>
                    <label className={lbl}>Industry</label>
                    <input name="industry" value={form.industry} onChange={set} required className={inp} placeholder="SaaS, Finance…" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={lbl}>Company Size</label>
                    <select name="companySize" value={form.companySize} onChange={set} className={inp}>
                      {COMPANY_SIZES.map(s => <option key={s} value={s}>{s} employees</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={lbl}>Annual Budget</label>
                    <select name="annualBudget" value={form.annualBudget} onChange={set} className={inp}>
                      {ANNUAL_BUDGETS.map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            </section>

            {/* Qualification */}
            <section>
              <h2 className="font-display text-[22px] font-bold text-[#EEF2F8] mb-5">Qualification</h2>
              <div className="space-y-4">
                <div>
                  <label className={lbl}>Primary Pain Points</label>
                  <textarea name="painPoints" value={form.painPoints} onChange={set} required rows={3}
                    className={`${inp} resize-none`} placeholder="What problems are they trying to solve?" />
                </div>
                <div>
                  <label className={lbl}>Current Solutions</label>
                  <input name="currentSolutions" value={form.currentSolutions} onChange={set} required className={inp} placeholder="Tools or processes they use today" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={lbl}>Purchase Timeframe</label>
                    <select name="purchaseTimeframe" value={form.purchaseTimeframe} onChange={set} className={inp}>
                      {PURCHASE_TIMEFRAMES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={lbl}>Decision Maker</label>
                    <input name="decisionMakerInfo" value={form.decisionMakerInfo} onChange={set} required className={inp} placeholder="Name, title, authority" />
                  </div>
                </div>
              </div>
            </section>

            {/* Contact */}
            <section>
              <h2 className="font-display text-[22px] font-bold text-[#EEF2F8] mb-5">Contact</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={lbl}>Contact Type</label>
                  <select name="contactType" value={form.contactType} onChange={set} className={inp}>
                    <option value="email">Email</option>
                    <option value="phone">Phone</option>
                  </select>
                </div>
                <div>
                  <label className={lbl}>{form.contactType === "email" ? "Email Address" : "Phone Number"}</label>
                  <input
                    type={form.contactType === "email" ? "email" : "tel"}
                    name="contactValue" value={form.contactValue} onChange={set} required className={inp}
                    placeholder={form.contactType === "email" ? "name@company.com" : "+1 555 000 0000"}
                  />
                </div>
              </div>
            </section>

            {/* Submit */}
            <div className="pt-1">
              <button type="submit" disabled={loading}
                className="w-full py-4 rounded-full font-display text-[16px] font-bold tracking-wide transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: loading ? "#1E3050" : "linear-gradient(135deg, #12C5BE 0%, #0AADA7 100%)", color: loading ? "#5A7595" : "#071225" }}>
                {loading
                  ? <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="32" strokeDashoffset="8" />
                      </svg>
                      Analyzing…
                    </span>
                  : "Analyze Lead →"}
              </button>
              {error && (
                <div className="mt-3 border border-red-900/50 bg-red-950/20 text-red-400 px-4 py-3 rounded-xl text-[14px] font-ui">
                  {error}
                </div>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Mobile result */}
      {result && (
        <div className="lg:hidden border-t border-[#1E3050] p-8">
          <div className="flex flex-col items-center mb-6">
            <ScoreGauge score={result.score} tier={result.tier} />
            <div className="mt-4 px-6 py-2 rounded-full text-[13px] font-bold tracking-[0.08em] uppercase font-ui"
              style={{ color: TIER[result.tier].color, background: TIER[result.tier].bg, border: `1px solid ${TIER[result.tier].border}` }}>
              {TIER[result.tier].label}
            </div>
          </div>
          <div className="space-y-3">
            {([
              { label: "Assessment Overview",  text: result.overview },
              { label: "Strengths",             text: result.strengths },
              { label: "Concerns",              text: result.concerns },
              { label: "Recommended Actions",   text: result.recommendedActions },
            ] as const).map(s => (
              <div key={s.label} className="bg-[#0D1B32] border border-[#1E3050] rounded-2xl p-5">
                <p className="text-[11px] uppercase tracking-widest text-[#4A6A8A] font-semibold mb-2 font-ui">{s.label}</p>
                <ul className="space-y-2">
                  {s.text.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-[14px] text-[#A8BCCF] font-ui leading-relaxed">
                      <span className="mt-[8px] w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: TIER[result.tier].color }} />
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
