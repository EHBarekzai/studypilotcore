/** Turns a plan's `limits` JSON (from the plans table) into readable feature lines. */
export function planFeatureLines(limits: unknown): string[] {
  const l = (limits ?? {}) as Record<string, number | string | boolean | null>;
  const fmt = (v: unknown) => (v === null || v === undefined ? "Unlimited" : String(v));
  return [
    `${fmt(l["homework"])} AI homework requests`,
    `${fmt(l["image_questions"])} image questions`,
    `${fmt(l["pdfs"])} PDFs · ${fmt(l["file_mb"])}MB/file`,
    l["pdf_summarizer"] ? `${fmt(l["pdf_summaries"])} PDF summaries · ${fmt(l["summary_file_mb"])}MB/PDF` : "No PDF Summarizer",
    `${fmt(l["flashcards"])} flashcards`,
    `${fmt(l["quizzes"])} quizzes · ${fmt(l["quiz_questions"])} questions each`,
    `${fmt(l["ai_plans"])} AI plans · ${fmt(l["reschedules"])} reschedules`,
    `${fmt(l["tasks"])} tasks · ${fmt(l["subjects"])} subjects · ${fmt(l["exams"])} exams`,
    `${fmt(l["pdf_exports"])} PDF exports · ${fmt(l["ai_insights"])} AI insights`,
    `${l["history_days"] ? `${l["history_days"]}-day` : "Unlimited"} history · ${l["analytics"]} analytics`,
  ];
}
