// src/theme/theme.js
import { createTheme } from "@mui/material";
import { deepPurple } from "@mui/material/colors";

const darkTheme = createTheme({
  palette: {
    mode: "light",

    primary: {
      main: "#1f6feb",
      light: "#e5edf3ff"
    },

    secondary: {
      main: deepPurple[500],
    },

    background: {
      default: "#f5f7fa",
      paper: "#ffffff",
    },

    text: {
      primary: "#0f1724",
      secondary: "#475569",
    },

    /* preview: custom token family for preview/dialog/template visuals
       You can tune these later. Components use theme.palette.preview.* with
       safe fallbacks to standard palette tokens.
    */
    preview: {
      // preview dialog surface (slightly lighter than page background)
      dialogBackground: "#ffffff",
      // the preview card area (template territory) background
      cardBackground: "#fafafa",
      // border used around the preview card
      cardBorder: "#e0e0e0",
      // badge / label background slightly darker
      badgeBackground: "#f0f0f0",
      // text color used for badge / helper labels
      badgeText: "#6b7280",
    },
  },
  typography: {
    fontFamily:
      'Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial',
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          borderRadius: 8,
        },
      },
    },
  },
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 900,
      lg: 1200,
      xl: 1536,
      xxl: 1920, // custom breakpoint
    },
  },
});

export default darkTheme;
