import { describe, expect, it } from "vitest";
import { domesticMapLinks, googleMapsUrl } from "./mapLinks";

const place = {
  place_name: "이치란 라멘, 도톤보리점",
  place_id: "ChIJ123",
  place_address: "일본 오사카",
  latitude: 34.6687,
  longitude: 135.5013,
};
const encodedName = encodeURIComponent(place.place_name);

describe("googleMapsUrl", () => {
  it("장소 ID로 길찾기를 연다", () => {
    expect(googleMapsUrl(place)).toBe(
      `https://www.google.com/maps/dir/?api=1&destination=${encodedName}&destination_place_id=ChIJ123`,
    );
  });
});

describe("domesticMapLinks", () => {
  it("네이버는 좌표 길찾기, 카카오는 이름의 쉼표를 구분자와 겹치지 않게 뺀다", () => {
    const links = domesticMapLinks(place);
    expect(links.google).toBe(googleMapsUrl(place));
    expect(links.naver).toBe(
      `nmap://route/public?dlat=34.6687&dlng=135.5013&dname=${encodedName}&appname=io.trippack.app`,
    );
    expect(links.kakao).toBe(
      `https://map.kakao.com/link/to/${encodeURIComponent("이치란 라멘 도톤보리점")},34.6687,135.5013`,
    );
  });

  it("출발 장소가 있으면 그 구간의 길찾기를 연다", () => {
    const from = {
      ...place,
      place_name: "숙소",
      place_id: "ChIJ000",
      latitude: 34.7,
      longitude: 135.4,
    };
    const name = encodeURIComponent("숙소");
    const links = domesticMapLinks(place, from);
    expect(links.google).toContain(
      `&origin=${name}&origin_place_id=ChIJ000&destination=${encodedName}`,
    );
    expect(links.naver).toContain(
      `public?slat=34.7&slng=135.4&sname=${name}&dlat=34.6687`,
    );
    expect(links.kakao).toContain(`/link/from/${name},34.7,135.4/to/`);
  });

  it("좌표가 없으면 이름과 주소로 찾는다", () => {
    const links = domesticMapLinks({
      ...place,
      latitude: null,
      longitude: null,
    });
    const query = encodeURIComponent("이치란 라멘, 도톤보리점 일본 오사카");
    expect(links.naver).toBe(
      `nmap://search?query=${query}&appname=io.trippack.app`,
    );
    expect(links.kakao).toBe(`https://map.kakao.com/link/search/${query}`);
  });
});
