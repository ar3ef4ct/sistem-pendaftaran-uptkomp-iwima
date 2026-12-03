import { createContext } from "react";

export const BackgroundContext = createContext({
  hero: true,
  feature: true,
  pricing: false,
});
