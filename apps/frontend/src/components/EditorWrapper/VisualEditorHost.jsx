// src/components/EditorWrapper/VisualEditorHost.jsx
// @ts-nocheck
import React, { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import ReactDOM from "react-dom/client";
import PropTypes from "prop-types";

// Editor CSS import (only here)
import "@divkitframework/visual-editor/dist/divkit-editor.css";

/**
 * @typedef VisualEditorHostProps
 * @property {any} [initialTemplate]
 * @property {(ready: boolean) => void} [onReady]
 * @property {() => void} [onChange]
 * @property {(m: any) => void} [onLog]
 */

/**
 * VisualEditorHost
 *
 * Exposes on ref:
 *   getJson()
 *   load(templateObj)
 *   destroy()
 *   isReady()
 *   loadSample()
 */
const VisualEditorHost = forwardRef(
  /**
   * @param {VisualEditorHostProps} props
   * @param {React.Ref<any>} ref
   */
  (props, ref) => {
    const { initialTemplate = null, onReady = () => {}, onChange = () => {}, onLog = () => {} } =
      props;

    const containerRef = useRef(null);
    const instanceRef = useRef(null);
    const readyRef = useRef(false);

    // The actual DivKit editor factory: DivProEditor (with .init)
    const editorFactoryRef = useRef(null);

    // If load(template) is called before the editor is ready, we stash it here
    const pendingTemplateRef = useRef(null);

    const pushLog = (m) => {
      try {
        onLog(String(m));
      } catch (e) {
        // ignore
      }
    };

    /**
     * Destroy current instance if possible.
     */
    const destroyInstance = () => {
      const ed = instanceRef.current;
      if (!ed) return;

      try {
        if (typeof ed.destroy === "function") {
          ed.destroy();
          pushLog("VisualEditorHost: called instance.destroy()");
        } else if (ed.__root && typeof ed.__root.unmount === "function") {
          ed.__root.unmount();
          pushLog("VisualEditorHost: unmounted React root");
        }
      } catch (e) {
        pushLog("VisualEditorHost: error during destroyInstance: " + String(e));
      } finally {
        instanceRef.current = null;
        readyRef.current = false;
        onReady(false);
      }
    };

    /**
     * Create a new DivKit editor instance with given template.
     * Uses editorFactoryRef.current.init(...)
     */
    const createInstance = async (templateObj) => {
      if (!containerRef.current) {
        pushLog("VisualEditorHost: createInstance aborted - containerRef not ready");
        return;
      }
      if (!editorFactoryRef.current) {
        pushLog("VisualEditorHost: createInstance aborted - editorFactoryRef not ready");
        return;
      }

      // small tick to let layout settle
      await new Promise((r) => setTimeout(r, 10));

      // destroy previous editor if any
      destroyInstance();

      const initialValueObject =
        templateObj ||
        {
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

      const valueToPass =
        typeof initialValueObject === "string"
          ? initialValueObject
          : JSON.stringify(initialValueObject);

      pushLog("VisualEditorHost: calling DivProEditor.init(...) with value");
      const DivProEditor = editorFactoryRef.current;
      const instance = DivProEditor.init({
        renderTo: containerRef.current,
        value: valueToPass,
      });

      instanceRef.current = instance;

      // attach change listener if possible
      try {
        if (typeof instance.on === "function") {
          instance.on("change", onChange);
        } else if (typeof instance.addEventListener === "function") {
          instance.addEventListener("change", onChange);
        } else if (instance.api && typeof instance.api.on === "function") {
          instance.api.on("change", onChange);
        }
      } catch (e) {
        pushLog("VisualEditorHost: attaching change listener threw: " + String(e));
      }

      readyRef.current = true;
      onReady(true);
      pushLog("VisualEditorHost: editor initialized / re-initialized");
    };

    useImperativeHandle(
      ref,
      () => ({
        async getJson() {
          const ed = instanceRef.current;
          if (!ed) return null;

          const tryCall = async (name) => {
            try {
              if (typeof ed[name] === "function") {
                const r = ed[name]();
                return r instanceof Promise ? await r : r;
              }
              if (ed.api && typeof ed.api[name] === "function") {
                const r = ed.api[name]();
                return r instanceof Promise ? await r : r;
              }
            } catch (e) {
              pushLog(`VisualEditorHost: ${name} threw: ${String(e)}`);
            }
            return null;
          };

          const candidates = ["export", "getSchema", "getJson", "getValue", "toJson", "serialize", "save"];
          for (const n of candidates) {
            const val = await tryCall(n);
            if (typeof val !== "undefined" && val !== null) {
              if (typeof val === "string") {
                try {
                  return JSON.parse(val);
                } catch {
                  return val;
                }
              }
              return val;
            }
          }

          if (ed.value) {
            try {
              return typeof ed.value === "string" ? JSON.parse(ed.value) : ed.value;
            } catch {
              return ed.value;
            }
          }
          if (ed.data) return ed.data;
          if (ed.template) return ed.template;
          return null;
        },

        /**
         * Load a new template into the editor.
         * If the underlying instance has no load/import API,
         * or editorFactoryRef isn't ready yet, we either:
         *   - queue it (if factory not ready), or
         *   - re-initialize via createInstance(templateObj).
         */
        async load(templateObj) {
          // If editor factory hasn't loaded yet, queue this template
          if (!editorFactoryRef.current) {
            pendingTemplateRef.current = templateObj;
            pushLog(
              "VisualEditorHost: load() called before editor factory ready, queuing template"
            );
            return;
          }

          const ed = instanceRef.current;

          if (!ed) {
            pushLog("VisualEditorHost: load() called but no instance; creating new instance");
            await createInstance(templateObj);
            return;
          }

          let loaded = false;

          const tryCall = async (name) => {
            try {
              if (typeof ed[name] === "function") {
                const r = ed[name](templateObj);
                await (r instanceof Promise ? r : Promise.resolve(r));
                pushLog(`VisualEditorHost: loaded template via ${name}()`);
                return true;
              }
              if (ed.api && typeof ed.api[name] === "function") {
                const r = ed.api[name](templateObj);
                await (r instanceof Promise ? r : Promise.resolve(r));
                pushLog(`VisualEditorHost: loaded template via ed.api.${name}()`);
                return true;
              }
            } catch (e) {
              pushLog(`VisualEditorHost: ${name} failed: ${String(e)}`);
            }
            return false;
          };

          const candidates = ["load", "import", "setValue", "setJson", "setSchema"];
          for (const n of candidates) {
            // eslint-disable-next-line no-await-in-loop
            if (await tryCall(n)) {
              loaded = true;
              break;
            }
          }

          if (!loaded) {
            // Fall back to full re-init using factory
            pushLog(
              "VisualEditorHost: no load/import API found on instance; re-initializing editor with new template"
            );
            await createInstance(templateObj);
            loaded = true;
          }

          if (!loaded) {
            pushLog("VisualEditorHost: load() finished but template was not applied");
          }
        },

        destroy() {
          destroyInstance();
        },

        isReady() {
          return Boolean(readyRef.current);
        },

        async loadSample() {
          const sample = {
            card: {
              log_id: "sample_visible_card",
              states: [
                {
                  state_id: 0,
                  div: {
                    type: "container",
                    items: [
                      {
                        type: "image",
                        image_url: "https://via.placeholder.com/300x180.png?text=Sample",
                        width: { type: "match_parent" },
                        height: { type: "fixed", value: 180 },
                        border: { corner_radius: 8 },
                      },
                      {
                        type: "text",
                        text: "Sample title",
                        font_size: 16,
                        margins: { top: 12 },
                      },
                      {
                        type: "text",
                        text: "This is a visible sample card.",
                        font_size: 13,
                      },
                    ],
                    paddings: { left: 16, right: 16, top: 16, bottom: 16 },
                    background: "#fafafa",
                    border: { corner_radius: 12 },
                  },
                },
              ],
            },
            templates: {},
          };

          await createInstance(sample);
        },
      }),
      [] // stable identity
    );

    useEffect(() => {
      let cancelled = false;

      async function init() {
        if (!containerRef.current) {
          pushLog("VisualEditorHost: containerRef not ready");
          return;
        }

        // small tick to let browser apply layout (avoids some rendering races)
        await new Promise((r) => setTimeout(r, 20));

        pushLog("VisualEditorHost: importing @divkitframework/visual-editor ...");
        const mod = await import("@divkitframework/visual-editor").catch((err) => {
          pushLog("VisualEditorHost: import failed: " + String(err));
          return null;
        });
        if (cancelled) return;

        if (!mod) {
          pushLog("VisualEditorHost: visual-editor module not present");
          onReady(false);
          return;
        }

        // Prefer DivProEditor.init(...)
        const DivProEditor =
          mod.DivProEditor ||
          (mod.default && mod.default.DivProEditor) ||
          (mod.default && mod.default.init && mod.default) ||
          mod.default ||
          null;

        if (DivProEditor && typeof DivProEditor.init === "function") {
          editorFactoryRef.current = DivProEditor;
          pushLog("VisualEditorHost: using DivProEditor.init(...) API");

          try {
            // If a template was queued by load() before factory was ready, use that.
            const initialToUse =
              pendingTemplateRef.current || initialTemplate || null;
            pendingTemplateRef.current = null;

            await createInstance(initialToUse);
            return;
          } catch (err) {
            pushLog("VisualEditorHost: DivProEditor.init() failed: " + String(err));
          }
        } else {
          pushLog(
            "VisualEditorHost: DivProEditor.init not found on module; cannot initialize Pro editor"
          );
        }

        // Fallback: try to treat export as a React component (best-effort)
        const candidates = [mod.default, mod.VisualEditor, mod.VisualEditorComponent, mod.DivPro, mod];
        const EditorExport = candidates.find((x) => x !== undefined && x !== null) || null;

        if (!EditorExport) {
          pushLog("VisualEditorHost: no usable editor export found");
          onReady(false);
          return;
        }

        const exportName = (EditorExport && EditorExport.name) || "";
        if (typeof EditorExport === "function" && exportName && /^[A-Z]/.test(exportName[0])) {
          try {
            const root = ReactDOM.createRoot(containerRef.current);
            root.render(<EditorExport initialData={initialTemplate || null} />);
            instanceRef.current = { __root: root, __component: true };
            readyRef.current = false;
            onReady(false);
            pushLog("VisualEditorHost: mounted editor as React component (no external API).");
            return;
          } catch (e) {
            pushLog("VisualEditorHost: React mount failed: " + String(e));
          }
        }

        pushLog("VisualEditorHost: fallback instantiation failed; editor not ready");
        onReady(false);
      }

      init();

      return () => {
        cancelled = true;
        destroyInstance();
      };
    }, []); // run once on mount

    return (
      <div
        ref={containerRef}
        style={{
          width: "100%",
          height: "100%",
          minHeight: 360,
          boxSizing: "border-box",
          position: "relative",
          overflow: "visible",
        }}
      />
    );
  }
);

VisualEditorHost.propTypes = {
  initialTemplate: PropTypes.any,
  onReady: PropTypes.func,
  onChange: PropTypes.func,
  onLog: PropTypes.func,
};

export default VisualEditorHost;