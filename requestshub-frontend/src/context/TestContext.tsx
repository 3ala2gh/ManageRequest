import { createContext, ReactNode } from "react";

export const TestContext = createContext<string | null>(null);

export default function TestProvider({ children }: { children: ReactNode }) {
  return (
    <TestContext.Provider value={null}>
      {children}
    </TestContext.Provider>
  );
}