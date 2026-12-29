import { useState, useCallback, useRef, useEffect } from "react";
import { useMapsLibrary, useMap } from "@vis.gl/react-google-maps";
import { toIsoCountryCode } from "@/shared/data/regions";

/**
 * Google Places 검색 결과 타입
 */
export interface PlaceResult {
  placeId: string;
  name: string;
  address: string;
  location?: {
    lat: number;
    lng: number;
  };
  types?: string[];
}

/**
 * 사용자가 입력한 텍스트로 장소를 검색
 */
export const usePlacesAutocomplete = (countryCode?: string) => {
  const [results, setResults] = useState<PlaceResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const placesLib = useMapsLibrary("places");
  const map = useMap("schedule-map");

  const placesServiceRef = useRef<google.maps.places.PlacesService | null>(
    null,
  );
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const getPlaceDetails = useCallback(
    (placeId: string): Promise<PlaceResult> => {
      return new Promise((resolve, reject) => {
        if (!placesLib) {
          reject(new Error("Places library not ready"));
          return;
        }

        if (!placesServiceRef.current) {
          // 지도가 없는 화면(가고 싶은 곳 등)에서는 분리된 div로 서비스를 생성한다
          placesServiceRef.current = new placesLib.PlacesService(
            map ?? document.createElement("div"),
          );
        }

        const request: google.maps.places.PlaceDetailsRequest = {
          placeId,
          fields: ["place_id", "name", "formatted_address", "geometry", "types"],
        };

        placesServiceRef.current.getDetails(request, (place, status) => {
          if (status === placesLib.PlacesServiceStatus.OK && place) {
            const result: PlaceResult = {
              placeId: place.place_id || placeId,
              name: place.name || "",
              address: place.formatted_address || "",
              location: place.geometry?.location
                ? {
                    lat: place.geometry.location.lat(),
                    lng: place.geometry.location.lng(),
                  }
                : undefined,
              types: place.types,
            };
            resolve(result);
          } else {
            reject(new Error(`Failed to get place details: ${status}`));
          }
        });
      });
    },
    [placesLib, map],
  );

  /**
   * 장소 검색 함수
   */
  const searchPlaces = useCallback(
    async (query: string, type?: string) => {
      if (!query.trim()) {
        setResults([]);
        return;
      }
      if (!placesLib) {
        setResults([]);
        setError("지도를 아직 불러오지 못했어요. 잠시 후 다시 검색해주세요.");
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const service = new placesLib.AutocompleteService();

        const request: google.maps.places.AutocompletionRequest = {
          input: query,
          types: type ? [type] : ["establishment", "geocode"],
          componentRestrictions: countryCode
            ? { country: toIsoCountryCode(countryCode) }
            : undefined,
        };

        service.getPlacePredictions(request, (predictions, status) => {
          if (!mountedRef.current) return;

          if (status === placesLib.PlacesServiceStatus.OK && predictions) {
            const placeResults: PlaceResult[] = predictions.map(
              (prediction) => ({
                placeId: prediction.place_id,
                name: prediction.structured_formatting.main_text,
                address: prediction.structured_formatting.secondary_text || "",
              }),
            );

            setResults(placeResults);
          } else if (status === placesLib.PlacesServiceStatus.ZERO_RESULTS) {
            setResults([]);
          } else {
            setError("장소를 검색하지 못했어요. 잠시 후 다시 시도해주세요.");
            setResults([]);
          }
          setIsLoading(false);
        });
      } catch {
        setError("장소를 검색하지 못했어요. 잠시 후 다시 시도해주세요.");
        setResults([]);
        setIsLoading(false);
      }
    },
    [placesLib, countryCode],
  );

  /**
   * 검색 결과 초기화
   */
  const clearResults = useCallback(() => {
    setResults([]);
    setError(null);
  }, []);

  return {
    searchPlaces,
    clearResults,
    getPlaceDetails,
    results,
    isLoading,
    error,
  };
};
