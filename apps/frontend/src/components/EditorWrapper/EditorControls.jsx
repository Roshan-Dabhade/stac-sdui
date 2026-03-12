// src/components/EditorWrapper/EditorControls.jsx
// @ts-nocheck
import React from "react";
import {
  Stack,
  Button,
  Select,
  MenuItem,
  TextField,
  Typography,
  Box,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";

/**
 * @typedef {Object} EditorControlsProps
 * @property {string[]} [templatesList]
 * @property {string} [currentTemplateId]
 * @property {(val: string) => void} [setCurrentTemplateId]
 * @property {(val: string) => (void | Promise<void>)} [onSelect]
 * @property {() => void} [onCreate]
 * @property {() => void} [onPreviewDraft]
 * @property {() => void} [onPreviewPublished]
 * @property {() => void} [onPublish]
 * @property {() => void} [onValidate]
 * @property {boolean} [loading]
 */

/**
 * Editor controls toolbar for selecting/creating/publishing templates.
 *
 * @param {EditorControlsProps} props
 */
export default function EditorControls({
  templatesList = [],
  currentTemplateId = "",
  setCurrentTemplateId = () => {},
  onSelect = () => {},
  onCreate = () => {},
  onPreviewDraft = () => {},
  onPreviewPublished = () => {},
  onPublish = () => {},
  onValidate = () => {},
  loading = false,
}) {
  // HANDLE DROP DOWN CHANGE
  const handleSelectChange = async (event) => {
    const val = event?.target?.value ?? "";

    try {
      setCurrentTemplateId(val);
    } catch (e) {
      console.warn("setCurrentTemplateId failed:", e);
    }

    try {
      if (typeof onSelect === "function") {
        await onSelect(val);
      }
    } catch (err) {
      console.error("onSelect handler failed:", err);
    }
  };

  // HANDLE TEXT INPUT CHANGE
  const handleTextChange = (event) => {
    const val = event?.target?.value ?? "";

    try {
      setCurrentTemplateId(val);
    } catch (e) {
      console.warn("setCurrentTemplateId failed:", e);
    }
  };

  return (
    <Stack
      direction={{ xs: "column", md: "row" }}
      spacing={1}
      alignItems="center"
    >
      {/* Dropdown — existing templates */}
      <Select
        value={currentTemplateId || ""}
        onChange={handleSelectChange}
        displayEmpty
        size="small"
        sx={{ minWidth: 220 }}
      >
        <MenuItem value="">— Select published template —</MenuItem>
        {templatesList.map((id) => (
          <MenuItem key={id} value={id}>
            {id}
          </MenuItem>
        ))}
      </Select>

      {/* ID Text Input */}
      <TextField
        value={currentTemplateId}
        onChange={handleTextChange}
        placeholder="Or enter ID here"
        size="small"
        sx={{ minWidth: 260 }}
      />

      {/* Preview Button(s) */}
      <Box sx={{ display: "flex", gap: 1 }}>
        <Button
          variant="contained"
          color="success"
          onClick={onPreviewDraft}
          disabled={loading}
        >
          Preview Draft
        </Button>
        {/* Optional: add a second button later for "Preview Published"
        <Button
          variant="contained"
          color="secondary"
          onClick={onPreviewPublished}
          disabled={loading}
        >
          Preview Published
        </Button>
        */}
      </Box>

      {/* Publish Button */}
      <Button
        variant="contained"
        color="primary"
        onClick={onPublish}
        sx={{ ml: "auto" }}
        disabled={loading}
      >
        Publish
      </Button>

      {/* DISABLED FOR NOW — Validate Button
      <Button variant="outlined" onClick={onValidate} disabled={loading}>
        Validate
      </Button>
      */}

      <Typography variant="body2" sx={{ color: "text.secondary" }}>
        Current ID: {currentTemplateId || "none"}
      </Typography>
    </Stack>
  );
}