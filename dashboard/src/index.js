import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import "./index.css";

import Home from "./components/Home";
import Login from "./components/Login";
import Signup from "./components/Signup";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./components/AuthContext";
import { DataProvider } from "./components/DataContext";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#4D0E12",
      contrastText: "#F5EFC6",
    },
    secondary: {
      main: "#A5BCD6",
      contrastText: "#231815",
    },
    background: {
      default: "#FAF6E4",
      paper: "#FFFFFF",
    },
    text: {
      primary: "#231815",
      secondary: "#4A2E27",
    },
  },
  components: {
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: "#231815",
          color: "#F5EFC6",
          fontSize: "0.75rem",
        },
        arrow: {
          color: "#231815",
        },
      },
    },
  },
});

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <BrowserRouter>
        <AuthProvider>
          <DataProvider>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route
                path="/*"
                element={
                  <ProtectedRoute>
                    <Home />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </DataProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>
);
