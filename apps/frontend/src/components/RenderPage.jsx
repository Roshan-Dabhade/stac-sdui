// src/pages/RenderPage.jsx
import React, { useEffect, useState } from "react";
import { useParams, Link as RouterLink } from "react-router-dom";
import api from "../services/api";
import PreviewWrapper from "../components/EditorWrapper/PreviewWrapper";
import { toast } from "react-toastify";
import { Container, Typography, Box, Link } from "@mui/material";


export default function RenderPage() {
  const { templateId } = useParams();
  const [template, setTemplate] = useState(null);
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(false);

  function isHTML(str) {
    return typeof str === "string" && str.trim().startsWith("<");
  }

  useEffect(() => {
    let mounted = true;
    async function loadData() {
      setLoading(true);
      try {
        const [tplRes, msgRes] = await Promise.all([
          api.get(`/api/templates/${encodeURIComponent(templateId)}`),
          api.get(`/api/messages?templateId=${encodeURIComponent(templateId)}`),
        ]);

        if (!mounted) return;

        const tpl = tplRes.data?.template ?? tplRes.data;
        if (isHTML(tpl)) {
          console.error("Backend returned HTML instead of JSON.");
          setTemplate(null);
          toast.error("Backend returned HTML for template — check proxy/backend.", {
            toastId: "render-backend-html",
          });
        } else {
          setTemplate(tpl);
        }

        // support both array or wrapper { messages: [...] }
        const body = msgRes.data;
        const msgs = Array.isArray(body) ? body : Array.isArray(body?.messages) ? body.messages : [];
        const samplePayload =
          (msgs && msgs[0] && (msgs[0].payload ?? msgs[0].data)) || (body && (body.payload ?? body.data)) || {};

        setPayload(samplePayload);
      } catch (err) {
        console.error("Render load error", err);
        toast.error("Failed to load template or messages", { toastId: "render-load-fail" });
        if (mounted) {
          setTemplate(null);
          setPayload(null);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    if (templateId) loadData();
    return () => {
      mounted = false;
    };
  }, [templateId]);

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
        <Link component={RouterLink} to="/" underline="hover" sx={{ color: 'primary.dark' }}>
          ← Templates
        </Link>
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          {templateId}
        </Typography>
      </Box>

      {loading && <Typography>Loading...</Typography>}

      {!loading && template && (
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          {/* Use the unified PreviewWrapper (default subtle frame) */}
          <PreviewWrapper template={template} data={payload || {}} />
        </Box>
      )}

      {!loading && !template && <Typography sx={{ mt: 2, color: "#ff6b6b" }}>Template not found or returned invalid data.</Typography>}
    </Container>
  );
}