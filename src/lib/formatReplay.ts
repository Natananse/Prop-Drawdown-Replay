const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const date = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

const clockOptions: Intl.DateTimeFormatOptions = {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "UTC",
};
const clock = new Intl.DateTimeFormat("en-GB", clockOptions);
const secondClock = new Intl.DateTimeFormat("en-GB", {
  ...clockOptions,
  second: "2-digit",
});
const millisecondClock = new Intl.DateTimeFormat("en-GB", {
  ...clockOptions,
  second: "2-digit",
  fractionalSecondDigits: 3,
});

export const formatMoney = (cents: number): string => money.format(cents / 100);
export const formatDate = (time: number): string => date.format(time);
export function formatTime(time: number): string {
  if (time % 1000) return millisecondClock.format(time);
  if (time % 60000) return secondClock.format(time);
  return clock.format(time);
}
export const formatDateTime = (time: number): string =>
  `${formatDate(time)} at ${formatTime(time)}`;
