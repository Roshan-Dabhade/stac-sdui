// src/hooks/useTemplatesApi.js
import { useCallback, useEffect, useState } from "react";
import api from "../services/api";

/**
 * Normalise /api/templates list response into a flat array of IDs.
 */
function extractTemplateIds(body) {
  if (!body) return [];

  // Shape: { templates: { id1: {...}, id2: {...} } }
  if (body.templates && typeof body.templates === "object") {
    return Object.keys(body.templates);
  }

  // Shape: [{ id, template }, ...]
  if (Array.isArray(body)) {
    return body.map((t) => t && t.id).filter(Boolean);
  }

  // Fallback: treat top-level keys as IDs
  if (typeof body === "object") {
    return Object.keys(body);
  }

  return [];
}

/**
 * Hook encapsulating all template-related API calls.
 * Assumes backend works with DivKit templates:
 * { id, template: { card, templates }, savedAt }
 */
export function useTemplatesApi() {
  const [templatesList, setTemplatesList] = useState([]);
  const [listLoading, setListLoading] = useState(false);

  const reloadTemplatesList = useCallback(async () => {
    setListLoading(true);
    try {
      const res = await api.get("/api/templates");
      const ids = extractTemplateIds(res.data ?? {});
      setTemplatesList(ids);
    } catch (e) {
      console.error("Failed to fetch templates list:", e);
      setTemplatesList([]);
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    reloadTemplatesList().catch(() => {});
  }, [reloadTemplatesList]);

  const getTemplateById = useCallback(async (id) => {
    const url = `/api/templates/${encodeURIComponent(id)}`;
    const res = await api.get(url);
    return res.data;
  }, []);

  const saveTemplate = useCallback(async (wrapper) => {
    const id = wrapper.id;
    if (!id) throw new Error("saveTemplate: id is required");

    try {
      const res = await api.put(`/api/templates/${encodeURIComponent(id)}`, wrapper);
      return res.data;
    } catch (err) {
      console.warn("PUT failed, trying POST:", err);
      const res = await api.post("/api/templates", wrapper);
      return res.data;
    }
  }, []);

  const getMessagesForTemplate = useCallback(async (templateId) => {
    const res = await api.get(`/api/messages?templateId=${encodeURIComponent(templateId)}`);
    return res.data;
  }, []);

  return {
    templatesList,
    listLoading,
    reloadTemplatesList,
    getTemplateById,
    saveTemplate,
    getMessagesForTemplate,
  };
}
