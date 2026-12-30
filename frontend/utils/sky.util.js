// Which sky to paint: the phone's clock for the time of day, live weather for cloud and night.
export function getSky(now, hour) {
  if (now?.day === false || hour < 6 || hour >= 19) return 'night';
  if ((now?.cloud ?? 0) >= 65) return 'cloudy';
  return hour < 8 || hour >= 17 ? 'golden' : 'clear';
}
