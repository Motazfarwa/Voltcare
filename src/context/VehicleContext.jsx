import { createContext, useContext, useEffect, useState } from "react";

// Remembers "my vehicle" across pages (shop filters, diagnostic pre-fill) and controls the selector modal.
const VehicleContext = createContext(null);
const KEY = "voltcare_vehicle";

export function VehicleProvider({ children }) {
  const [vehicle, setVehicle] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
  });
  const [selectorOpen, setSelectorOpen] = useState(false);

  useEffect(() => {
    try { vehicle ? localStorage.setItem(KEY, JSON.stringify(vehicle)) : localStorage.removeItem(KEY); } catch { /* ignore */ }
  }, [vehicle]);

  return (
    <VehicleContext.Provider value={{ vehicle, setVehicle, selectorOpen, openSelector: () => setSelectorOpen(true), closeSelector: () => setSelectorOpen(false) }}>
      {children}
    </VehicleContext.Provider>
  );
}

export const useVehicle = () => useContext(VehicleContext);
