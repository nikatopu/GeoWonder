"use client";

import React, { createContext, useContext, ReactNode } from "react";
import type { Settings } from "@prisma/client";

// Use the Prisma-generated Settings type for our context
type AppContextType = Settings;

const AppContext = createContext<AppContextType | null>(null);

/**
 * Settings are fetched on the server in the root layout and handed down as
 * `initialSettings`, so they are already in the HTML on first paint. There is
 * no client-side fetch and therefore no window where contactPhone is empty.
 */
export const AppProvider = ({
  children,
  initialSettings,
}: {
  children: ReactNode;
  initialSettings: Settings;
}) => {
  return (
    <AppContext.Provider value={initialSettings}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === null) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
};
