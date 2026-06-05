import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import GetMeProvider from "./context/GetMeContext.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
const queryClient = new QueryClient();
import AuthProvider from "./context/AuthContext.tsx";
import NotificationProvider from "./context/NotificationContext.tsx";

import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <GetMeProvider>
        <AuthProvider>
          <NotificationProvider>
            <BrowserRouter>
              <App />
            </BrowserRouter>
            <Toaster position="top-right" />
          </NotificationProvider>
        </AuthProvider>
      </GetMeProvider>
    </QueryClientProvider>
  </StrictMode>,
);
