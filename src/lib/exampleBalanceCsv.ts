import type { parseRuleInputs } from "./parseRuleInputs";

export const exampleRuleInputs: Parameters<typeof parseRuleInputs>[0] = {
  mode: "end-of-day",
  startingBalance: "10,000",
  allowedLoss: "1,000",
  dayEnd: "00:00",
};

export const exampleBalanceCsv = `Date and time,Balance
2026-03-12 09:30,10000
2026-03-12 12:20,10110
2026-03-12 15:15,9905
2026-03-12 18:10,10045
2026-03-12 22:30,10260
2026-03-13 03:30,10050
2026-03-13 07:10,10370
2026-03-13 10:30,10225
2026-03-13 14:45,10550
2026-03-13 20:00,10420
2026-03-14 00:30,10150
2026-03-14 03:50,10280
2026-03-14 07:25,9940
2026-03-14 10:40,10030
2026-03-14 14:55,9520
2026-03-14 15:42,9400`;
