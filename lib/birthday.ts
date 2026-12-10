export const birthdayMonths = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const daysByMonth = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function getMaximumBirthdayDay(month: number | null): number {
  if (month === null || !Number.isInteger(month) || month < 1 || month > daysByMonth.length) return 31;
  return daysByMonth[month - 1];
}

export function isValidBirthday(day: number | null, month: number | null): boolean {
  if (day === null && month === null) return true;
  if (day === null || month === null || !Number.isInteger(day) || !Number.isInteger(month)) return false;
  if (month < 1 || month > birthdayMonths.length) return false;
  return day >= 1 && day <= getMaximumBirthdayDay(month);
}

export function formatBirthdayBadge(day: number | null, month: number | null): string | null {
  if (!isValidBirthday(day, month) || day === null || month === null) return null;

  const lastTwoDigits = day % 100;
  const suffix = lastTwoDigits >= 11 && lastTwoDigits <= 13
    ? "TH"
    : day % 10 === 1
      ? "ST"
      : day % 10 === 2
        ? "ND"
        : day % 10 === 3
          ? "RD"
          : "TH";
  const monthAbbreviation = birthdayMonths[month - 1].slice(0, 3).toUpperCase();

  return `${String(day).padStart(2, "0")}${suffix} ${monthAbbreviation}`;
}

