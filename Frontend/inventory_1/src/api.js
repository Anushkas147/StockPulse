import axios from "axios";

const API = axios.create({
  baseURL: process.env.REACT_APP_API || "http://localhost:8080/api",
});

// Items
export const getItems = (search, category) => {
  const params = {};
  if (search) params.search = search;
  if (category && category !== "All") params.category = category;
  return API.get("/items", { params });
};
export const addItem = (item) => API.post("/items", item);
export const updateItem = (code, updates) => API.put(`/items/${code}`, updates);
export const deleteItem = (code) => API.delete(`/items/${code}`);

// Dispatch & Order
export const dispatchItem = (code) => API.post("/dispatch", { code });
export const orderItem = (code, qty) => API.post("/order", { code, qty });

// Undo
export const undoLast = () => API.post("/undo");

// Stats
export const getStats = () => API.get("/stats");

// Activity
export const getActivity = () => API.get("/activity");

export default API;
