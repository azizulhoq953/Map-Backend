import axios from "axios";
import config from "../config";

export async function reverseGeocode(latitude: number, longitude: number) {
  const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${config.googleMapsApiKey}`;

  const response = await axios.get(url);
  if (response.data.status !== "OK") {
    throw new Error("Failed to reverse geocode location");
  }
  return response.data.results;
}
