// src/components/EditorWrapper/PreviewDialog.jsx
// @ts-nocheck
import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";

/**
 * PreviewDialog - MUI Dialog shell for payload + preview.
 */
export default function PreviewDialog({
  open,
  onClose,
  title = "Preview",
  children,
}) {
  const theme = useTheme();
  const previewTokens = (theme.palette && theme.palette.preview) || {};
  const dialogBg =
    previewTokens.dialogBackground || theme.palette.background.paper || "#fff";

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="lg">
      <DialogTitle>{title}</DialogTitle>

      <DialogContent
        dividers
        sx={{
          background: dialogBg,
          p: 2,
          minHeight: 320,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* children is already a flex layout (Box) coming from EditorWrapper */}
        <Box sx={{ width: "100%", height: "100%" }}>{children}</Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} variant="outlined">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}