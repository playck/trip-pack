// OpenWeatherMap 5일 예보. 무료 플랜: 1000 calls/day, 60 calls/minute

export interface DailyForecast {
  /** 여행지 현지 날짜 (YYYY-MM-DD) */
  date: string;
  avgTemp: number;
  /** OpenWeatherMap 날씨 코드 앞 두 자리 (예: "01" 맑음, "10" 비) */
  code: string;
}

interface OpenWeatherForecastResponse {
  city: { timezone: number }; // UTC 대비 초
  list: Array<{
    dt: number;
    main: { temp: number };
    weather: Array<{ icon: string }>;
  }>;
}

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY || "";
const BASE_URL = "https://api.openweathermap.org/data/2.5";

/** 클수록 챙길 것이 많은 날씨. 안개("50")는 흐림 다음으로 본다 */
const severity = (code: string) => (code === "50" ? 5 : Number(code));

/** 좌표로 오늘부터 5일 뒤까지의 일별 예보를 조회한다. */
export const getForecastByCoords = async (
  lat: number,
  lon: number,
): Promise<DailyForecast[]> => {
  const res = await fetch(
    `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`,
  );
  if (!res.ok) {
    throw new Error(`날씨 예보를 불러올 수 없습니다: ${res.status}`);
  }
  const data: OpenWeatherForecastResponse = await res.json();

  const days = new Map<string, { temps: number[]; codes: string[] }>();
  data.list.forEach((item) => {
    // 여행지 현지 날짜로 묶는다(UTC로 묶으면 시차만큼 전날·다음날 예보가 섞인다)
    const date = new Date((item.dt + data.city.timezone) * 1000)
      .toISOString()
      .split("T")[0];
    const day = days.get(date) ?? { temps: [], codes: [] };
    day.temps.push(item.main.temp);
    day.codes.push(item.weather[0].icon.slice(0, 2));
    days.set(date, day);
  });

  return Array.from(days, ([date, { temps, codes }]) => ({
    date,
    avgTemp: Math.round(temps.reduce((a, b) => a + b, 0) / temps.length),
    // 하루 중 한 번이라도 비나 눈이 오면 그 날씨로 보여 우산을 챙기게 한다
    code: codes.reduce((a, b) => (severity(b) > severity(a) ? b : a)),
  }));
};
