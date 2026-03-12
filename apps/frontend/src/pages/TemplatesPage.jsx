// src/pages/TemplatesPage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import api from "../services/api";
import { toast } from "react-toastify";

import {
  Container,
  Box,
  Typography,
  Button,
  TextField,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Stack,
  Link,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import AddIcon from "@mui/icons-material/Add";

export default function TemplatesPage() {
  const [templates, setTemplates] = useState({});
  const [loading, setLoading] = useState(false);
  const [loadId, setLoadId] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const res = await api.get("/api/templates");
        if (!mounted) return;
        const templatesObj = res.data?.templates ?? {};
        setTemplates(templatesObj);
      } catch (e) {
        console.error("Failed to fetch templates", e);
        if (mounted) setTemplates({});
        toast.error("Failed to fetch templates from backend", { toastId: "templates-fetch-error" });
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const onEdit = (id) => navigate(`/editor/${encodeURIComponent(id)}`);
  const onCreate = () => navigate("/editor/new");

  const handleLoadById = async () => {
    const id = (loadId || "").trim();
    if (!id) {
      toast.warn("Enter template id to load", { toastId: "load-empty" });
      return;
    }

    try {
      const res = await api.get(`/api/templates/${encodeURIComponent(id)}`);
      const payload = res.data;
      if (!payload || (!payload.template && !payload.div)) {
        toast.error("Template found but invalid format", { toastId: "load-invalid-format" });
        return;
      }
      navigate(`/editor/${encodeURIComponent(id)}`);
    } catch (err) {
      console.error("Load by id failed", err);
      if (err.response && err.response.status === 404) {
        toast.error(`Template "${id}" does not exist`, { toastId: `load-404-${id}` });
      } else {
        toast.error("Failed to verify template id. Check backend.", { toastId: "load-failed" });
      }
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
        <Typography variant="h5" component="h1">Templates</Typography>
        <Button variant="contained" startIcon={<AddIcon />} color="success" onClick={onCreate}>
          Create New
        </Button>
        <Box sx={{ flex: 1 }} />
        {/* <Link
          component={RouterLink}
          to="/render/product_card_with_counter"
          underline="hover"
          sx={{ color: "primary.dark" }}
        >
          Open sample render
        </Link> */}
      </Stack>

      <Paper sx={{ p: 2, mb: 2, bgcolor: "background.paper" }}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems="center">
          <TextField
            placeholder="Load template by id (e.g. card_with_buttons)"
            value={loadId}
            onChange={(e) => setLoadId(e.target.value)}
            size="small"
            sx={{ minWidth: 320 }}
            InputProps={{ sx: { bgcolor: "transparent" } }}
          />
          <Button variant="contained" onClick={handleLoadById} color="primary">
            Load by ID
          </Button>
          <Typography variant="body2" color="text.secondary">Load by ID validates existence before opening editor.</Typography>
        </Stack>
      </Paper>

      <Paper sx={{ p: 1, bgcolor: "background.paper" }}>
        <List disablePadding>
          {Object.keys(templates).length === 0 && !loading && (
            <Box sx={{ p: 2 }}>
              <Typography color="text.secondary">No templates found. Click Create New or publish from the editor.</Typography>
            </Box>
          )}

          {Object.entries(templates).map(([id, tpl]) => (
            <ListItem key={id} sx={{ mb: 1, borderRadius: 1, bgcolor: "action.selected" }}>
              <ListItemText
                primary={<Typography sx={{ color: "text.primary", fontWeight: 600 }}>{id}</Typography>}
                // secondary={<Typography variant="caption" color="text.secondary">{`id: ${tpl?.log_id ?? tpl?.id ?? ""}`}</Typography>}
              />
              <ListItemSecondaryAction>
                <Stack direction="row" spacing={1}>
                  <Button
                    size="small"
                    variant="contained"
                    color="primary"
                    startIcon={<EditIcon />}
                    onClick={() => onEdit(id)}
                  >
                    Edit
                  </Button>
                  {/* <Button
                    size="small"
                    variant="outlined"
                    color="inherit"
                    startIcon={<VisibilityIcon />}
                    onClick={() => navigate(`/render/${encodeURIComponent(id)}`)}
                  >
                    Preview
                  </Button> */}
                </Stack>
              </ListItemSecondaryAction>
            </ListItem>
          ))}
        </List>
      </Paper>
    </Container>
  );
}