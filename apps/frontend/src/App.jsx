import AppRouter from "./router";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { ThemeProvider, CssBaseline } from "@mui/material";
import darkTheme from "./theme/muiTheme";

export default function App() {
  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />

      <AppRouter />

      <ToastContainer
        position="top-right"
        autoClose={3500}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        draggable
        pauseOnHover
        theme="dark"
      />
    </ThemeProvider>
  );
}
