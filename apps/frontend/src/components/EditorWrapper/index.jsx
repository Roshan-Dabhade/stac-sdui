// src/components/EditorWrapper/index.jsx
// @ts-nocheck
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import {
  Box,
  Paper,
  Typography,
  Button,
  CircularProgress,
  Divider,
  Input,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";

import EditorControls from "./EditorControls";
import VisualEditorHost from "./VisualEditorHost";
import PreviewDialog from "./PreviewDialog";
import TemplatePreview from "../TemplatePreview";

import { useTemplatesApi } from "../../hooks/useTemplatesApi";

const VisualEditorHostAny = /** @type {any} */ (VisualEditorHost);

const TOAST_PUBLISH_FAIL = "toast-publish-fail";

// simple default template for "new" editor
const DEFAULT_DIVKIT_TEMPLATE = {
  card: {
    log_id: "untitled",
    states: [
      {
        state_id: 0,
        div: {
          type: "container",
          items: [
            {
              type: "text",
              text: "Hello world",
            },
          ],
        },
      },
    ],
  },
  templates: {},
};

export default function EditorWrapper({ initialTemplate = null, templateId = null }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const visualRef = useRef(/** @type {any} */ (null));

  const [isDirty, setIsDirty] = useState(false);
  const [currentTemplateId, setCurrentTemplateId] = useState(templateId || "");

  const [loading, setLoading] = useState(false);
  const [editorReady, setEditorReady] = useState(false);

  // always a DivKit template: { card, templates }
  const [templateState, setTemplateState] = useState(
    initialTemplate && initialTemplate.card
      ? initialTemplate
      : initialTemplate && initialTemplate.template
      ? initialTemplate.template
      : DEFAULT_DIVKIT_TEMPLATE
  );

  // textual backup only (not shown in UI now)
  const [fallbackJsonText, setFallbackJsonText] = useState(
    JSON.stringify(
      initialTemplate && initialTemplate.card
        ? initialTemplate
        : initialTemplate && initialTemplate.template
        ? initialTemplate.template
        : DEFAULT_DIVKIT_TEMPLATE,
      null,
      2
    )
  );

  const [debugLog, setDebugLog] = useState([]);

  // PREVIEW STATE
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [previewPayload, setPreviewPayload] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  const {
    templatesList,
    listLoading,
    reloadTemplatesList,
    getTemplateById,
    saveTemplate,
    getMessagesForTemplate, // <-- used for preview payload
  } = useTemplatesApi();

  const pushLog = (msg) => {
    const line = `${new Date().toLocaleTimeString()}: ${String(msg)}`;
    setDebugLog((prev) =>
      prev.length > 400 ? [...prev.slice(-399), line] : [...prev, line]
    );
    console.debug("EditorWrapper:", line);
  };

  const onEditorLog = (m) => pushLog(m);
  const onEditorChange = () => setIsDirty(true);

  const compactPreStyle = (t) => ({
    fontSize: 11,
    maxHeight: "22vh",
    overflow: "auto",
    background: t.palette.background.paper,
    color: t.palette.text.primary,
    padding: 8,
    margin: 8,
    borderRadius: 6,
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
    overflowWrap: "break-word",
    fontFamily:
      t.typography.monospace?.fontFamily ??
      "ui-monospace, Menlo, Monaco, 'Roboto Mono', monospace",
  });

  const isCreateMode = !templateId || templateId === "new";

  // ------------------------------------------------------------------
  // Export JSON from visual editor (with fallback)
  // ------------------------------------------------------------------
  async function getEditorJson() {
    try {
      if (visualRef.current && typeof visualRef.current.getJson === "function") {
        const val = await visualRef.current.getJson();
        if (val) return val;
      }
    } catch (e) {
      pushLog("visualRef.getJson() failed: " + String(e));
    }

    if (templateState && typeof templateState === "object") return templateState;

    try {
      return JSON.parse(fallbackJsonText);
    } catch (e) {
      throw new Error("Fallback JSON parse error: " + e.message);
    }
  }

  // ------------------------------------------------------------------
  // Load from backend (DivKit template)
  // ------------------------------------------------------------------

  async function handleLoadTemplate(divkitTemplate) {
    try {
      if (!divkitTemplate) {
        pushLog("handleLoadTemplate: no template provided");
        toast.error("No template data to load", { toastId: "load-no-data" });
        return;
      }

      setTemplateState(divkitTemplate);
      setFallbackJsonText(JSON.stringify(divkitTemplate, null, 2));

      if (visualRef.current && typeof visualRef.current.load === "function") {
        await visualRef.current.load(divkitTemplate);
        pushLog("Loaded template via VisualEditorHost.load()");
      } else {
        pushLog("visualRef.load() not available; JSON state only");
      }

      setIsDirty(false);
    } catch (e) {
      pushLog("handleLoadTemplate failed: " + String(e));
      toast.error("Failed to load template into editor: " + String(e), {
        toastId: "load-failed",
      });
    }
  }

  async function loadTemplateFromServerById(idArg) {
    let id = idArg || currentTemplateId;
    if (!id) {
      toast.warn("Select or enter an ID to load", { toastId: "load-empty-2" });
      return;
    }
    setLoading(true);
    pushLog("Loading template from server by ID: " + id);

    try {
      const payload = await getTemplateById(id);

      if (typeof payload === "string" && payload.trim().startsWith("<")) {
        pushLog("Server returned HTML instead of JSON.");
        toast.error("Server returned HTML. Check backend/proxy.", {
          toastId: "backend-html",
        });
        setLoading(false);
        return;
      }

      const tpl = payload?.template ?? payload;
      if (!tpl) {
        pushLog("Server returned no template");
        toast.error("Template not found in server response.", {
          toastId: "server-no-template",
        });
        setLoading(false);
        return;
      }

      await handleLoadTemplate(tpl);
      setCurrentTemplateId(id);
      toast.info("Loaded published template: " + id, {
        toastId: `loaded-${id}`,
      });
      pushLog("Loaded template from server id=" + id);
    } catch (err) {
      pushLog("Failed to fetch template: " + String(err));
      console.error(err);
      toast.error("Failed to fetch template: " + (err.message || err), {
        toastId: "load-failed-2",
      });
    } finally {
      setLoading(false);
    }
  }

  // load on route param change
  useEffect(() => {
    if (templateId && templateId !== "new") {
      loadTemplateFromServerById(templateId).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templateId]);

  // ------------------------------------------------------------------
  // Publish (with duplicate-id protection in NEW mode)
  // ------------------------------------------------------------------

  async function handlePublish() {
    setLoading(true);
    try {
      // 1) best-effort: ask editor if it has validation errors
      if (visualRef.current) {
        const ed = visualRef.current;

        const tryErrors = async (name) => {
          try {
            if (typeof ed[name] === "function") {
              const res = await ed[name]();
              return res;
            }
            if (ed.api && typeof ed.api[name] === "function") {
              const res = await ed.api[name]();
              return res;
            }
          } catch (e) {
            pushLog(`Editor error API ${name} failed: ${String(e)}`);
          }
          return null;
        };

        const candidates = ["getErrors", "getValidationErrors", "getIssues"];
        for (const n of candidates) {
          // eslint-disable-next-line no-await-in-loop
          const errs = await tryErrors(n);
          if (errs && (Array.isArray(errs) ? errs.length : true)) {
            toast.error("Fix errors in the editor before publishing.");
            setLoading(false);
            return;
          }
        }
      }

      // 2) export JSON
      const exported = await getEditorJson();
      if (!exported || typeof exported !== "object") {
        throw new Error("No data exported from editor");
      }

      // 3) minimal structural validation
      if (
        !exported.card ||
        !Array.isArray(exported.card.states) ||
        !exported.card.states.length
      ) {
        throw new Error("Template is missing `card.states`.");
      }

      if (!exported.card) {
        exported.card = { log_id: "", states: [] };
      }

      // 4) figure out requested id (what user "wants" it to be)
      let requestedId =
        (currentTemplateId &&
          currentTemplateId !== "new" &&
          String(currentTemplateId).trim()) ||
        "";

      if (!requestedId || requestedId === "new") {
        if (exported.card.log_id && exported.card.log_id !== "untitled") {
          requestedId = String(exported.card.log_id).trim();
        }
      }

      if (!requestedId || requestedId === "untitled") {
        requestedId = `template_${Date.now()}`;
      }

      // Build set of existing ids from templatesList (supports string or object)
      const existingIds = new Set(
        Array.isArray(templatesList)
          ? templatesList
              .map((t) =>
                typeof t === "string" ? t : t?.id || t?.value || t?.name || ""
              )
              .filter(Boolean)
          : []
      );

      // 5) In NEW mode, block if id already exists
      if (isCreateMode && existingIds.has(requestedId)) {
        toast.error(
          `Template id "${requestedId}" already exists. Choose a different id or open it from the list.`,
          { toastId: "duplicate-id" }
        );
        setLoading(false);
        return;
      }

      let finalId;
      if (isCreateMode) {
        finalId = requestedId;
      } else {
        // edit mode: prefer the route id / currently selected id
        const cleanCurrentId =
          currentTemplateId && currentTemplateId !== "new"
            ? String(currentTemplateId).trim()
            : "";
        finalId = cleanCurrentId || requestedId;
      }

      // keep log_id in sync with finalId if it's untitled/empty
      if (!exported.card.log_id || exported.card.log_id === "untitled") {
        exported.card.log_id = finalId;
      }

      const wrapper = {
        id: finalId,
        template: exported,
        savedAt: new Date().toISOString(),
      };

      const saved = await saveTemplate(wrapper);

      const savedId = saved.id || finalId;
      const savedTemplate = saved.template || exported;

      setCurrentTemplateId(savedId);
      setTemplateState(savedTemplate);
      setFallbackJsonText(JSON.stringify(savedTemplate, null, 2));
      setIsDirty(false);

      pushLog(
        "Published template id: " +
          savedId +
          " (log_id=" +
          (savedTemplate.card?.log_id || "") +
          ")"
      );
      toast.success(
        isCreateMode ? `Created new template: ${savedId}` : `Updated template: ${savedId}`,
        { toastId: "publish-success" }
      );

      // After creating a new one, navigate into edit mode for that id
      if (isCreateMode) {
        try {
          navigate(`/editor/${encodeURIComponent(savedId)}`);
        } catch {
          // ignore navigation issues
        }
      }

      reloadTemplatesList().catch(() => {});
    } catch (err) {
      pushLog("Publish failed: " + String(err));
      console.error(err);
      toast.error("Publish failed: " + (err.message || err), {
        toastId: TOAST_PUBLISH_FAIL,
      });
    } finally {
      setLoading(false);
    }
  }

  // ------------------------------------------------------------------
  // Preview (draft) using message API
  // ------------------------------------------------------------------
  async function handlePreviewDraft() {
    try {
      setPreviewLoading(true);

      const tpl = await getEditorJson();
      if (!tpl || !tpl.card) {
        toast.error("No template JSON available for preview", {
          toastId: "preview-no-template",
        });
        return;
      }

      const logId = tpl.card.log_id || currentTemplateId;
      if (!logId) {
        toast.warn("Template has no log_id; preview payload may be empty", {
          toastId: "preview-no-logid",
        });
      }

      let payload = null;
      if (typeof getMessagesForTemplate === "function" && logId) {
        try {
          payload = await getMessagesForTemplate(logId);
        } catch (e) {
          pushLog("getMessagesForTemplate failed: " + String(e));
        }
      }

      if (!payload) {
        // fallback so you still see something
        payload = {
          userName: "Fallback User",
          accountStatus: "Active",
        };
      }

      setPreviewTemplate(tpl);
      setPreviewPayload(payload);
      setPreviewOpen(true);
    } catch (e) {
      pushLog("handlePreviewDraft failed: " + String(e));
      toast.error("Failed to prepare preview: " + String(e), {
        toastId: "preview-failed",
      });
    } finally {
      setPreviewLoading(false);
    }
  }

  // ------------------------------------------------------------------
  // File import (Choose file)
  // ------------------------------------------------------------------

  async function handleFileImport(file) {
    if (!file) return;
    try {
      const txt = await file.text();
      let parsed;
      try {
        parsed = JSON.parse(txt);
      } catch (e) {
        toast.error("Imported file is not valid JSON: " + e.message);
        pushLog("File import JSON parse failed: " + String(e));
        return;
      }

      const tpl = parsed.template ?? parsed; // allow wrapper or raw template
      const pretty = JSON.stringify(tpl, null, 2);

      setFallbackJsonText(pretty);
      setTemplateState(tpl);
      setIsDirty(true);

      await handleLoadTemplate(tpl);

      toast.success("Imported template from file: " + file.name);
    } catch (e) {
      pushLog("handleFileImport failed: " + String(e));
      toast.error("Failed to import file: " + String(e));
    }
  }

  // ------------------------------------------------------------------
  // Render
  // ------------------------------------------------------------------

  return (
    <Box
      sx={{
        mt: 2,
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        minHeight: "100vh",
        gap: 2,
        width: "95vw",
      }}
    >
      {/* Top controls bar */}
      <Paper sx={{ p: 2, bgcolor: "background.paper" }}>
        <Box
          sx={{
            display: "flex",
            gap: 1,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <EditorControls
            templatesList={templatesList}
            currentTemplateId={currentTemplateId}
            setCurrentTemplateId={(val) => setCurrentTemplateId(val)}
            onSelect={async (val) => {
              setCurrentTemplateId(val);
              try {
                navigate(`/editor/${encodeURIComponent(val)}`);
              } catch {}
              if (val) await loadTemplateFromServerById(val);
            }}
            onCreate={() => navigate("/editor/new")}
            onPreviewDraft={handlePreviewDraft}
            onPublish={handlePublish}
            loading={loading || listLoading || previewLoading}
          />

          {/* Right side: only "Choose file" */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, ml: "auto" }}>
            <Input
              inputProps={{ accept: "application/json" }}
              type="file"
              onChange={(ev) => {
                const f = ev.target.files && ev.target.files[0];
                if (f) handleFileImport(f);
                ev.target.value = "";
              }}
            />
          </Box>
        </Box>
      </Paper>

      {/* Middle: visual editor area fills remaining height */}
      <Paper
        sx={{
          flex: 1,
          minHeight: "100vh",
          p: 1,
          borderRadius: 2,
          bgcolor: "transparent",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <VisualEditorHostAny
          ref={visualRef}
          initialTemplate={templateState}
          onReady={(ready) => {
            setEditorReady(Boolean(ready));
            pushLog("VisualEditorHost onReady: " + Boolean(ready));
          }}
          onChange={() => {
            onEditorChange();
            // no auto-sync to fallback JSON for now
          }}
          onLog={onEditorLog}
        />

        {!editorReady && templateState && (
          <Box component="pre" sx={compactPreStyle(theme)}>
            {JSON.stringify(templateState, null, 2)}
          </Box>
        )}

        {!editorReady && (
          <Box sx={{ position: "absolute", top: 8, right: 8 }}>
            <CircularProgress size={20} />
          </Box>
        )}
      </Paper>

      {/* Bottom: logs only */}
      <Box sx={{ mt: 0 }}>
        <Paper
          sx={{
            mt: 2,
            p: 1,
            width: "100%",
            maxHeight: "32vh",
            overflow: "auto",
            bgcolor: "background.paper",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
            <Typography variant="subtitle2">Editor logs</Typography>
            <Box sx={{ flex: 1 }} />
            <Button size="small" onClick={() => setDebugLog([])}>
              Clear
            </Button>
          </Box>

          <Divider sx={{ mb: 1 }} />
          <Box
            component="pre"
            sx={{
              fontSize: 11,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              fontFamily: compactPreStyle(theme).fontFamily,
            }}
          >
            {debugLog.length ? debugLog.slice().reverse().join("\n") : "No logs yet"}
          </Box>
        </Paper>
      </Box>

      {/* Preview dialog */}
      <PreviewDialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Template Preview"
      >
        <TemplatePreview
          template={previewTemplate}
          previewPayload={previewPayload}
        />
      </PreviewDialog>
    </Box>
  );
}