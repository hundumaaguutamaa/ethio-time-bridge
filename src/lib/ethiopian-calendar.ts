/**
 * Ethiopian Calendar Logic
 * Based on the Ethiopic Era (Amete Mihret)
 * 
 * Conversion Rules:
 * - 13 months
 * - 12 months = 30 days
 * - 13th month (Pagume) = 5 days (6 in leap years)
 * - New Year (Meskerem 1) = Sept 11 (or Sept 12 in leap years)
 */

export const ETHIOPIAN_MONTHS = [
  "Meskerem", "Tikimt", "Hidar", "Tahsas", "Tir", "Yakatit", 
  "Magabit", "Miyazya", "Ginbot", "Sene", "Hamle", "Nehasse", "Pagume"
];

/**
 * Converts Gregorian to Ethiopian Date
 */
export function gregorianToEthiopian(year: number, month: number, day: number) {
  const jdn = gregorianToJDN(year, month, day);
  return jdnToEthiopian(jdn);
}

/**
 * Accurate conversion using Julian Day Number
 */
function gregorianToJDN(year: number, month: number, day: number) {
  let a = Math.floor((14 - month) / 12);
  let y = year + 4800 - a;
  let m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

function jdnToEthiopian(jdn: number) {
  const ERA = 1723856; // JD for 1/1/1 Ethiopian
  const n = jdn - ERA;
  
  const year = Math.floor((4 * n + 3) / 1461) + 1;
  const r = n - Math.floor(1461 * (year - 1) / 4);
  const month = Math.floor(r / 30) + 1;
  const day = (r % 30) + 1;
  
  const weekDayIdx = (jdn + 1) % 7;
  const weekDays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  
  return {
    year,
    month: month > 13 ? 13 : month,
    day: month > 13 ? (r - 360) + 1 : day,
    dayOfWeek: weekDays[weekDayIdx]
  };
}

/**
 * Converts Ethiopian to Gregorian Date
 */
export function ethiopianToGregorian(year: number, month: number, day: number) {
  const ERA = 1723856;
  const n = Math.floor(1461 * (year - 1) / 4) + (month - 1) * 30 + day - 1;
  const jdn = n + ERA;
  return jdnToGregorian(jdn);
}

function jdnToGregorian(jdn: number) {
  let f = jdn + 1401 + Math.floor((Math.floor((4 * jdn + 274277) / 146097) * 3) / 4) - 38;
  let e = 4 * f + 3;
  let g = Math.floor((e % 1461) / 4);
  let h = 5 * g + 2;
  let day = Math.floor((h % 153) / 5) + 1;
  let month = (Math.floor(h / 153) + 2) % 12 + 1;
  let year = Math.floor(e / 1461) - 4716 + Math.floor((14 - month) / 12);
  
  return new Date(year, month - 1, day);
}

/**
 * Ethiopian Time Logic
 * 0:00 (Midnight) GC = 6:00 (Night) EC
 * 6:00 (Dawn) GC = 12:00 (Morning) EC (Day start)
 * 12:00 (Noon) GC = 6:00 (Day) EC
 * 18:00 (Dusk) GC = 12:00 (Evening) EC
 */
export function getEthiopianTime(date: Date) {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  
  // Ethiopian hour = (Gregorian hour - 6 + 24) % 24
  let ethHour = (hours - 6 + 24) % 24;
  
  // Convert 24h to 12h format
  const displayHour = ethHour % 12 === 0 ? 12 : ethHour % 12;
  const isDay = ethHour < 12; // 0-11 is Day (6 AM to 6 PM GC), 12-23 is Night (6 PM to 6 AM GC)
  
  const period = isDay ? "Morning/Day (ቀን)" : "Evening/Night (ማታ)";
  const formatted = `${displayHour.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  
  return {
    hour: ethHour,
    displayHour,
    minutes,
    seconds,
    period,
    isDay,
    formatted
  };
}

export function getCurrentEthiopianDate(date: Date) {
  const jdn = gregorianToJDN(date.getFullYear(), date.getMonth() + 1, date.getDate());
  return jdnToEthiopian(jdn);
}