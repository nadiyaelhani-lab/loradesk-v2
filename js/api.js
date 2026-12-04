export async function fetchPlants() {
  const response = await fetch('./plants.json');

  if (!response.ok) {
    throw new Error('Impossible de charger plants.json.');
  }

  const data = await response.json();

  return data.plants;
}

export async function findCity(name) {
  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.searchParams.set('name', name);
  url.searchParams.set('language', 'fr');
  url.searchParams.set('countryCode', 'MA');
  url.searchParams.set('count', '1');

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error('Recherche de ville indisponible.');
  }

  const data = await response.json();
  const city = data.results?.[0];
  return city?.country_code === 'MA' ? city : null;
}

export async function fetchWeather(city) {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', city.latitude);
  url.searchParams.set('longitude', city.longitude);
  url.searchParams.set('current', 'temperature_2m,wind_speed_10m,precipitation');

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error('Prévisions indisponibles.');
  }

  return response.json();
}
