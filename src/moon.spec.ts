import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";

const moons = {
  2027: [
    ["Wolf", "2027-01-22T12:18:00Z"],
    ["Snow", "2027-02-20T23:24:00Z"],
    ["Worm", "2027-03-22T10:44:00Z"],
    ["Pink", "2027-04-20T22:28:00Z"],
    ["Flower", "2027-05-20T11:00:00Z"],
    ["Strawberry", "2027-06-19T00:45:00Z"],
    ["Buck", "2027-07-18T15:46:00Z"],
    ["Sturgeon", "2027-08-17T07:29:00Z"],
    ["Corn", "2027-09-15T23:04:00Z"],
    ["Hunter's", "2027-10-15T13:48:00Z"],
    ["Beaver", "2027-11-14T03:26:00Z"],
    ["Cold", "2027-12-13T16:09:00Z"],
  ],
  2028: [
    ["Wolf", "2028-01-12T04:04:00Z"],
    ["Snow", "2028-02-10T15:04:00Z"],
    ["Worm", "2028-03-11T01:07:00Z"],
    ["Pink", "2028-04-09T10:27:00Z"],
    ["Flower", "2028-05-08T19:49:00Z"],
    ["Strawberry", "2028-06-07T06:09:00Z"],
    ["Buck", "2028-07-06T18:11:00Z"],
    ["Sturgeon", "2028-08-05T08:10:00Z"],
    ["Corn", "2028-09-03T23:48:00Z"],
    ["Hunter's", "2028-10-03T16:26:00Z"],
    ["Beaver", "2028-11-02T09:18:00Z"],
    ["Cold", "2028-12-02T01:41:00Z"],
    ["Blue", "2028-12-31T16:49:00Z"],
  ],
};

function calendarDate(timestamp: number) {
  return new Date(timestamp)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(".000", "");
}

describe("full moon calendars", () => {
  for (const [year, expected] of Object.entries(moons)) {
    test(`${year} contains the full moons in UTC`, () => {
      const calendar = readFileSync(`static/moon/${year}/moons.ics`, "utf8");
      const events = [
        ...calendar.matchAll(/BEGIN:VEVENT\n([\s\S]*?)\nEND:VEVENT/g),
      ];

      expect(calendar).toContain(
        `X-WR-CALNAME:Full Moons ${year}\nX-WR-TIMEZONE:UTC`,
      );
      expect(events).toHaveLength(expected.length);
      for (const [index, [name, peak]] of expected.entries()) {
        const event = events[index][1];
        const time = Date.parse(peak);
        const uid = `${year}_${name.replace("'", "_").toUpperCase()}_MOON@bortosky.com`;
        expect(event).toContain(`UID:${uid}\n`);
        expect(event).toMatch(/DTSTAMP:\d{8}T\d{6}Z\n/);
        expect(event).toContain(
          `DTSTART:${calendarDate(time - 10 * 60_000)}\n`,
        );
        expect(event).toContain(`DTEND:${calendarDate(time + 10 * 60_000)}\n`);
        expect(event).toContain(`SUMMARY:Full ${name} Moon`);
      }
    });
  }
});
