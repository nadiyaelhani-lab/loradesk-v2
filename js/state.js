export let plants = [];

export function setPlants(list) {
  plants = list;
}

export function addPlant(plant) {
  plants.push(plant);
}

export function updatePlant(plant) {
  const index = plants.findIndex(item => item.id === plant.id);

  if (index !== -1) {
    plants[index] = plant;
  }
}

export function removePlant(id) {
  plants = plants.filter(plant => plant.id !== id);
}
