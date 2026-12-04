import { fetchPlants, findCity, fetchWeather } from './api.js';
import { plants, setPlants, addPlant, updatePlant, removePlant } from './state.js';
import { fillCategories, renderPlants } from './ui.js';

const plantList = document.querySelector('#plant-list');
const inventoryStatus = document.querySelector('#inventory-status');
const searchInput = document.querySelector('#search');
const categoryFilter = document.querySelector('#category-filter');
const sortSelect = document.querySelector('#sort');
const moreButton = document.querySelector('#show-more');
const form = document.querySelector('#plant-form');
const saveButton = form.querySelector('button[type="submit"]');
const formTitle = document.querySelector('#form-title');
const plantDialog = document.querySelector('#plant-dialog');
const cancelButton = document.querySelector('#cancel-form');
const addButton = document.querySelector('#add-plant');

const pageSize = 12;
let limit = pageSize;
let editId = null;
let plantsLoaded = false;

function cleanText(value) {
  return value.toLocaleLowerCase('fr').normalize('NFD').replace(/\p{M}/gu, '');
}

function findPlants() {
  const query = cleanText(searchInput.value.trim());
  const category = categoryFilter.value;
  const [field, order] = sortSelect.value.split('-');
  const direction = order === 'desc' ? -1 : 1;

  const results = [];

  for (const plant of plants) {
    const names = cleanText(plant.name + ' ' + (plant.scientificName || ''));

    if (!names.includes(query)) {
      continue;
    }

    if (category && plant.category !== category) {
      continue;
    }

    results.push(plant);
  }

  results.sort((first, second) => {
    if (field === 'name') {
      return direction * first.name.localeCompare(second.name, 'fr');
    }

    return direction * (first[field] - second[field]);
  });

  return results;
}

function fieldError(name, text) {
  const value = text.trim();

  if (name === 'name' && !/\p{L}/u.test(value)) {
    return 'Le nom commun doit contenir au moins une lettre.';
  }

  if (name === 'category' && !value) {
    return 'Choisissez une catégorie.';
  }

  if (name === 'exposition' && !value) {
    return 'Choisissez une exposition.';
  }

  if (name === 'quantity' && (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)))) {
    return 'Indiquez une quantité entière et positive ou nulle.';
  }

  if (name === 'price') {
    const cents = Math.round(Number(value.replace(',', '.')) * 100);

    if (!/^\d+([.,]\d{1,2})?$/.test(value) || !Number.isSafeInteger(cents)) {
      return 'Indiquez un prix positif ou nul, avec deux décimales au maximum.';
    }
  }

  if (name === 'image' && value) {
    if (!/^https?:\/\//i.test(value)) {
      return 'L’URL de l’image doit commencer par http:// ou https://.';
    }

    try {
      new URL(value);
    } catch {
      return 'Indiquez une URL d’image valide.';
    }
  }

  return '';
}

function checkField(input) {
  const hint = document.querySelector('#' + input.id + '-error');

  if (!hint) {
    return true;
  }

  const error = fieldError(input.name, input.value);
  hint.textContent = error;

  if (error) {
    input.setAttribute('aria-invalid', 'true');
    return false;
  }

  input.removeAttribute('aria-invalid');
  return true;
}

async function loadPlants() {
  try {
    setPlants(await fetchPlants());
    plantsLoaded = true;
    fillCategories();
    showPlants();
    saveButton.disabled = false;
  } catch (error) {
    inventoryStatus.textContent = 'Impossible de charger l’inventaire. Rechargez la page pour réessayer.';
    console.error(error);
  }
}

function showPlants() {
  renderPlants(findPlants(), limit, openForm, deletePlant);
}

function showNewPlant(plant) {
  let results = findPlants();
  let index = results.indexOf(plant);

  if (index < 0 || index >= limit) {
    searchInput.value = plant.name;
    categoryFilter.value = '';
    results = findPlants();
    index = results.indexOf(plant);
    limit = Math.max(pageSize, index + 1);
  }

  renderPlants(results, limit, openForm, deletePlant);
  const heading = plantList.children[index]?.querySelector('h3');

  if (heading) {
    heading.tabIndex = -1;
    heading.focus();
  }
}

function showMore() {
  const firstNewIndex = limit;
  limit += pageSize;
  showPlants();
  const newCard = plantList.children[firstNewIndex];

  if (!newCard) {
    return;
  }

  const heading = newCard.querySelector('h3');

  if (heading) {
    heading.tabIndex = -1;
    heading.focus();
  }
}

function resetList() {
  if (plantsLoaded) {
    limit = pageSize;
    showPlants();
  }
}

function clearForm() {
  editId = null;
  form.reset();
  formTitle.textContent = 'Ajouter une plante';
  for (const hint of form.querySelectorAll('.field-error')) {
    hint.textContent = '';
  }

  for (const input of form.querySelectorAll('[aria-invalid]')) {
    input.removeAttribute('aria-invalid');
  }
}

function deletePlant(plant) {
  removePlant(plant.id);

  if (editId === plant.id) {
    clearForm();
  }

  fillCategories();
  showPlants();
  inventoryStatus.textContent = `${plant.name} a été supprimée. ${inventoryStatus.textContent}`;
  searchInput.focus();
}

function openForm(plant) {
  clearForm();

  if (plant) {
    editId = plant.id;
    formTitle.textContent = `Modifier ${plant.name}`;

    for (const input of form.elements) {
      if (input.name) {
        input.value = plant[input.name] ?? '';
      }
    }
  }

  plantDialog.showModal();
  form.elements.name.focus();
}

function savePlant(event) {
  event.preventDefault();

  let firstError = null;

  for (const input of form.elements) {
    if (!checkField(input) && !firstError) {
      firstError = input;
    }
  }

  if (firstError) {
    firstError.focus();
    return;
  }

  const fields = Object.fromEntries(new FormData(form));

  const plant = {
    id: editId ?? crypto.randomUUID(),
    category: fields.category,
    exposition: fields.exposition,
    watering: fields.watering,
    name: fields.name.trim(),
    scientificName: fields.scientificName.trim(),
    quantity: Number(fields.quantity),
    price: Number(fields.price.replace(',', '.')),
    image: fields.image.trim()
  };

  const isEditing = editId !== null;
  let action = 'ajoutée';

  if (isEditing) {
    updatePlant(plant);
    action = 'modifiée';
  } else {
    addPlant(plant);
  }

  plantDialog.close();
  fillCategories();
  if (isEditing) {
    showPlants();
  } else {
    showNewPlant(plant);
  }

  inventoryStatus.textContent = `${plant.name} a été ${action}.`;

  if (isEditing) {
    searchInput.focus();
  }
}

searchInput.addEventListener('input', resetList);
categoryFilter.addEventListener('change', resetList);
sortSelect.addEventListener('change', resetList);

moreButton.addEventListener('click', showMore);

addButton.addEventListener('click', () => openForm());
cancelButton.addEventListener('click', () => plantDialog.close());
plantDialog.addEventListener('close', clearForm);

form.addEventListener('input', event => {
  checkField(event.target);
});
form.addEventListener('submit', savePlant);

const weatherForm = document.querySelector('#weather-form');
const cityInput = document.querySelector('#city');
const weatherStatus = document.querySelector('#weather-status');
const weatherButton = weatherForm.querySelector('button');

function wateringTip(temperature, precipitation) {
  if (precipitation > 0) {
    return 'Précipitations récentes : vérifiez le sol avant d’arroser.';
  }

  if (temperature >= 30) {
    return 'Forte chaleur : surveillez l’humidité du sol.';
  }

  return 'Vérifiez l’humidité du sol avant d’arroser.';
}

async function showWeather(event) {
  event.preventDefault();

  if (weatherButton.disabled) {
    return;
  }

  const name = cityInput.value.trim();

  if (!name) {
    weatherStatus.textContent = 'Saisissez le nom d’une ville.';
    return;
  }

  weatherButton.disabled = true;
  weatherStatus.textContent = 'Recherche de la ville…';

  try {
    const city = await findCity(name);

    if (!city) {
      weatherStatus.textContent = 'Ville introuvable au Maroc. Vérifiez le nom saisi.';
      return;
    }

    const place = city.country ? city.name + ', ' + city.country : city.name;
    weatherStatus.textContent = 'Chargement de la météo…';
    const data = await fetchWeather(city);
    const { temperature_2m: temperature, wind_speed_10m: wind, precipitation } = data.current ?? {};

    if (!Number.isFinite(temperature) || !Number.isFinite(wind)) {
      weatherStatus.textContent = 'Température ou vent indisponible pour cette ville. Réessayez.';
      return;
    }

    let precipitationText = 'Précipitations indisponibles';

    if (Number.isFinite(precipitation)) {
      precipitationText = 'Précipitations récentes : ' + precipitation.toLocaleString('fr-MA') + ' mm';
    }

    const tip = wateringTip(temperature, precipitation);
    weatherStatus.textContent = `${place} · ${temperature} °C · Vent : ${wind} km/h · ${precipitationText}. ${tip}`;
  } catch {
    weatherStatus.textContent = 'Impossible de charger la météo. Réessayez.';
  } finally {
    weatherButton.disabled = false;
  }
}

weatherForm.addEventListener('submit', showWeather);

loadPlants();
