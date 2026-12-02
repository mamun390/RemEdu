export type ExamPhase = "UPCOMING" | "LIVE" | "ENDED_PRACTICE" | "PRACTICE_ONLY";

export interface ExamScheduleInput {
  live_start_at: string | null;
  live_end_at: string | null;
}

export function getExamPhase(exam: ExamScheduleInput, now = new Date()): ExamPhase {
  if (!exam.live_start_at || !exam.live_end_at) {
    return "PRACTICE_ONLY";
  }
  const start = new Date(exam.live_start_at).getTime();
  const end = new Date(exam.live_end_at).getTime();
  const current = now.getTime();

  if (current < start) return "UPCOMING";
  if (current >= start && current <= end) return "LIVE";
  return "ENDED_PRACTICE";
}

export function canViewSolutions(
  exam: {
    result_policy: string;
    result_release_at: string | null;
    live_end_at: string | null;
  },
  now = new Date()
): boolean {
  if (exam.result_policy === "IMMEDIATE_ON_SUBMIT") return true;
  if (exam.result_policy === "CUSTOM_TIME" && exam.result_release_at) {
    return now.getTime() >= new Date(exam.result_release_at).getTime();
  }
  if (exam.result_policy === "IMMEDIATE_AFTER_END" && exam.live_end_at) {
    return now.getTime() >= new Date(exam.live_end_at).getTime();
  }
  return true;
}

export function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function formatBengaliNumber(value: number | string): string {
  const map: Record<string, string> = {
    "0": "০",
    "1": "১",
    "2": "২",
    "3": "৩",
    "4": "৪",
    "5": "৫",
    "6": "৬",
    "7": "৭",
    "8": "৮",
    "9": "৯",
  };
  return String(value).replace(/[0-9]/g, (d) => map[d] ?? d);
}
