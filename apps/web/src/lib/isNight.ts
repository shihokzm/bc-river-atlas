/**
 * True from sunset to sunrise at the rivers on the map. It uses the height of
 * the sun, so it needs no time zone and follows the seasons.
 *
 * The formula is the U.S. Naval Observatory's approximate solar position.
 *
 * app/layout.tsx copies this function into the page as text. It must not use
 * anything from outside its own body.
 */
export function isNight(time: number): boolean {
  const latitude = 49.1;
  const longitude = -123.7;
  // The sun has set when its upper edge is at the horizon.
  const horizon = -0.833;

  const rad = Math.PI / 180;
  // Days since 1 January 2000, 12:00 UTC.
  const days = (time - 946728000000) / 86400000;
  const anomaly = (357.529 + 0.98560028 * days) * rad;
  const ecliptic =
    (280.459 +
      0.98564736 * days +
      1.915 * Math.sin(anomaly) +
      0.02 * Math.sin(2 * anomaly)) *
    rad;
  const tilt = 23.439 * rad;
  const ascension = Math.atan2(
    Math.cos(tilt) * Math.sin(ecliptic),
    Math.cos(ecliptic),
  );
  const declination = Math.asin(Math.sin(tilt) * Math.sin(ecliptic));
  const siderealHours = 18.697374558 + 24.06570982441908 * days;
  const hourAngle = (siderealHours * 15 + longitude) * rad - ascension;
  const height = Math.asin(
    Math.sin(latitude * rad) * Math.sin(declination) +
      Math.cos(latitude * rad) * Math.cos(declination) * Math.cos(hourAngle),
  );
  return height < horizon * rad;
}
