// src/components/TemplatePreview.jsx
// @ts-nocheck
import React, { useMemo } from "react";
import { Box, Typography } from "@mui/material";

/**
 * Replace {{key}} placeholders inside strings with values from payload.
 */
function resolvePlaceholders(value, payload) {
  if (typeof value !== "string") return value;
  if (!payload || typeof payload !== "object") return value;

  return value.replace(/\{\{\s*([^{}\s]+)\s*\}\}/g, (_, key) => {
    const v = payload[key];
    if (v === undefined || v === null) return `{{${key}}}`;
    return String(v);
  });
}

/**
 * Convert DivKit margins/paddings objects into CSS shorthand.
 */
function edgesToCss(edges) {
  if (!edges) return {};
  const get = (k) => (typeof edges[k] === "number" ? edges[k] : 0);
  return {
    marginTop: get("top"),
    marginRight: get("right"),
    marginBottom: get("bottom"),
    marginLeft: get("left"),
    paddingTop: edges.topPadding ?? get("top"),
    paddingRight: edges.rightPadding ?? get("right"),
    paddingBottom: edges.bottomPadding ?? get("bottom"),
    paddingLeft: edges.leftPadding ?? get("left"),
  };
}

/**
 * Basic DivKit → React renderer for preview only.
 */
function renderNode(node, payload, key) {
  if (!node || typeof node !== "object") return null;

  const style = {};

  // background & border
  if (node.background) style.background = node.background;
  if (node.text_color) style.color = node.text_color;
  if (node.border && typeof node.border.corner_radius === "number") {
    style.borderRadius = node.border.corner_radius;
  }

  // margins / paddings
  const margins = node.margins || node.layout_margins;
  const paddings = node.paddings;

  Object.assign(style, edgesToCss({ ...margins }));
  if (paddings) {
    style.paddingTop = paddings.top ?? style.paddingTop ?? 0;
    style.paddingRight = paddings.right ?? style.paddingRight ?? 0;
    style.paddingBottom = paddings.bottom ?? style.paddingBottom ?? 0;
    style.paddingLeft = paddings.left ?? style.paddingLeft ?? 0;
  }

  if (node.width && node.width.type === "match_parent") {
    style.width = "100%";
  }
  if (node.height && node.height.type === "fixed") {
    style.height = node.height.value;
  }

  switch (node.type) {
    case "container": {
      const orientation = node.orientation === "horizontal" ? "row" : "column";
      return (
        <Box
          key={key}
          sx={{
            display: "flex",
            flexDirection: orientation,
            alignItems: orientation === "horizontal" ? "center" : "stretch",
            ...style,
          }}
        >
          {(node.items || []).map((child, index) =>
            renderNode(child, payload, `${key || "root"}_${index}`)
          )}
        </Box>
      );
    }

    case "text": {
      const text = resolvePlaceholders(node.text ?? "", payload);
      const fontSize = node.font_size || 14;
      const weightMap = {
        light: 300,
        regular: 400,
        medium: 500,
        bold: 700,
      };
      const fontWeight = weightMap[node.font_weight] || style.fontWeight || 400;

      return (
        <Typography
          key={key}
          sx={{
            fontSize,
            fontWeight,
            color: style.color,
            ...style,
          }}
        >
          {text}
        </Typography>
      );
    }

    case "image": {
      const src = resolvePlaceholders(node.image_url || "", payload);
      return (
        <Box key={key} sx={{ ...style, overflow: "hidden" }}>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <img
            src={src}
            style={{
              width: "100%",
              height: style.height || "auto",
              objectFit: "cover",
              display: "block",
              borderRadius: style.borderRadius || 0,
            }}
          />
        </Box>
      );
    }

    default:
      // Unknown node: show JSON snippet
      return (
        <Box
          key={key}
          sx={{
            border: "1px dashed #ddd",
            fontSize: 11,
            padding: 4,
            ...style,
          }}
        >
          Unsupported node type: {String(node.type)}
        </Box>
      );
  }
}

export default function TemplatePreview({ template, data = {}, previewPayload }) {
  const payload = previewPayload || data || {};

  const rootDiv = useMemo(() => {
    if (!template) return null;
    const card = template.card || template;
    if (!card || !Array.isArray(card.states) || !card.states.length) return null;
    const firstState = card.states[0];
    return firstState && firstState.div ? firstState.div : null;
  }, [template]);

  if (!rootDiv) {
    return (
      <Box sx={{ fontSize: 12, color: "text.secondary" }}>
        No root div found in template.card.states[0].div
      </Box>
    );
  }

  // Phone-style frame around the rendered card
  return (
    <Box
      sx={{
        flex: 1,
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        py: 2,
      }}
    >
      <Box
        sx={{
          width: 360,
          maxWidth: "100%",
          borderRadius: 3,
          boxShadow: 3,
          bgcolor: "#ffffff",
          overflow: "hidden",
        }}
      >
        {renderNode(rootDiv, payload, "root")}
      </Box>
    </Box>
  );
}