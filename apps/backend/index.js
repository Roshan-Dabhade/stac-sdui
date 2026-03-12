// app/backend/index.js
const express = require('express');
console.log('🔥 BACKEND FILE LOADED:', __filename);

const fs = require('fs');
const path = require('path');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(express.json()); // for parsing application/json

/* -------------------------
   helper: safe filename
   ------------------------- */
function safeName(id) {
  try {
    const s = String(id || '');
    return s.replace(/[^a-zA-Z0-9-_]/g, '_');
  } catch (e) {
    return 'unknown_id';
  }
}

/* -------------------------
   storage folders
   ------------------------- */
const STORE_DIR = path.join(__dirname, 'templates');
if (!fs.existsSync(STORE_DIR)) fs.mkdirSync(STORE_DIR);

const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);

/* -------------------------
   1) TEMPLATES API
   ------------------------- */


 // GET /api/templates/by-name/:name
app.get('/api/templates/by-name/:name', (req, res) => {
  const name = req.params.name;
  const filePath = path.join(STORE_DIR, `${safeName(name)}.json`);
  console.log("=====>",name, filePath)
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Template not found' });
  }

  try {
    const json = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return res.json(json);
  } catch (err) {
    console.error('Invalid template JSON', err);
    return res.status(500).json({ error: 'Invalid template JSON' });
  }
});  

// GET /api/ui-data/:id
app.get('/api/ui-data/:id', (req, res) => {
  const id = req.params.id;
  const key = req.query.key;
  const file = safeName(id) + '.json';
  const filePath = path.join(DATA_DIR, file);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Message not found' });
  }

  try {
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

    // 🔹 If key is provided, resolve data[key]
    if (key) {
      const entry = data[key];
      return res.json({
        payload: {
          items: entry?.items ?? []
        }
      });
    }

    // 🔹 If no key, return full payload
    return res.json(data);

  } catch (err) {
    console.error('Failed to read message', err);
    return res.status(500).json({ error: 'Failed to read message' });
  }
});


















// Below apis are not in use












// POST /api/templates
app.post('/api/templates', (req, res) => {
  const { templetName, template } = req.body;

  if (!templetName || !template) {
    return res.status(400).json({ error: 'Both id and template are required' });
  }

  const id = uuidv4();
  const file = safeName(id) + '.json';
  const filePath = path.join(STORE_DIR, file);

  const payload = {
    id,
    templetName,
    template,
    savedAt: new Date().toISOString(),
  };

  try {
    fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), 'utf8');
    return res.json({ ok: true, id, templetName });
  } catch (error) {
    console.error('Failed to save template', error);
    return res.status(500).json({ error: 'Failed to save template' });
  }
});

// GET /api/templates
app.get('/api/templates', (req, res) => {
  try {
    const files = fs.readdirSync(STORE_DIR).filter(f => f.endsWith('.json'));
    const templates = {};

    files.forEach(file => {
      const filePath = path.join(STORE_DIR, file);
      try {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        templates[data.id] = data.template;
      } catch (err) {
        console.warn('Skipping invalid template file:', file, err.message);
      }
    });

    return res.json({
      version: Date.now().toString(),
      templates,
    });
  } catch (err) {
    console.error('Failed to list templates', err);
    return res.status(500).json({ error: 'Failed to list templates' });
  }
});

// GET /api/templates/:id
app.get('/api/templates/:id', (req, res) => {
  const id = req.params.id;
  const fileName = safeName(id) + '.json';
  const filePath = path.join(STORE_DIR, fileName);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Template not found' });
  }

  try {
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return res.json(data);
  } catch (error) {
    console.error('Failed to read template', error);
    return res.status(500).json({ error: 'Failed to read template' });
  }
});

// PUT /api/templates/:id
app.put('/api/templates/:id', (req, res) => {
  const id = req.params.id;
  const { template } = req.body;
  if (!template) return res.status(400).json({ error: 'template required' });
  const file = safeName(id) + '.json';
  const filePath = path.join(STORE_DIR, file);
  const payload = { id, template, savedAt: new Date().toISOString() };
  try {
    fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), 'utf8');
    return res.json({ ok: true, id });
  } catch (err) {
    console.error('Failed to save template', err);
    return res.status(500).json({ error: 'Failed to save template' });
  }
});

/* -------------------------
   2) MESSAGES API
   ------------------------- */

// POST /api/messages
app.post('/api/messages', (req, res) => {
  const { id, templateId, payload } = req.body;
  if (!templateId || typeof payload !== 'object' || payload === null) {
    return res.status(400).json({ error: 'templateId and payload (object) are required' });
  }

  const messageId = id && String(id).trim() ? String(id).trim() : `msg_${Date.now()}`;
  const file = safeName(messageId) + '.json';
  const filePath = path.join(DATA_DIR, file);
  const data = {
    id: messageId,
    templateId,
    payload,
    timestamp: new Date().toISOString(),
  };

  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    return res.json({ ok: true, id: messageId });
  } catch (err) {
    console.error('Failed to save message', err);
    return res.status(500).json({ error: 'Failed to save message' });
  }
});

// GET /api/messages
app.get('/api/messages', (req, res) => {
  try {
    const files = fs.readdirSync(DATA_DIR).filter(f => f.endsWith('.json'));
    const messages = files.map(file => {
      try {
        const d = JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8'));
        return d;
      } catch (e) {
        return null;
      }
    }).filter(Boolean);

    const { templateId } = req.query;
    const filtered = templateId ? messages.filter(m => m.templateId === templateId) : messages;
    return res.json(filtered);
  } catch (err) {
    console.error('Failed to list messages', err);
    return res.status(500).json({ error: 'Failed to list messages' });
  }
});


// PUT /api/messages/:id
app.put('/api/messages/:id', (req, res) => {
  const id = req.params.id;
  const { payload, templateId } = req.body;
  const file = safeName(id) + '.json';
  const filePath = path.join(DATA_DIR, file);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'Message not found' });
  try {
    const existing = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const updated = {
      ...existing,
      payload: payload !== undefined ? payload : existing.payload,
      templateId: templateId || existing.templateId,
      updatedAt: new Date().toISOString(),
    };
    fs.writeFileSync(filePath, JSON.stringify(updated, null, 2), 'utf8');
    return res.json({ ok: true, id });
  } catch (err) {
    console.error('Failed to update message', err);
    return res.status(500).json({ error: 'Failed to update message' });
  }
});

// DELETE /api/messages/:id
app.delete('/api/messages/:id', (req, res) => {
  const id = req.params.id;
  const file = safeName(id) + '.json';
  const filePath = path.join(DATA_DIR, file);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'Message not found' });
  try {
    fs.unlinkSync(filePath);
    return res.json({ ok: true });
  } catch (err) {
    console.error('Failed to delete message', err);
    return res.status(500).json({ error: 'Failed to delete message' });
  }
});

/* -------------------------
   2.1) GENERIC RUNTIME DATA API (FILE-BASED)
   ------------------------- */

const RUN_DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);

app.get('/api/runtime-data', (req, res) => {
  console.log('🔥 HIT /api/runtime-data');
  console.log('👉 RAW query:', req.query);

  const { type, key } = req.query;

  if (!type || !key) {
    return res.status(400).json({
      error: 'type and key are required',
    });
  }

  const filePath = path.join(DATA_DIR, `${safeName(type)}.json`);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({
      error: `Data file not found for type: ${type}`,
    });
  }

  try {
    const fileData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const entry = fileData[key];

    const enrichedItems = (entry?.items ?? []).map(item => {
      const hasStockField = Object.prototype.hasOwnProperty.call(item, 'availableStock');
      const stockValue = Number(item.availableStock);

      const isValidStock =
        hasStockField &&
        !Number.isNaN(stockValue);

      const inStock = isValidStock && stockValue > 0;

      let backgroundColor;
      let availableColor;

      if (!isValidStock || stockValue === 0) {
        // ❌ Out of stock
        backgroundColor = '#e3caca';
        availableColor = '#D32F2F';
      } else if (stockValue <= 10) {
        // ⚠️ Low stock
        backgroundColor = '#e3e1ca';
        availableColor = '#D32F2F';
      } else {
        // ✅ Good stock
        backgroundColor = '#cae3cd';
        availableColor = '#2b9404';
      }

      return {
        ...item,
        status: {
          value: inStock ? 'In stock' : 'Out of stock',
          color: inStock ? '#2b9404' : '#D32F2F',
          backgroundColor,
          availableColor
        }
      };
    });



    return res.json({
      payload: {
        items: enrichedItems,
      },
    });
  } catch (err) {
    console.error('💥 Failed to read runtime data', err);
    return res.status(500).json({
      error: 'Invalid runtime data file',
    });
  }
});


/* -------------------------
   3) STATIC ASSETS - React and Flutter
   ------------------------- */

/**
 * Expected layout after build + copy:
 * app/backend/public/react    -> contains React build (index.html, assets...)
 * app/backend/public/flutter  -> contains Flutter build (index.html, assets...)
 *
 * - React will be served at /  (root)
 * - Flutter will be served at /flutter
 * - Both have SPA fallbacks for client-side routing
 *
 * Make sure you copy the builds into these folders (see repo scripts / Makefile).
 */

const PUBLIC_DIR = path.join(__dirname, 'public');

// Serve React (root) if present
const REACT_STATIC = path.join(PUBLIC_DIR, 'react');
if (fs.existsSync(REACT_STATIC)) {
  app.use(express.static(REACT_STATIC));

  // Fallback for React SPA: serve index.html for non-API paths that start with '/'
  app.get('/', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(REACT_STATIC, 'index.html'));
  });

  // Also fallback for deep links under root (so refresh works)
  app.get('*', (req, res, next) => {
    // keep API routes intact and allow flutter route pass-through
    if (req.path.startsWith('/api/') || req.path.startsWith('/flutter')) return next();
    // if request maps to an existing static file served above, that file is returned automatically
    res.sendFile(path.join(REACT_STATIC, 'index.html'));
  });
}

// Serve Flutter under /flutter if present
const FLUTTER_STATIC = path.join(PUBLIC_DIR, 'flutter');
if (fs.existsSync(FLUTTER_STATIC)) {
  // serve all static assets under /flutter
  app.use('/flutter', express.static(FLUTTER_STATIC));

  // SPA fallback for flutter app (important for deep links)
  app.get('/flutter/*', (req, res, next) => {
    // ensure API routes are still handled by API endpoints
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(FLUTTER_STATIC, 'index.html'));
  });
}
// // GET /api/templates/by-name/:name
// app.get('/api/templates/by-name/:name', (req, res) => {
//   const name = req.params.name;
//   const { model } = req.query;

//   const filePath = path.join(STORE_DIR, `${safeName(name)}.json`);

//   if (!fs.existsSync(filePath)) {
//     return res.status(404).json({ error: 'Template not found' });
//   }

//   try {
//     const json = JSON.parse(fs.readFileSync(filePath, 'utf8'));


//     return res.json(json);
//   } catch (err) {
//     console.error('Invalid template JSON', err);
//     return res.status(500).json({ error: 'Invalid template JSON' });
//   }
// });





/* -------------------------
   START SERVER
   ------------------------- */
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Backend running at http://10.0.2.2:${PORT}`);
});
