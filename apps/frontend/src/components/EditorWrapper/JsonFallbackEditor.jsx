// src/components/EditorWrapper/JsonFallbackEditor.jsx
import React from "react";
import { Box, Typography, TextField, Button } from "@mui/material";
import { toast } from "react-toastify";

const monospace = "ui-monospace, Menlo, Monaco, 'Roboto Mono', monospace";

export default function JsonFallbackEditor({ value, onChange }) {
  return (
    <Box sx={{ mt: 2 }}>
      <Typography sx={{ mb: 1, color: "text.secondary" }}>
        JSON Editor (fallback). Edit the JSON here and click Publish. Visual editor will be used if available.
      </Typography>

      <TextField
        value={value}
        onChange={(e) => {
          const text = e.target.value;
          let parsed = null;
          try { parsed = JSON.parse(text); } catch { /* ignore until valid */ }
          onChange(text, parsed);
        }}
        multiline
        minRows={10}
        maxRows={20}
        fullWidth
        sx={{
          color: "text.primary",
          "& .MuiInputBase-input": { fontFamily: monospace, fontSize: 13 },
        }}
      />

      <Box sx={{ mt: 1 }}>
        <Button
          onClick={() => {
            try {
              const obj = JSON.parse(value);
              onChange(JSON.stringify(obj, null, 2), obj);
              toast.success("Payload parsed OK");
            } catch (e) {
              toast.error("Invalid JSON: " + e.message);
            }
          }}
          variant="contained"
        >
          Format JSON
        </Button>
      </Box>
    </Box>
  );
}