import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

export const fetchVehicles = () => api.get('/vehicles').then((r) => r.data);
export const fetchVehicle = (id) => api.get(`/vehicles/${id}`).then((r) => r.data);
export const fetchTripDates = (vehicleId) => api.get(`/trips/${vehicleId}`).then((r) => r.data);
export const fetchTrip = (vehicleId, date) =>
  api.get(`/trips/${vehicleId}/${date}`).then((r) => r.data);

export default api;
