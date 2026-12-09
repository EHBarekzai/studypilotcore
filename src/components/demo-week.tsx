import { CalendarDays, Clock, GraduationCap } from "lucide-react";

type Session = { subject: string; topic: string; minutes: number; priority: "High" | "Medium" | "Low" };

const SUBJECT_TONE: Record<string, string> = {
  Biology: "border-l-primary",
  Maths: "border-l-warning",
  History: "border-l-muted-foreground",
};

const WEEK: { day: string; sessions: Session[]; exam?: string; due?: string }[] = [
  { day: "Mon", sessions: [{ subject: "Biology", topic: "Cell structure review", minutes: 45, priority: "High" }, { subject: "Maths", topic: "Quadratics practice set", minutes: 30, priority: "Medium" }] },
  { day: "Tue", sessions: [{ subject: "Biology", topic: "Photosynthesis flashcards", minutes: 40, priority: "High" }, { subject: "History", topic: "Essay outline", minutes: 30, priority: "Medium" }], due: "History essay outline" },
  { day: "Wed", sessions: [{ subject: "Biology", topic: "Past paper, section A", minutes: 60, priority: "High" }] },
  { day: "Thu", sessions: [{ subject: "Biology", topic: "Weak topics quiz", minutes: 45, priority: "High" }, { subject: "Maths", topic: "Homework sheet 4", minutes: 25, priority: "Low" }], due: "Maths sheet 4" },
  { day: "Fri", sessions: [{ subject: "Biology", topic: "Light recap before exam", minutes: 20, priority: "Medium" }], exam: "Biology exam, 9:00" },
  { day: "Sat", sessions: [{ subject: "Maths", topic: "Chapter 6 reading", minutes: 40, priority: "Medium" }] },
  { day: "Sun", sessions: [] },
];

export function DemoWeek() {
  return (
    <section className="border-t bg-muted/30">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-10 sm:py-14">
        <div className="mb-8 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div>
            <p className="mb-3 text-xs font-medium uppercase tracking-widest text-muted-foreground">Example week · demo data</p>
            <h2 className="font-editorial text-3xl">A week planned around Friday's exam.</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              This is the kind of plan StudyPilot builds from your subjects, deadlines and exam dates: more Biology as the exam gets closer, a light recap on the day, and homework fitted around it.
            </p>
          </div>
          <ul className="flex flex-wrap gap-4 text-xs text-muted-foreground">
            <li className="flex items-center gap-1.5"><GraduationCap className="size-4 text-destructive" />Exam</li>
            <li className="flex items-center gap-1.5"><CalendarDays className="size-4 text-warning" />Deadline</li>
            <li className="flex items-center gap-1.5"><Clock className="size-4" />Study time</li>
          </ul>
        </div>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
          {WEEK.map(({ day, sessions, exam, due }) => {
            const total = sessions.reduce((n, s) => n + s.minutes, 0);
            return (
              <li key={day} className="flex flex-col rounded-lg border bg-card p-3">
                <div className="mb-3 flex items-baseline justify-between border-b pb-2">
                  <span className="text-sm font-medium">{day}</span>
                  <span className="text-xs tabular-nums text-muted-foreground">{total ? `${total} min` : "Rest"}</span>
                </div>
                {exam && <p className="mb-2 flex items-center gap-1.5 rounded-md bg-destructive/10 px-2 py-1 text-xs font-medium text-destructive"><GraduationCap className="size-3.5 shrink-0" />{exam}</p>}
                {due && <p className="mb-2 flex items-center gap-1.5 rounded-md bg-warning/15 px-2 py-1 text-xs text-warning"><CalendarDays className="size-3.5 shrink-0" />Due: {due}</p>}
                <ul className="space-y-2">
                  {sessions.map((s) => (
                    <li key={s.topic} className={`rounded-md border border-l-2 ${SUBJECT_TONE[s.subject] ?? ""} bg-background px-2 py-1.5`}>
                      <p className="text-xs font-medium">{s.subject}</p>
                      <p className="text-xs leading-snug text-muted-foreground">{s.topic}</p>
                      <p className="mt-1 flex items-center justify-between text-[11px] text-muted-foreground"><span className="flex items-center gap-1"><Clock className="size-3" />{s.minutes} min</span><span>{s.priority}</span></p>
                    </li>
                  ))}
                  {!sessions.length && <li className="text-xs text-muted-foreground">No sessions — a day off.</li>}
                </ul>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
