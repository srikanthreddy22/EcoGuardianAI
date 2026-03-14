import { DEFAULT_LOCATION } from "../config/locationConfig";

export function detectUserLocation(fetchEnvironmentalData) {

  if (!navigator.geolocation) {
    console.log("Geolocation not supported. Using default location.");
    fetchEnvironmentalData(DEFAULT_LOCATION.latitude, DEFAULT_LOCATION.longitude);
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      fetchEnvironmentalData(lat, lon);
    },
    (error) => {
      console.log("Geolocation failed. Using default location.", error);

      fetchEnvironmentalData(
        DEFAULT_LOCATION.latitude,
        DEFAULT_LOCATION.longitude
      );
    },
    {
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 0
    }
  );
}
