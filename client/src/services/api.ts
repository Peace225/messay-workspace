import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// --- DÉPARTEMENTS ---
export const getDepartments = async () => {
  try {
    const response = await axios.get(`${API_URL}/departments`);
    return response.data.data;
  } catch (error) {
    console.error("Erreur - départements", error);
    return [];
  }
};

export const saveSimulation = async (data: any) => {
  const response = await axios.post(`${API_URL}/simulations`, data);
  return response.data;
};

export const getHistory = async () => {
  const response = await axios.get(`${API_URL}/simulations`);
  return response.data;
};

// --- RAPPORTS ---
export const getReports = async () => {
  try {
    const response = await axios.get(`${API_URL}/reports`);
    return response.data.data;
  } catch (error) {
    console.error("Erreur - rapports", error);
    return [];
  }
};

export const submitReport = async (reportData: any) => {
  try {
    const response = await axios.post(`${API_URL}/reports`, reportData);
    return response.data;
  } catch (error) {
    console.error("Erreur - soumission", error);
    throw error;
  }
};