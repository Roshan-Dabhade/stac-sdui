// src/components/TemplatePreview.jsx
// @ts-nocheck
import React, { useCallback, useEffect, useMemo } from "react";
import { Box } from "@mui/material";
import { DivKit } from "@divkitframework/react";
import "@divkitframework/divkit/dist/client.css";

export default function TemplatePreview({ template, data = {}, previewPayload }) {
  const payload = (previewPayload?.[0]?.payload) || data || {};

  useEffect(() => {
    if (previewPayload?.[0]) {
      console.log("previewPayload new", previewPayload[0]);
    }
  }, [previewPayload]);

 const templateWithRuntimeVars = useMemo(() => {
  if (!template) return null;
  const cloned = JSON.parse(JSON.stringify(template));
  const card = cloned.card || cloned;

  // payload is already derived above in your component
  // const payload = (previewPayload?.[0]?.payload) || data || {};

  // helper to infer DivKit variable type
  const inferVarType = (val) => {
    if (Array.isArray(val)) return "array";
    if (val === null) return "string";
    if (typeof val === "number" && Number.isInteger(val)) return "integer";
    if (typeof val === "number") return "double"; // or "integer" if you prefer
    if (typeof val === "boolean") return "boolean";
    if (typeof val === "object") return "object";
    return "string";
  };

  // If variables exists, merge values into existing entries (your original behavior)
  if (Array.isArray(card.variables) && card.variables.length) {
    card.variables = card.variables.map((v) => {
      if (!v || typeof v !== "object") return v;
      const name = v.name;
      if (!name) return v;
      if (!Object.prototype.hasOwnProperty.call(payload, name)) return v;
      const runtimeValue = payload[name];
      if (runtimeValue === undefined || runtimeValue === null) return v;
      // keep type from template if present, otherwise infer
      const type = v.type || inferVarType(runtimeValue);
      if (type === "string") return { ...v, value: String(runtimeValue) };
      return { ...v, value: runtimeValue, type };
    });
  } else {
    // No variables defined in template => create variables array from payload
    const keys = Object.keys(payload || {});
    if (keys.length) {
      card.variables = keys.map((name) => {
        const runtimeValue = payload[name];
        const type = inferVarType(runtimeValue);

        // For safety, convert things to DivKit-friendly shape:
        if (type === "string") {
          return { type: "string", name, value: String(runtimeValue) };
        }
        // arrays/objects can be assigned directly
        return { type, name, value: runtimeValue };
      });
    }
  }

  return cloned;
}, [template, JSON.stringify(payload)]);


  const handleDivAction = useCallback((action) => {
    console.log("DivKit action fired:", action);
    const { log_id, payload } = action || {};
    if (log_id === "add_to_cart" && payload?.event === "add_to_cart") {
      alert(`Add to cart: ${payload.productTitle} x ${payload.productQty} (price: ${payload.productPrice})`);
    } else if (log_id === "open_product" && payload?.event === "open_product") {
      alert(`Open product: ${payload.productId}`);
    } else {
      console.log("Unhandled DivKit action:", action);
    }
  }, []);

  if (!templateWithRuntimeVars) {
    return <Box sx={{ fontSize: 12, color: "text.secondary" }}>No template to preview</Box>;
  }

  return (
    <Box
      sx={{
        flex: 1,
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        py: 2,
        overflowX: "auto"
      }}
    >
      <Box
        sx={{
          borderRadius: 3,
          boxShadow: 3,
          bgcolor: "#ffffff",
          overflow: "visible",
          minWidth: "fit-content",
          display: "inline-block",
          p: 2
        }}
      >
        <DivKit id="editor-preview-card" json={templateWithRuntimeVars} actionHandler={handleDivAction} />
      </Box>
    </Box>
  );
}