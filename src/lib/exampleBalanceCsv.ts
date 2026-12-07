import type { parseRuleInputs } from "./parseRuleInputs";

export const exampleRuleInputs: Parameters<typeof parseRuleInputs>[0] = {
  mode: "end-of-day",
  startingBalance: "10,000",
  allowedLoss: "1,000",
  dayEnd: "00:00",
};

export const exampleBalanceCsv = `Date and time,Balance
2026-03-12 09:30,10000
2026-03-12 10:45,10110
2026-03-12 12:15,10045
2026-03-12 14:10,10225
2026-03-12 16:00,10260
2026-03-13 09:30,10230
2026-03-13 11:10,10470
2026-03-13 12:30,10385
2026-03-13 14:45,10550
2026-03-13 16:00,10420
2026-03-14 09:30,10350
2026-03-14 10:50,10080
2026-03-14 12:25,10170
2026-03-14 13:40,9780
2026-03-14 14:55,9520
2026-03-14 15:42,9400`;
