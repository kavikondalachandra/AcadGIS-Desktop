/* AcadGIS-Desktop v3.0 — Interactive Canvas & GIS Studio Controller */
(() => {
  "use strict";

  const PALETTES = {
    classic: ["#a6cee3", "#1f78b4", "#b2df8a", "#33a02c", "#fb9a99", "#e31a1c", "#fdbf6f", "#ff7f00", "#cab2d6", "#6a3d9a"],
    vibrant: ["#e6194b", "#3cb44b", "#ffe119", "#4363d8", "#f58231", "#911eb4", "#42d4f4", "#f032e6", "#bfef45", "#469990"],
    pastel: ["#fbb4ae", "#b3cde3", "#ccebc5", "#decbe4", "#fed9a6", "#ffffcc", "#e5d8bd", "#fddaec", "#cfe2f3", "#d9ead3"],
    earth: ["#005824", "#238b45", "#41ab5d", "#74c476", "#a1d99b", "#8c6d31", "#bf812d", "#dfc27d", "#543005", "#6b8e23"],
    ocean: ["#08306b", "#08519c", "#2171b5", "#4292c6", "#6baed6", "#9ecae1", "#c6dbef", "#02818a", "#016c59", "#3690c0"],
    magma: ["#180f3d", "#440f76", "#721f81", "#9e2f7f", "#cd4071", "#f1605d", "#fd9668", "#fec98d", "#fcfdbf", "#3b0f70"],
    viridis: ["#440154", "#482878", "#3e4989", "#31688e", "#26828e", "#1f9e89", "#35b779", "#6ece58", "#b5de2b", "#fde725"],
    slate: ["#252525", "#404040", "#525252", "#636363", "#737373", "#969696", "#bdbdbd", "#d9d9d9", "#454f54", "#5d6d7e"],
  };

  const PALETTE_LABELS = {
    classic: "Classic",
    vibrant: "Vibrant",
    pastel: "Pastel Soft",
    earth: "Earth/Nature",
    ocean: "Deep Ocean",
    magma: "Magma (GIS)",
    viridis: "Viridis (GIS)",
    slate: "Professional Slate",
  };

  const TEMPLATES = {
    single: { w: 900, h: 600, frames: [{ x: 40, y: 36, w: 820, h: 528 }] },
    two: { w: 900, h: 500, frames: [{ x: 28, y: 30, w: 360, h: 440 }, { x: 416, y: 30, w: 456, h: 440 }] },
    cascade: {
      w: 960,
      h: 560,
      frames: [
        { x: 26, y: 28, w: 350, h: 244 },
        { x: 26, y: 288, w: 350, h: 244 },
        { x: 404, y: 28, w: 530, h: 504 },
      ],
    },
    series: {
      w: 1060,
      h: 500,
      frames: [
        { x: 24, y: 34, w: 318, h: 432 },
        { x: 371, y: 34, w: 318, h: 432 },
        { x: 718, y: 34, w: 318, h: 432 },
      ],
    },
    grid: {
      w: 940,
      h: 740,
      frames: [
        { x: 28, y: 26, w: 428, h: 332 },
        { x: 484, y: 26, w: 428, h: 332 },
        { x: 28, y: 382, w: 428, h: 332 },
        { x: 484, y: 382, w: 428, h: 332 },
      ],
    },
  };

  function defaultFrameStyle(idx) {
    return {
      zoom: 0,
      padding: 20,
      waterBodies: false,
      waterBodyColor: "#a8d8ea",
      waterways: false,
      waterwaysSource: "ne",
      riverColor: "#3b82f6",
      riverWeight: 1.0,
      riverOpacity: 1.0,
      subregions: false,
      subBorderColor: "#555555",
      subBorderWeight: 1.0,
      regLabels: false,
      regLabelColor: "#222222",
      regLabelSize: 8,
      regionFills: false,
      fillOpacity: 0.35,
      palette: idx === 0 ? "classic" : "pastel",
      clipToArea: false,
      terrain: false,
      terrainStyle: "hillshade",
      terrainOpacity: 0.75,
      landcover: false,
      landcoverOpacity: 0.85,
      ndvi: false,
      ndviOpacity: 0.85,
      roads: false,
      roadColor: "#6b4f3a",
      roadOpacity: 0.9,
      includeMediumRoads: false,
      cities: false,
      maxCities: 10,
      citySize: 3,
      cityNames: true,
      cityLabelSize: 8,
      cityColor: "#222222",
      basemap: "none",
      mainBoundColor: "#222222",
      mainBoundWidth: 2,
      mainFillColor: "#f0f0f0",
      mainFillOpacity: 0.4,
      highlightColor: "#e63946",
      borderStyle: "solid",
      borderColor: "#2a2a2a",
      borderWidth: 1.5,
      gridLines: false,
      gridDensity: "auto",
      gridColor: "#888888",
      gridOpacity: 0.6,
      gridLabelSize: 7,
      gridLabelPad: 4,
      gridBold: false,
      gridRotX: false,
      gridRotY: false,
      gridSides: { top: true, bot: true, lef: true, rig: true },
      legendOn: false,
      legendFontSize: 8,
      legendBorderColor: "#999999",
      legendBorderWidth: 0.7,
      legendPos: { x: 14, y: 26 },
      legendItems: [
        { color: "#e63946", label: "Study Area" },
        { color: "#3b82f6", label: "Waterways" },
      ],
      centroidsOn: false,
      dotSize: 4,
      dotOpacity: 0.9,
      dotMode: "fixed",
      dotFixedColor: "#e63946",
      northArrowOn: true,
      northStyle: "classic",
      northColor: "#1b4332",
      northSize: 1.5,
      northPos: null,
      scaleBarOn: true,
      scaleStyle: "simple",
      scaleColor: "#444444",
      scaleScaler: 1.0,
      scalePos: null,
      titleOn: true,
      titleText: "",
      customRasters: [],
      customVectors: [],
      rasterDataUrl: null,
      vectorOverlays: {},
    };
  }

  const state = {
    metadata: null,
    countries: [],
    template: "two",
    location: {
      country: "",
      level1: "",
      level2: "",
      level3: "",
      levelLabels: ["State / Province", "District (optional)", "Sub-district / City"],
    },
    adminData: {
      adm0: null,
      adm1: null,
      adm2: null,
      adm3: null,
    },
    canvas: {
      width: 900,
      height: 500,
      bg: "#ffffff",
      connectors: true,
      connectorColor: "#333333",
      stableMode: false,
      rulers: false,
      rulerUnits: "px",
      grid: false,
      gridColor: "#e5e5e5",
      gridOpacity: 0.5,
      embedCitation: false,
    },
    activeFrame: 0,
    frames: [],
    userPoints: null,
    annotations: [],
    undoStack: [],
    redoStack: [],
    selectedTarget: { type: "frame", index: 0 }, // {type:'frame'|'ann', index}
    tool: "select",
    toolOpts: {
      color: "#333333",
      fillColor: "#ffffff",
      fillOn: false,
      width: 1.5,
      iconKind: "pin",
      textSize: 12,
      textFont: "sans-serif",
    },
    exportFmt: "png",
    exportQuality: "high",
    auth: {
      authenticated: false,
      mode: "guest",
      user: null,
    },
  };

  function initFramesForTemplate(tplKey, preserveStyles = true) {
    const tpl = TEMPLATES[tplKey];
    state.template = tplKey;
    state.canvas.width = tpl.w;
    state.canvas.height = tpl.h;
    const prev = state.frames;
    const baseStyle = prev[0]?.style;
    state.frames = tpl.frames.map((rect, i) => {
      let style;
      if (preserveStyles && prev[i]) {
        style = { ...prev[i].style };
      } else {
        style = defaultFrameStyle(i);
        if (preserveStyles && baseStyle) {
          style.subregions = baseStyle.subregions;
          style.regionFills = baseStyle.regionFills;
          style.gridLines = baseStyle.gridLines;
        }
      }
      return { rect: { ...rect }, style };
    });
    if (state.activeFrame >= state.frames.length) state.activeFrame = 0;
    state.selectedTarget = { type: "frame", index: state.activeFrame };
    renderLayerTabs();
    syncCanvasInputs();
    syncRightSidebar();
  }

  // ==================== HELPERS & TOAST ====================
  const $ = (id) => document.getElementById(id);

  function showToast(msg, ms = 3200) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add("hidden"), ms);
  }

  function setLoading(on, text = "Loading...") {
    const ov = $("loadingOverlay");
    $("loadingText").textContent = text;
    ov.classList.toggle("hidden", !on);
  }

  async function apiJson(url, opts = {}) {
    const resp = await fetch(url, opts);
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || `HTTP ${resp.status}`);
    return data;
  }

  function pushUndo() {
    state.undoStack.push(JSON.stringify(state.annotations));
    if (state.undoStack.length > 50) state.undoStack.shift();
    state.redoStack = [];
    updateHistoryButtons();
  }

  function updateHistoryButtons() {
    $("btnUndo").disabled = state.undoStack.length === 0;
    $("btnRedo").disabled = state.redoStack.length === 0;
    $("btnDeleteSelected").style.display = state.selectedTarget?.type === "ann" ? "inline-flex" : "none";
  }

  // ==================== PROJECTION & DATA RESOLUTION ====================
  function getFrameData(idx) {
    const n = state.frames.length;
    const loc = state.location;
    const adm = state.adminData;
    if (!loc.country || !adm.adm1) return null;

    const filterFeatures = (fc, col, val) => {
      if (!fc || !fc.geojson) return null;
      const feats = fc.geojson.features.filter((f) => String(f.properties?.[col]) === String(val));
      const cents = (fc.centroids || []).filter((c) => String(c.name) === String(val));
      const bounds = computeGeoJsonBounds(feats);
      return {
        ...fc,
        bounds: bounds || fc.bounds,
        centroids: cents,
        geojson: { type: "FeatureCollection", features: feats },
      };
    };

    // Determine role of panel idx based on template and depth selected
    const hasL1 = Boolean(loc.level1 && adm.adm2);
    const hasL2 = Boolean(loc.level2);
    const hasAdm3 = Boolean(adm.adm3 && adm.adm3.geojson?.features?.length);
    const hasL3 = Boolean(loc.level3 && hasAdm3);

    if (state.template === "single") {
      if (hasL2 && hasL3) return { primary: filterFeatures(adm.adm3, adm.adm3.nameColumn, loc.level3), context: adm.adm3, highlight: loc.level3, title: `${loc.level3}, ${loc.level2}` };
      if (hasL2 && hasAdm3) return { primary: adm.adm3, context: adm.adm3, highlight: null, title: `${loc.level2}, ${loc.level1}` };
      if (hasL2 && adm.adm2) return { primary: filterFeatures(adm.adm2, adm.adm2.nameColumn, loc.level2), context: adm.adm2, highlight: loc.level2, title: `${loc.level2}, ${loc.level1}` };
      if (hasL1) return { primary: adm.adm2, context: adm.adm2, highlight: null, title: `${loc.level1}, ${loc.country}` };
      return { primary: adm.adm1, context: adm.adm1, highlight: null, title: loc.country };
    }

    if (state.template === "two") {
      if (idx === 0) {
        return {
          primary: adm.adm1,
          outline: adm.adm0,
          highlightCol: adm.adm1.nameColumn,
          highlightVal: loc.level1 || null,
          title: loc.country,
        };
      }
      // Map B: zoomed detail
      if (hasL2 && hasL3) {
        return { primary: filterFeatures(adm.adm3, adm.adm3.nameColumn, loc.level3), highlightCol: null, highlightVal: null, title: loc.level3 };
      }
      if (hasL2 && hasAdm3) {
        return { primary: adm.adm3, highlightCol: adm.adm3.nameColumn, highlightVal: loc.level3 || null, title: loc.level2 };
      }
      if (hasL2 && adm.adm2) {
        return { primary: filterFeatures(adm.adm2, adm.adm2.nameColumn, loc.level2), highlightCol: null, highlightVal: null, title: loc.level2 };
      }
      if (hasL1) {
        return { primary: adm.adm2, highlightCol: adm.adm2.nameColumn, highlightVal: loc.level2 || null, title: loc.level1 };
      }
      return { primary: adm.adm1, highlightCol: null, highlightVal: null, title: `${loc.country} (Detail)` };
    }

    // 3-panel (cascade / series) or 4-panel (grid)
    if (idx === 0) {
      return { primary: adm.adm1, outline: adm.adm0, highlightCol: adm.adm1.nameColumn, highlightVal: loc.level1 || null, title: loc.country };
    }
    if (idx === 1) {
      if (hasL1) {
        return { primary: adm.adm2, highlightCol: adm.adm2.nameColumn, highlightVal: loc.level2 || null, title: loc.level1 };
      }
      return { primary: adm.adm1, highlightCol: null, highlightVal: null, title: loc.country };
    }
    if (idx === 2) {
      if (state.template === "grid" && hasL2) {
        if (hasAdm3) {
          return { primary: adm.adm3, highlightCol: adm.adm3.nameColumn, highlightVal: loc.level3 || null, title: loc.level2 };
        }
        if (adm.adm2) {
          return { primary: filterFeatures(adm.adm2, adm.adm2.nameColumn, loc.level2), title: loc.level2 };
        }
      }
      if (hasL2 && hasL3) {
        return { primary: filterFeatures(adm.adm3, adm.adm3.nameColumn, loc.level3), title: loc.level3 };
      }
      if (hasL2 && hasAdm3) {
        return { primary: adm.adm3, highlightCol: adm.adm3.nameColumn, highlightVal: loc.level3 || null, title: loc.level2 };
      }
      if (hasL2 && adm.adm2) {
        return { primary: filterFeatures(adm.adm2, adm.adm2.nameColumn, loc.level2), title: loc.level2 };
      }
      if (hasL1) {
        return { primary: filterFeatures(adm.adm1, adm.adm1.nameColumn, loc.level1), title: `${loc.level1} Extent` };
      }
      return { primary: adm.adm1, title: `${loc.country} Focus` };
    }
    // idx === 3 (grid 4th panel)
    if (hasL3) {
      return { primary: filterFeatures(adm.adm3, adm.adm3.nameColumn, loc.level3), title: loc.level3 };
    }
    if (hasL2 && hasAdm3) {
      return { primary: adm.adm3, title: `${loc.level2} Detail` };
    }
    if (hasL2 && adm.adm2) {
      return { primary: filterFeatures(adm.adm2, adm.adm2.nameColumn, loc.level2), title: `${loc.level2} Detail` };
    }
    if (hasL1 && adm.adm2) {
      return { primary: adm.adm2, title: `${loc.level1} Detail` };
    }
    return { primary: adm.adm1, title: loc.country };
  }

  function computeGeoJsonBounds(features) {
    if (!features || !features.length) return null;
    let minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity;
    const visit = (coords) => {
      if (typeof coords[0] === "number") {
        if (coords[0] < minx) minx = coords[0];
        if (coords[0] > maxx) maxx = coords[0];
        if (coords[1] < miny) miny = coords[1];
        if (coords[1] > maxy) maxy = coords[1];
      } else {
        for (const c of coords) visit(c);
      }
    };
    for (const f of features) {
      if (f.geometry?.coordinates) visit(f.geometry.coordinates);
    }
    return Number.isFinite(minx) ? [minx, miny, maxx, maxy] : null;
  }

  function computeFrameViewport(frame, data) {
    const r = frame.rect;
    const gridExtra = frame.style.gridLines ? 12 : 0;
    const pad = Math.min(frame.style.padding + gridExtra, Math.min(r.w, r.h) * 0.35);
    const ix = r.x + pad;
    const iy = r.y + pad + (frame.style.titleOn ? 14 : 0);
    const iw = Math.max(40, r.w - pad * 2);
    const ih = Math.max(40, r.h - pad * 2 - (frame.style.titleOn ? 14 : 0));

    const bounds = data?.primary?.bounds || [-10, -10, 10, 10];
    let [minx, miny, maxx, maxy] = bounds;
    const spanX = (maxx - minx) || 1;
    const spanY = (maxy - miny) || 1;
    const cx = (minx + maxx) / 2;
    const cy = (miny + maxy) / 2;
    const zoomFac = Math.pow(1.25, frame.style.zoom || 0);
    const cosLat = Math.max(0.15, Math.cos((cy * Math.PI) / 180));

    // Fit geographic box inside (iw, ih) preserving aspect ratio
    const geoW = (spanX * cosLat) / zoomFac;
    const geoH = spanY / zoomFac;
    const scale = Math.min(iw / geoW, ih / geoH) * 0.94;
    const halfLon = iw / (2 * scale * cosLat);
    const halfLat = ih / (2 * scale);

    const vBounds = [cx - halfLon, cy - halfLat, cx + halfLon, cy + halfLat];
    const project = (lon, lat) => [
      ix + ((lon - vBounds[0]) / (vBounds[2] - vBounds[0])) * iw,
      iy + ih - ((lat - vBounds[1]) / (vBounds[3] - vBounds[1])) * ih,
    ];
    return { ix, iy, iw, ih, vBounds, cosLat, project };
  }

  function geomToSvgPath(geom, project) {
    if (!geom || !geom.coordinates) return "";
    const ringPath = (ring) => {
      let d = "";
      for (let i = 0; i < ring.length; i++) {
        const [px, py] = project(ring[i][0], ring[i][1]);
        d += (i === 0 ? "M" : "L") + px.toFixed(1) + "," + py.toFixed(1);
      }
      return d + "Z";
    };
    const linePath = (pts) => {
      let d = "";
      for (let i = 0; i < pts.length; i++) {
        const [px, py] = project(pts[i][0], pts[i][1]);
        d += (i === 0 ? "M" : "L") + px.toFixed(1) + "," + py.toFixed(1);
      }
      return d;
    };
    if (geom.type === "Polygon") return geom.coordinates.map(ringPath).join(" ");
    if (geom.type === "MultiPolygon") return geom.coordinates.map((p) => p.map(ringPath).join(" ")).join(" ");
    if (geom.type === "LineString") return linePath(geom.coordinates);
    if (geom.type === "MultiLineString") return geom.coordinates.map(linePath).join(" ");
    return "";
  }

  // ==================== BACKEND RASTER & VECTOR SYNC ====================
  const _rasterTimers = {};
  function scheduleFrameLayerSync(idx) {
    clearTimeout(_rasterTimers[idx]);
    _rasterTimers[idx] = setTimeout(() => syncFrameBackendLayers(idx), state.canvas.stableMode ? 350 : 120);
  }

  async function syncFrameBackendLayers(idx) {
    const frame = state.frames[idx];
    const data = getFrameData(idx);
    if (!frame || !data) return;
    const vp = computeFrameViewport(frame, data);
    const st = frame.style;

    const needRaster =
      (st.basemap && st.basemap !== "none") ||
      st.terrain ||
      st.landcover ||
      st.ndvi ||
      (st.customRasters && st.customRasters.length > 0);

    if (needRaster) {
      try {
        const res = await apiJson("/api/frame-raster", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bounds: vp.vBounds,
            width: Math.round(vp.iw),
            height: Math.round(vp.ih),
            basemap: st.basemap,
            terrain: st.terrain,
            terrainStyle: st.terrainStyle,
            terrainOpacity: st.terrainOpacity,
            landcover: st.landcover,
            landcoverOpacity: st.landcoverOpacity,
            ndvi: st.ndvi,
            ndviOpacity: st.ndviOpacity,
            customRasters: st.customRasters,
            clipToArea: st.clipToArea,
            country: state.location.country,
            region: state.location.level1 || null,
            level: state.location.level1 ? 1 : 0,
          }),
        });
        st.rasterDataUrl = res.imageDataUrl;
        if (res.messages?.length) showToast(res.messages[0], 4000);
      } catch (err) {
        showToast("Raster layer error: " + err.message, 4000);
      }
    } else {
      st.rasterDataUrl = null;
    }

    const needVec = st.waterBodies || st.waterways || st.roads || st.cities;
    if (needVec) {
      try {
        const vres = await apiJson("/api/frame-vectors", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bounds: vp.vBounds,
            waterBodies: st.waterBodies,
            waterways: st.waterways,
            waterwaysSource: st.waterwaysSource,
            roads: st.roads,
            includeMediumRoads: st.includeMediumRoads,
            cities: st.cities,
            maxCities: st.maxCities,
          }),
        });
        st.vectorOverlays = vres;
        if (vres.messages?.length) showToast(vres.messages[0], 4000);
      } catch (err) {
        showToast("Vector layer error: " + err.message, 4000);
      }
    } else {
      st.vectorOverlays = {};
    }

    renderCanvas();
  }

  // ==================== SVG RENDERER ====================
  const SVG_NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs = {}, children = []) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== null && v !== undefined) node.setAttribute(k, String(v));
    }
    for (const c of children) node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    return node;
  }

  function niceStep(span, target = 4) {
    const raw = span / Math.max(target, 1);
    const exp = Math.floor(Math.log10(raw || 1));
    const base = raw / Math.pow(10, exp);
    const nice = base >= 5 ? 5 : base >= 2 ? 2 : 1;
    return nice * Math.pow(10, exp);
  }

  function fmtDeg(v, axis) {
    const suf = axis === "x" ? (v >= 0 ? "E" : "W") : (v >= 0 ? "N" : "S");
    const a = Math.abs(v);
    const rounded = Math.abs(a - Math.round(a)) < 1e-6 ? Math.round(a) : Number(a.toFixed(2));
    return `${rounded}°${suf}`;
  }

  function drawNorthArrowSvg(style, cx, cy, sizeMult, color) {
    const s = 0.85 * sizeMult;
    const g = el("g", {
      transform: `translate(${cx},${cy}) scale(${s})`,
      class: "draggable-overlay",
      "data-drag": "north",
      style: "cursor:move;",
    });
    if (style === "minimal") {
      g.appendChild(el("polygon", { points: "0,-15 6,5 0,0 -6,5", fill: color }));
      g.appendChild(el("text", { x: 0, y: 18, "text-anchor": "middle", fill: color, "font-size": 10, "font-weight": "bold" }, ["N"]));
    } else if (style === "pointer") {
      g.appendChild(el("polygon", { points: "0,-18 4,0 0,18 -4,0", fill: color, stroke: "#fff", "stroke-width": 0.6 }));
      g.appendChild(el("polygon", { points: "0,-18 0,18 4,0", fill: "#000", "fill-opacity": 0.2 }));
      g.appendChild(el("text", { x: 0, y: -21, "text-anchor": "middle", fill: color, "font-size": 10, "font-weight": "bold" }, ["N"]));
    } else if (style === "rose") {
      g.appendChild(el("polygon", { points: "0,-18 4,-4 18,0 4,4 0,18 -4,4 -18,0 -4,-4", fill: color, stroke: "#fff", "stroke-width": 0.6 }));
      g.appendChild(el("polygon", { points: "0,-18 0,0 4,-4", fill: "#000", "fill-opacity": 0.22 }));
      g.appendChild(el("polygon", { points: "18,0 0,0 4,4", fill: "#000", "fill-opacity": 0.22 }));
      g.appendChild(el("text", { x: 0, y: -21, "text-anchor": "middle", fill: color, "font-size": 10, "font-weight": "bold" }, ["N"]));
    } else {
      // classic
      g.appendChild(el("polygon", { points: "0,-14 5,2 0,-2 -5,2", fill: color, stroke: "#fff", "stroke-width": 0.6 }));
      g.appendChild(el("polygon", { points: "0,-2 5,2 0,11 -5,2", fill: color, "fill-opacity": 0.6, stroke: "#fff", "stroke-width": 0.6 }));
      g.appendChild(el("text", { x: 0, y: 22, "text-anchor": "middle", fill: color, "font-size": 10, "font-weight": "bold" }, ["N"]));
    }
    return g;
  }

  function drawScaleBarSvg(style, x, y, scaler, color, vp) {
    const [minx, , maxx] = vp.vBounds;
    const kmPerDeg = 111.32 * vp.cosLat;
    const spanKm = Math.max(1, (maxx - minx) * kmPerDeg);
    const niceKm = niceStep(spanKm * 0.24, 1);
    const barW = Math.max(28, Math.min(vp.iw * 0.45, ((niceKm / kmPerDeg) / (maxx - minx)) * vp.iw * scaler));
    const lbl = niceKm >= 1 ? `${niceKm} km` : `${Math.round(niceKm * 1000)} m`;

    const g = el("g", {
      transform: `translate(${x},${y})`,
      class: "draggable-overlay",
      "data-drag": "scale",
      style: "cursor:move;",
    });
    if (style === "bar") {
      g.appendChild(el("rect", { x: 0, y: -6, width: barW, height: 6, fill: "#fff", stroke: color, "stroke-width": 1 }));
      g.appendChild(el("rect", { x: 0, y: -6, width: barW / 2, height: 6, fill: color }));
      g.appendChild(el("text", { x: barW, y: -9, "text-anchor": "end", fill: color, "font-size": 9, "font-weight": "bold", "font-family": "monospace" }, [lbl]));
    } else if (style === "stepped") {
      const segs = 4;
      const sw = barW / segs;
      for (let i = 0; i < segs; i++) {
        g.appendChild(el("rect", {
          x: i * sw,
          y: -6,
          width: sw,
          height: 6,
          fill: i % 2 === 0 ? color : "#ffffff",
          stroke: color,
          "stroke-width": 0.8,
        }));
      }
      g.appendChild(el("text", { x: 0, y: -9, "text-anchor": "middle", fill: color, "font-size": 8.5, "font-weight": "bold" }, ["0"]));
      g.appendChild(el("text", { x: barW, y: -9, "text-anchor": "middle", fill: color, "font-size": 8.5, "font-weight": "bold" }, [lbl]));
    } else {
      // simple line
      g.appendChild(el("line", { x1: 0, y1: 0, x2: barW, y2: 0, stroke: color, "stroke-width": 1.4 }));
      g.appendChild(el("line", { x1: 0, y1: 0, x2: 0, y2: -5, stroke: color, "stroke-width": 1.4 }));
      g.appendChild(el("line", { x1: barW, y1: 0, x2: barW, y2: -5, stroke: color, "stroke-width": 1.4 }));
      g.appendChild(el("text", { x: barW / 2, y: -6, "text-anchor": "middle", fill: color, "font-size": 9, "font-weight": "bold", "font-family": "monospace" }, [lbl]));
    }
    return g;
  }

  function drawIconMarker(kind, x, y, color, strokeW, fillCol) {
    const g = el("g", { transform: `translate(${x},${y})` });
    const f = fillCol || color;
    if (kind === "star") {
      g.appendChild(el("polygon", { points: "0,-10 2.9,-3.2 10,-3.1 4.4,1.3 6.2,8.5 0,4.5 -6.2,8.5 -4.4,1.3 -10,-3.1 -2.9,-3.2", fill: f, stroke: color, "stroke-width": strokeW }));
    } else if (kind === "triangle") {
      g.appendChild(el("polygon", { points: "0,-10 9,7 -9,7", fill: f, stroke: color, "stroke-width": strokeW }));
    } else if (kind === "diamond") {
      g.appendChild(el("polygon", { points: "0,-10 8,0 0,10 -8,0", fill: f, stroke: color, "stroke-width": strokeW }));
    } else if (kind === "cross") {
      g.appendChild(el("path", { d: "M-8,0 H8 M0,-8 V8", stroke: color, "stroke-width": strokeW + 1.2, "stroke-linecap": "round" }));
    } else if (kind === "flag") {
      g.appendChild(el("path", { d: "M-4,10 V-10 L9,-5 L-4,0", fill: f, stroke: color, "stroke-width": strokeW }));
    } else if (kind === "bullseye" || kind === "target") {
      g.appendChild(el("circle", { cx: 0, cy: 0, r: 9, fill: "none", stroke: color, "stroke-width": strokeW }));
      g.appendChild(el("circle", { cx: 0, cy: 0, r: 4, fill: color }));
    } else if (kind === "home") {
      g.appendChild(el("polygon", { points: "0,-10 9,-2 7,-2 7,8 -7,8 -7,-2 -9,-2", fill: f, stroke: color, "stroke-width": strokeW }));
    } else {
      // pin
      g.appendChild(el("path", { d: "M0,10 C-6,2 -7,-2 -7,-5 A7,7 0 1,1 7,-5 C7,-2 6,2 0,10 Z", fill: f, stroke: color, "stroke-width": strokeW }));
      g.appendChild(el("circle", { cx: 0, cy: -5, r: 2.5, fill: "#ffffff" }));
    }
    return g;
  }

  function renderCanvas(exportMode = false) {
    const svg = $("mapSvg");
    const W = state.canvas.width;
    const H = state.canvas.height;
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = "";

    const defs = el("defs");
    defs.appendChild(
      el("marker", { id: "acadArrow", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" }, [
        el("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "context-stroke" }),
      ])
    );
    svg.appendChild(defs);

    // Canvas Background
    svg.appendChild(el("rect", { x: 0, y: 0, width: W, height: H, fill: state.canvas.bg }));

    // Canvas Snap Grid (editor-only unless exportMode=false)
    if (!exportMode && state.canvas.grid) {
      const gg = el("g", { class: "ui-only", opacity: state.canvas.gridOpacity });
      for (let x = 25; x < W; x += 25) gg.appendChild(el("line", { x1: x, y1: 0, x2: x, y2: H, stroke: state.canvas.gridColor, "stroke-width": 0.7 }));
      for (let y = 25; y < H; y += 25) gg.appendChild(el("line", { x1: 0, y1: y, x2: W, y2: y, stroke: state.canvas.gridColor, "stroke-width": 0.7 }));
      svg.appendChild(gg);
    }

    const hasCountry = Boolean(state.location.country && state.adminData.adm1);
    const frameContexts = [];

    // Render each Map Frame
    state.frames.forEach((frame, idx) => {
      const r = frame.rect;
      const st = frame.style;
      const data = hasCountry ? getFrameData(idx) : null;
      const vp = computeFrameViewport(frame, data);
      frameContexts.push({ frame, data, vp });

      const fg = el("g", { "data-frame-idx": idx });
      const clipId = `clip-frame-${idx}`;
      defs.appendChild(el("clipPath", { id: clipId }, [el("rect", { x: vp.ix, y: vp.iy, width: vp.iw, height: vp.ih })]));

      // Frame backdrop
      fg.appendChild(el("rect", { x: r.x, y: r.y, width: r.w, height: r.h, fill: "#ffffff" }));

      if (hasCountry && data && data.primary) {
        const mapContent = el("g", { "clip-path": `url(#${clipId})` });

        // 1. Backend Raster Layer (Basemap / DEM / WorldCover / NDVI / Custom GeoTIFF)
        if (st.rasterDataUrl) {
          mapContent.appendChild(
            el("image", {
              href: st.rasterDataUrl,
              x: vp.ix,
              y: vp.iy,
              width: vp.iw,
              height: vp.ih,
              preserveAspectRatio: "none",
            })
          );
        }

        // 2. Water bodies
        if (st.waterBodies && st.vectorOverlays.waterBodies?.features) {
          for (const f of st.vectorOverlays.waterBodies.features) {
            const d = geomToSvgPath(f.geometry, vp.project);
            if (d) mapContent.appendChild(el("path", { d, fill: st.waterBodyColor, stroke: "#6aa6cf", "stroke-width": 0.4 }));
          }
        }

        // 3. Waterways
        if (st.waterways && st.vectorOverlays.waterways?.features) {
          for (const f of st.vectorOverlays.waterways.features) {
            const d = geomToSvgPath(f.geometry, vp.project);
            if (d) mapContent.appendChild(el("path", { d, fill: "none", stroke: st.riverColor, "stroke-width": st.riverWeight, "stroke-opacity": st.riverOpacity }));
          }
        }

        // 4. Coordinate Grid Lines inside viewport
        if (st.gridLines) {
          const [bx0, by0, bx1, by1] = vp.vBounds;
          const step = st.gridDensity === "auto" ? niceStep(Math.max(bx1 - bx0, by1 - by0), 4) : parseFloat(st.gridDensity);
          const xStart = Math.ceil(bx0 / step) * step;
          const yStart = Math.ceil(by0 / step) * step;
          for (let xv = xStart; xv <= bx1 + 1e-9; xv += step) {
            const [sx] = vp.project(xv, by0);
            mapContent.appendChild(el("line", { x1: sx, y1: vp.iy, x2: sx, y2: vp.iy + vp.ih, stroke: st.gridColor, "stroke-opacity": st.gridOpacity, "stroke-width": 0.6 }));
          }
          for (let yv = yStart; yv <= by1 + 1e-9; yv += step) {
            const [, sy] = vp.project(bx0, yv);
            mapContent.appendChild(el("line", { x1: vp.ix, y1: sy, x2: vp.ix + vp.iw, y2: sy, stroke: st.gridColor, "stroke-opacity": st.gridOpacity, "stroke-width": 0.6 }));
          }
        }

        // 5. Primary Polygons (Sub-regions or Main Boundary)
        const feats = data.primary.geojson?.features || [];
        const palColors = PALETTES[st.palette] || PALETTES.classic;
        const ncol = data.primary.nameColumn;

        feats.forEach((f, fi) => {
          const d = geomToSvgPath(f.geometry, vp.project);
          if (!d) return;
          const isHighlighted = data.highlightCol && data.highlightVal && String(f.properties?.[data.highlightCol]) === String(data.highlightVal);
          let fill = st.mainFillColor;
          let fillOp = st.mainFillOpacity;
          if (st.subregions && st.regionFills) {
            fill = palColors[fi % palColors.length];
            fillOp = st.fillOpacity;
          } else if (st.subregions) {
            fill = st.mainFillColor;
            fillOp = st.mainFillOpacity;
          }
          const stroke = isHighlighted ? st.highlightColor : (st.subregions ? st.subBorderColor : st.mainBoundColor);
          const sw = isHighlighted ? Math.max(2, st.mainBoundWidth) : (st.subregions ? st.subBorderWeight : st.mainBoundWidth);
          mapContent.appendChild(el("path", { d, fill, "fill-opacity": fillOp, stroke, "stroke-width": sw, "stroke-linejoin": "round" }));

          if (isHighlighted) {
            mapContent.appendChild(el("path", { d, fill: st.highlightColor, "fill-opacity": 0.25, stroke: st.highlightColor, "stroke-width": 2.2 }));
          }
        });

        // Outer country outline if present
        if (data.outline?.geojson?.features) {
          for (const f of data.outline.geojson.features) {
            const d = geomToSvgPath(f.geometry, vp.project);
            if (d) mapContent.appendChild(el("path", { d, fill: "none", stroke: st.mainBoundColor, "stroke-width": st.mainBoundWidth }));
          }
        }

        // 6. Roads
        if (st.roads && st.vectorOverlays.roads?.features) {
          for (const f of st.vectorOverlays.roads.features) {
            const d = geomToSvgPath(f.geometry, vp.project);
            if (d) mapContent.appendChild(el("path", { d, fill: "none", stroke: st.roadColor, "stroke-width": 0.85, "stroke-opacity": st.roadOpacity }));
          }
        }

        // 7. Custom Vector Layers
        for (const cv of st.customVectors || []) {
          if (!cv.visible || !cv.geojson?.features) continue;
          for (const f of cv.geojson.features) {
            if (f.geometry?.type === "Point") {
              const [px, py] = vp.project(f.geometry.coordinates[0], f.geometry.coordinates[1]);
              mapContent.appendChild(el("circle", { cx: px, cy: py, r: 3.5, fill: cv.color || "#059669", stroke: "#fff", "stroke-width": 0.7 }));
            } else {
              const d = geomToSvgPath(f.geometry, vp.project);
              if (d) mapContent.appendChild(el("path", { d, fill: "none", stroke: cv.color || "#059669", "stroke-width": 1.2 }));
            }
          }
        }

        // 8. Cities & Towns
        if (st.cities && st.vectorOverlays.cities?.features) {
          for (const f of st.vectorOverlays.cities.features) {
            if (!f.geometry?.coordinates) continue;
            const [px, py] = vp.project(f.geometry.coordinates[0], f.geometry.coordinates[1]);
            mapContent.appendChild(el("circle", { cx: px, cy: py, r: st.citySize, fill: st.cityColor, stroke: "#ffffff", "stroke-width": 0.7 }));
            if (st.cityNames && f.properties?.name) {
              mapContent.appendChild(el("text", { x: px, y: py - st.citySize - 2, "text-anchor": "middle", fill: st.cityColor, "font-size": st.cityLabelSize, "font-weight": 600 }, [f.properties.name]));
            }
          }
        }

        // 9. Region Centroid Dots & Region Labels
        const cents = data.primary.centroids || [];
        if (st.centroidsOn) {
          cents.forEach((c, ci) => {
            const [px, py] = vp.project(c.lon, c.lat);
            const dotCol = st.dotMode === "match" ? palColors[ci % palColors.length] : st.dotFixedColor;
            mapContent.appendChild(el("circle", { cx: px, cy: py, r: st.dotSize, fill: dotCol, "fill-opacity": st.dotOpacity, stroke: "#ffffff", "stroke-width": 0.6 }));
          });
        }
        if (st.subregions && st.regLabels) {
          cents.forEach((c) => {
            const [px, py] = vp.project(c.lon, c.lat);
            mapContent.appendChild(el("text", { x: px, y: py, "text-anchor": "middle", "dominant-baseline": "central", fill: st.regLabelColor, "font-size": st.regLabelSize, "font-weight": 600, stroke: "#ffffff", "stroke-width": 2, "paint-order": "stroke" }, [c.name]));
          });
        }

        // 10. User CSV Points
        if (state.userPoints?.points?.length) {
          for (const pt of state.userPoints.points) {
            const [px, py] = vp.project(pt.lon, pt.lat);
            mapContent.appendChild(el("circle", { cx: px, cy: py, r: 4, fill: "#d97706", stroke: "#ffffff", "stroke-width": 0.8 }));
            if (pt.label) {
              mapContent.appendChild(el("text", { x: px, y: py - 6, "text-anchor": "middle", fill: "#1f2937", "font-size": 7.5, "font-weight": 600, stroke: "#fff", "stroke-width": 1.8, "paint-order": "stroke" }, [pt.label]));
            }
          }
        }

        fg.appendChild(mapContent);

        // 11. Graticule Degree Ticks & Labels outside viewport box
        if (st.gridLines) {
          const [bx0, by0, bx1, by1] = vp.vBounds;
          const step = st.gridDensity === "auto" ? niceStep(Math.max(bx1 - bx0, by1 - by0), 4) : parseFloat(st.gridDensity);
          const xStart = Math.ceil(bx0 / step) * step;
          const yStart = Math.ceil(by0 / step) * step;
          const fw = st.gridBold ? "bold" : "normal";
          const lp = st.gridLabelPad;
          for (let xv = xStart; xv <= bx1 + 1e-9; xv += step) {
            const [sx] = vp.project(xv, by0);
            const txt = fmtDeg(xv, "x");
            if (st.gridSides.bot) {
              const t = el("text", { x: sx, y: vp.iy + vp.ih + lp + st.gridLabelSize, "text-anchor": "middle", fill: "#333", "font-size": st.gridLabelSize, "font-weight": fw }, [txt]);
              if (st.gridRotX) t.setAttribute("transform", `rotate(-35 ${sx} ${vp.iy + vp.ih + lp + st.gridLabelSize})`);
              fg.appendChild(t);
            }
            if (st.gridSides.top) {
              fg.appendChild(el("text", { x: sx, y: vp.iy - lp - 2, "text-anchor": "middle", fill: "#333", "font-size": st.gridLabelSize, "font-weight": fw }, [txt]));
            }
          }
          for (let yv = yStart; yv <= by1 + 1e-9; yv += step) {
            const [, sy] = vp.project(bx0, yv);
            const txt = fmtDeg(yv, "y");
            if (st.gridSides.lef) {
              const t = el("text", { x: vp.ix - lp - 2, y: sy + 2.5, "text-anchor": "end", fill: "#333", "font-size": st.gridLabelSize, "font-weight": fw }, [txt]);
              if (st.gridRotY) {
                t.setAttribute("text-anchor", "middle");
                t.setAttribute("transform", `rotate(-90 ${vp.ix - lp - 6} ${sy})`);
              }
              fg.appendChild(t);
            }
            if (st.gridSides.rig) {
              fg.appendChild(el("text", { x: vp.ix + vp.iw + lp + 2, y: sy + 2.5, "text-anchor": "start", fill: "#333", "font-size": st.gridLabelSize, "font-weight": fw }, [txt]));
            }
          }
        }
      }

      // Frame Border (Solid / Checkered GIS / None)
      if (st.borderStyle === "solid") {
        fg.appendChild(el("rect", { x: r.x, y: r.y, width: r.w, height: r.h, fill: "none", stroke: st.borderColor, "stroke-width": st.borderWidth }));
      } else if (st.borderStyle === "checker") {
        const bw = Math.max(3, Math.min(10, st.borderWidth + 2));
        const segLen = 22;
        for (let x = r.x, i = 0; x < r.x + r.w; x += segLen, i++) {
          const w = Math.min(segLen, r.x + r.w - x);
          const col = i % 2 === 0 ? st.borderColor : "#ffffff";
          fg.appendChild(el("rect", { x, y: r.y, width: w, height: bw, fill: col, stroke: st.borderColor, "stroke-width": 0.4 }));
          fg.appendChild(el("rect", { x, y: r.y + r.h - bw, width: w, height: bw, fill: col, stroke: st.borderColor, "stroke-width": 0.4 }));
        }
        for (let y = r.y, i = 0; y < r.y + r.h; y += segLen, i++) {
          const h = Math.min(segLen, r.y + r.h - y);
          const col = i % 2 === 0 ? st.borderColor : "#ffffff";
          fg.appendChild(el("rect", { x: r.x, y, width: bw, height: h, fill: col, stroke: st.borderColor, "stroke-width": 0.4 }));
          fg.appendChild(el("rect", { x: r.x + r.w - bw, y, width: bw, height: h, fill: col, stroke: st.borderColor, "stroke-width": 0.4 }));
        }
      }

      // Title
      if (st.titleOn) {
        const tText = st.titleText.trim() || data?.title || "";
        if (tText) {
          fg.appendChild(el("text", { x: r.x + r.w / 2, y: r.y + 18, "text-anchor": "middle", fill: "#111827", "font-size": 12, "font-weight": "bold" }, [tText]));
        }
      }

      // North Arrow (draggable)
      if (st.northArrowOn) {
        const nx = st.northPos ? r.x + st.northPos.x : r.x + r.w - 30;
        const ny = st.northPos ? r.y + st.northPos.y : r.y + 38;
        const na = drawNorthArrowSvg(st.northStyle, nx, ny, st.northSize, st.northColor);
        na.setAttribute("data-frame", idx);
        fg.appendChild(na);
      }

      // Scale Bar (draggable)
      if (st.scaleBarOn) {
        const sx = st.scalePos ? r.x + st.scalePos.x : r.x + 24;
        const sy = st.scalePos ? r.y + st.scalePos.y : r.y + r.h - 22;
        const sb = drawScaleBarSvg(st.scaleStyle, sx, sy, st.scaleScaler, st.scaleColor, vp);
        sb.setAttribute("data-frame", idx);
        fg.appendChild(sb);
      }

      // Legend (draggable)
      if (st.legendOn && st.legendItems.length > 0) {
        const lx = r.x + (st.legendPos?.x ?? 14);
        const ly = r.y + (st.legendPos?.y ?? 26);
        const fs = st.legendFontSize;
        const rowH = fs + 6;
        const legW = 128;
        const legH = st.legendItems.length * rowH + 12;
        const lg = el("g", { transform: `translate(${lx},${ly})`, class: "draggable-overlay", "data-drag": "legend", "data-frame": idx, style: "cursor:move;" });
        lg.appendChild(el("rect", { x: 0, y: 0, width: legW, height: legH, rx: 4, fill: "#ffffff", "fill-opacity": 0.92, stroke: st.legendBorderColor, "stroke-width": st.legendBorderWidth }));
        st.legendItems.forEach((item, li) => {
          const yy = 8 + li * rowH;
          lg.appendChild(el("rect", { x: 8, y: yy, width: 10, height: 10, rx: 2, fill: item.color, stroke: "#333", "stroke-width": 0.4 }));
          lg.appendChild(el("text", { x: 24, y: yy + 8.5, fill: "#111827", "font-size": fs }, [item.label || "Item"]));
        });
        fg.appendChild(lg);
      }

      svg.appendChild(fg);
    });

    // Connector Lines between highlighted region and zoomed detail panel
    if (hasCountry && state.canvas.connectors && frameContexts.length >= 2) {
      const connCol = state.canvas.connectorColor;
      const drawHop = (srcIdx, dstIdx) => {
        const src = frameContexts[srcIdx];
        const dst = frameContexts[dstIdx];
        if (!src?.data?.highlightVal || !src.data.primary?.geojson) return;
        const hlFeats = src.data.primary.geojson.features.filter(
          (f) => String(f.properties?.[src.data.highlightCol]) === String(src.data.highlightVal)
        );
        const b = computeGeoJsonBounds(hlFeats);
        if (!b) return;
        const [x0, y0] = src.vp.project(b[0], b[3]);
        const [x1, y1] = src.vp.project(b[2], b[1]);
        const rx = Math.min(x0, x1) - 3;
        const ry = Math.min(y0, y1) - 3;
        const rw = Math.max(8, Math.abs(x1 - x0) + 6);
        const rh = Math.max(8, Math.abs(y1 - y0) + 6);
        svg.appendChild(el("rect", { x: rx, y: ry, width: rw, height: rh, fill: "none", stroke: connCol, "stroke-width": 1.2, "stroke-dasharray": "3,2" }));
        const dr = dst.frame.rect;
        svg.appendChild(el("line", { x1: rx + rw, y1: ry, x2: dr.x, y2: dr.y, stroke: connCol, "stroke-width": 1.2 }));
        svg.appendChild(el("line", { x1: rx + rw, y1: ry + rh, x2: dr.x, y2: dr.y + dr.h, stroke: connCol, "stroke-width": 1.2 }));
      };
      drawHop(0, 1);
      if (frameContexts.length >= 3) drawHop(1, 2);
    }

    // Empty-state prompt matching app.acadgis.com
    if (!hasCountry) {
      svg.appendChild(el("text", { x: W / 2, y: H / 2 - 8, "text-anchor": "middle", fill: "#9ca3af", "font-size": 16, "font-weight": "bold" }, ["Select a Location"]));
      svg.appendChild(el("text", { x: W / 2, y: H / 2 + 14, "text-anchor": "middle", fill: "#9ca3af", "font-size": 11.5 }, ["Choose a template → Country → State → Generate"]));
    }

    // User Drawing & Text Annotations
    state.annotations.forEach((ann, ai) => {
      const ag = el("g", { class: "ann-item", "data-ann-idx": ai, style: state.tool === "select" ? "cursor:move;" : "" });
      const fill = ann.fillOn ? ann.fillColor : "none";
      if (ann.type === "line" || ann.type === "arrow") {
        ag.appendChild(el("line", {
          x1: ann.x1, y1: ann.y1, x2: ann.x2, y2: ann.y2,
          stroke: ann.color, "stroke-width": ann.width,
          "marker-end": ann.type === "arrow" ? "url(#acadArrow)" : null,
        }));
      } else if (ann.type === "rect") {
        ag.appendChild(el("rect", {
          x: Math.min(ann.x1, ann.x2), y: Math.min(ann.y1, ann.y2),
          width: Math.abs(ann.x2 - ann.x1), height: Math.abs(ann.y2 - ann.y1),
          fill, stroke: ann.color, "stroke-width": ann.width,
        }));
      } else if (ann.type === "circle") {
        ag.appendChild(el("ellipse", {
          cx: (ann.x1 + ann.x2) / 2, cy: (ann.y1 + ann.y2) / 2,
          rx: Math.abs(ann.x2 - ann.x1) / 2, ry: Math.abs(ann.y2 - ann.y1) / 2,
          fill, stroke: ann.color, "stroke-width": ann.width,
        }));
      } else if (ann.type === "polygon" && ann.points?.length >= 2) {
        const pts = ann.points.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
        ag.appendChild(el("polygon", { points: pts, fill, stroke: ann.color, "stroke-width": ann.width }));
      } else if (ann.type === "icon") {
        ag.appendChild(drawIconMarker(ann.iconKind, ann.x, ann.y, ann.color, ann.width, ann.fillOn ? ann.fillColor : null));
      } else if (ann.type === "text") {
        ag.appendChild(el("text", {
          x: ann.x, y: ann.y, fill: ann.color,
          "font-size": ann.textSize || 12, "font-family": ann.textFont || "sans-serif", "font-weight": 600,
        }, [ann.text || "Label"]));
      }
      if (!exportMode && state.selectedTarget?.type === "ann" && state.selectedTarget.index === ai) {
        const bb = ann.type === "text" ? { x: ann.x - 4, y: ann.y - 16, w: 60, h: 22 } : null;
        if (bb) ag.appendChild(el("rect", { x: bb.x, y: bb.y, width: bb.w, height: bb.h, fill: "none", stroke: "#10b981", "stroke-dasharray": "3,2", class: "ui-only" }));
      }
      svg.appendChild(ag);
    });

    // Optional Embedded Citation Footer on Canvas
    if (state.canvas.embedCitation) {
      svg.appendChild(el("text", {
        x: W - 10, y: H - 6, "text-anchor": "end", fill: "#6b7280", "font-size": 8.5,
      }, ["AcadGIS-Desktop (Apache-2.0) · Cite: Malo, Roy & Qiu (2026) arXiv:2607.10017 · Redesign: K.S.Chandra, 2026"]));
    }

    // Editor-only UI overlays: 8 Emerald Selection Handles on active frame + Rulers
    if (!exportMode) {
      if (state.selectedTarget?.type === "frame") {
        const fr = state.frames[state.selectedTarget.index]?.rect;
        if (fr) {
          const hg = el("g", { class: "ui-only" });
          hg.appendChild(el("rect", { x: fr.x, y: fr.y, width: fr.w, height: fr.h, fill: "none", stroke: "#10b981", "stroke-width": 1.2 }));
          const handles = [
            ["nw", fr.x, fr.y], ["n", fr.x + fr.w / 2, fr.y], ["ne", fr.x + fr.w, fr.y],
            ["e", fr.x + fr.w, fr.y + fr.h / 2], ["se", fr.x + fr.w, fr.y + fr.h],
            ["s", fr.x + fr.w / 2, fr.y + fr.h], ["sw", fr.x, fr.y + fr.h], ["w", fr.x, fr.y + fr.h / 2],
          ];
          for (const [dir, hx, hy] of handles) {
            hg.appendChild(el("rect", {
              x: hx - 3.5, y: hy - 3.5, width: 7, height: 7, fill: "#ffffff", stroke: "#10b981", "stroke-width": 1.5,
              "data-resize": dir, style: `cursor:${dir}-resize;`,
            }));
          }
          svg.appendChild(hg);
        }
      }

      if (state.canvas.rulers) {
        const rg = el("g", { class: "ui-only" });
        rg.appendChild(el("rect", { x: 0, y: 0, width: W, height: 16, fill: "#f3f4f6", "fill-opacity": 0.9, stroke: "#d1d5db", "stroke-width": 0.6 }));
        rg.appendChild(el("rect", { x: 0, y: 0, width: 16, height: H, fill: "#f3f4f6", "fill-opacity": 0.9, stroke: "#d1d5db", "stroke-width": 0.6 }));
        const pxPerUnit = { px: 1, in: 96, cm: 37.795, mm: 3.7795 }[state.canvas.rulerUnits] || 1;
        const stepPx = state.canvas.rulerUnits === "px" ? 100 : pxPerUnit;
        for (let x = stepPx, k = 1; x < W; x += stepPx, k++) {
          rg.appendChild(el("line", { x1: x, y1: 10, x2: x, y2: 16, stroke: "#6b7280", "stroke-width": 0.8 }));
          rg.appendChild(el("text", { x: x + 2, y: 10, fill: "#4b5563", "font-size": 8 }, [String(state.canvas.rulerUnits === "px" ? Math.round(x) : k)]));
        }
        for (let y = stepPx, k = 1; y < H; y += stepPx, k++) {
          rg.appendChild(el("line", { x1: 10, y1: y, x2: 16, y2: y, stroke: "#6b7280", "stroke-width": 0.8 }));
          rg.appendChild(el("text", { x: 2, y: y + 9, fill: "#4b5563", "font-size": 8 }, [String(state.canvas.rulerUnits === "px" ? Math.round(y) : k)]));
        }
        svg.appendChild(rg);
      }
    }
  }

  // ==================== INTERACTIVE CANVAS POINTER EVENTS ====================
  let dragOp = null;
  let polyPoints = [];

  function svgPoint(evt) {
    const svg = $("mapSvg");
    const rect = svg.getBoundingClientRect();
    return [
      ((evt.clientX - rect.left) / rect.width) * state.canvas.width,
      ((evt.clientY - rect.top) / rect.height) * state.canvas.height,
    ];
  }

  function setupCanvasInteraction() {
    const svg = $("mapSvg");

    svg.addEventListener("mousedown", (e) => {
      const [mx, my] = svgPoint(e);

      // Handle Polygon tool clicks
      if (state.tool === "polygon") {
        polyPoints.push([mx, my]);
        return;
      }
      if (state.tool === "icon") {
        pushUndo();
        state.annotations.push({
          type: "icon", x: mx, y: my,
          iconKind: state.toolOpts.iconKind,
          color: state.toolOpts.color,
          fillColor: state.toolOpts.fillColor,
          fillOn: state.toolOpts.fillOn,
          width: state.toolOpts.width,
        });
        updateHistoryButtons();
        renderCanvas();
        return;
      }
      if (state.tool === "text") {
        const txt = window.prompt("Enter annotation text:", "Study Site");
        if (txt) {
          pushUndo();
          state.annotations.push({
            type: "text", x: mx, y: my, text: txt,
            color: state.toolOpts.color,
            textSize: state.toolOpts.textSize,
            textFont: state.toolOpts.textFont,
          });
          updateHistoryButtons();
          renderCanvas();
        }
        return;
      }

      if (state.tool !== "select") {
        // Drawing shape: line, arrow, rect, circle
        pushUndo();
        const ann = {
          type: state.tool,
          x1: mx, y1: my, x2: mx, y2: my,
          color: state.toolOpts.color,
          fillColor: state.toolOpts.fillColor,
          fillOn: state.toolOpts.fillOn,
          width: state.toolOpts.width,
        };
        state.annotations.push(ann);
        dragOp = { kind: "draw", annIdx: state.annotations.length - 1 };
        renderCanvas();
        return;
      }

      // Select mode: check resize handles, draggable overlays (north/scale/legend), annotations, or frame body
      const resizeDir = e.target.getAttribute?.("data-resize");
      if (resizeDir) {
        const fr = state.frames[state.activeFrame].rect;
        dragOp = { kind: "resize", dir: resizeDir, startX: mx, startY: my, orig: { ...fr } };
        return;
      }

      const ovEl = e.target.closest?.(".draggable-overlay");
      if (ovEl) {
        const fIdx = parseInt(ovEl.getAttribute("data-frame"), 10);
        const dragKind = ovEl.getAttribute("data-drag");
        const st = state.frames[fIdx].style;
        const r = state.frames[fIdx].rect;
        let origPos = { x: 20, y: 20 };
        if (dragKind === "north") origPos = st.northPos || { x: r.w - 30, y: 38 };
        if (dragKind === "scale") origPos = st.scalePos || { x: 24, y: r.h - 22 };
        if (dragKind === "legend") origPos = st.legendPos || { x: 14, y: 26 };
        dragOp = { kind: "overlay", fIdx, dragKind, startX: mx, startY: my, origPos: { ...origPos } };
        return;
      }

      const annEl = e.target.closest?.(".ann-item");
      if (annEl) {
        const ai = parseInt(annEl.getAttribute("data-ann-idx"), 10);
        state.selectedTarget = { type: "ann", index: ai };
        updateHistoryButtons();
        dragOp = { kind: "moveAnn", annIdx: ai, lastX: mx, lastY: my };
        renderCanvas();
        return;
      }

      const frameEl = e.target.closest?.("[data-frame-idx]");
      if (frameEl) {
        const fi = parseInt(frameEl.getAttribute("data-frame-idx"), 10);
        setActiveFrame(fi);
        const fr = state.frames[fi].rect;
        dragOp = { kind: "moveFrame", fIdx: fi, startX: mx, startY: my, orig: { ...fr } };
      }
    });

    svg.addEventListener("dblclick", () => {
      if (state.tool === "polygon" && polyPoints.length >= 3) {
        pushUndo();
        state.annotations.push({
          type: "polygon",
          points: [...polyPoints],
          color: state.toolOpts.color,
          fillColor: state.toolOpts.fillColor,
          fillOn: state.toolOpts.fillOn,
          width: state.toolOpts.width,
        });
        polyPoints = [];
        updateHistoryButtons();
        renderCanvas();
      }
    });

    window.addEventListener("mousemove", (e) => {
      if (!dragOp) return;
      const [mx, my] = svgPoint(e);
      if (dragOp.kind === "draw") {
        const ann = state.annotations[dragOp.annIdx];
        ann.x2 = mx;
        ann.y2 = my;
        renderCanvas();
      } else if (dragOp.kind === "moveAnn") {
        const dx = mx - dragOp.lastX;
        const dy = my - dragOp.lastY;
        dragOp.lastX = mx;
        dragOp.lastY = my;
        const ann = state.annotations[dragOp.annIdx];
        if (ann.points) ann.points = ann.points.map(([px, py]) => [px + dx, py + dy]);
        else if (ann.x !== undefined) { ann.x += dx; ann.y += dy; }
        else { ann.x1 += dx; ann.y1 += dy; ann.x2 += dx; ann.y2 += dy; }
        renderCanvas();
      } else if (dragOp.kind === "moveFrame") {
        const fr = state.frames[dragOp.fIdx].rect;
        fr.x = Math.round(dragOp.orig.x + (mx - dragOp.startX));
        fr.y = Math.round(dragOp.orig.y + (my - dragOp.startY));
        renderCanvas();
      } else if (dragOp.kind === "resize") {
        const fr = state.frames[state.activeFrame].rect;
        const o = dragOp.orig;
        const dx = mx - dragOp.startX;
        const dy = my - dragOp.startY;
        if (dragOp.dir.includes("e")) fr.w = Math.max(80, Math.round(o.w + dx));
        if (dragOp.dir.includes("s")) fr.h = Math.max(80, Math.round(o.h + dy));
        if (dragOp.dir.includes("w")) {
          const nw = Math.max(80, Math.round(o.w - dx));
          fr.x = Math.round(o.x + (o.w - nw));
          fr.w = nw;
        }
        if (dragOp.dir.includes("n")) {
          const nh = Math.max(80, Math.round(o.h - dy));
          fr.y = Math.round(o.y + (o.h - nh));
          fr.h = nh;
        }
        renderCanvas();
      } else if (dragOp.kind === "overlay") {
        const st = state.frames[dragOp.fIdx].style;
        const nx = Math.round(dragOp.origPos.x + (mx - dragOp.startX));
        const ny = Math.round(dragOp.origPos.y + (my - dragOp.startY));
        if (dragOp.dragKind === "north") st.northPos = { x: nx, y: ny };
        if (dragOp.dragKind === "scale") st.scalePos = { x: nx, y: ny };
        if (dragOp.dragKind === "legend") st.legendPos = { x: nx, y: ny };
        renderCanvas();
      }
    });

    window.addEventListener("mouseup", () => {
      if (dragOp?.kind === "resize") scheduleFrameLayerSync(state.activeFrame);
      dragOp = null;
    });
  }

  // ==================== UI BINDINGS ====================
  function setActiveFrame(idx) {
    state.activeFrame = idx;
    state.selectedTarget = { type: "frame", index: idx };
    renderLayerTabs();
    syncRightSidebar();
    updateHistoryButtons();
    renderCanvas();
  }

  function renderLayerTabs() {
    const wrap = $("layerTabs");
    const names = ["Map A", "Map B", "Map C", "Map D"];
    wrap.innerHTML = "";
    state.frames.forEach((_, i) => {
      const b = document.createElement("button");
      b.className = "layer-tab" + (i === state.activeFrame ? " active" : "");
      b.textContent = names[i];
      b.onclick = () => setActiveFrame(i);
      wrap.appendChild(b);
    });
  }

  function renderPaletteChips() {
    const grid = $("paletteGrid");
    grid.innerHTML = "";
    const cur = state.frames[state.activeFrame]?.style.palette || "classic";
    for (const [key, cols] of Object.entries(PALETTES)) {
      const chip = document.createElement("div");
      chip.className = "palette-chip" + (key === cur ? " active" : "");
      const sw = document.createElement("div");
      sw.className = "palette-swatches";
      cols.slice(0, 6).forEach((c) => {
        const s = document.createElement("span");
        s.style.background = c;
        sw.appendChild(s);
      });
      const nm = document.createElement("div");
      nm.className = "palette-name";
      nm.textContent = PALETTE_LABELS[key] || key;
      chip.appendChild(sw);
      chip.appendChild(nm);
      chip.onclick = () => {
        state.frames[state.activeFrame].style.palette = key;
        renderPaletteChips();
        renderCanvas();
      };
      grid.appendChild(chip);
    }
  }

  function renderLegendItemsEditor() {
    const st = state.frames[state.activeFrame].style;
    const list = $("legendItemsList");
    list.innerHTML = "";
    st.legendItems.forEach((item, idx) => {
      const row = document.createElement("div");
      row.className = "legend-entry-row";
      const col = document.createElement("input");
      col.type = "color";
      col.className = "color-swatch";
      col.value = item.color;
      col.oninput = () => { item.color = col.value; renderCanvas(); };
      const txt = document.createElement("input");
      txt.type = "text";
      txt.className = "ui-input";
      txt.value = item.label;
      txt.oninput = () => { item.label = txt.value; renderCanvas(); };
      const del = document.createElement("button");
      del.className = "btn btn-sm";
      del.textContent = "×";
      del.onclick = () => { st.legendItems.splice(idx, 1); renderLegendItemsEditor(); renderCanvas(); };
      row.appendChild(col);
      row.appendChild(txt);
      row.appendChild(del);
      list.appendChild(row);
    });
  }

  function renderCustomLayersList() {
    const st = state.frames[state.activeFrame].style;
    const box = $("customLayersList");
    box.innerHTML = "";
    [...st.customRasters.map((r, i) => ({ ...r, kind: "raster", i })), ...st.customVectors.map((v, i) => ({ ...v, kind: "vector", i }))].forEach((item) => {
      const row = document.createElement("div");
      row.className = "cache-row";
      row.style.marginBottom = "5px";
      row.innerHTML = `<div class="cache-meta"><div class="cache-name">${item.name}</div><div class="cache-sub">${item.kind.toUpperCase()}</div></div>`;
      const btn = document.createElement("button");
      btn.className = "btn btn-sm";
      btn.textContent = "×";
      btn.onclick = () => {
        if (item.kind === "raster") {
          st.customRasters.splice(item.i, 1);
          scheduleFrameLayerSync(state.activeFrame);
        } else {
          st.customVectors.splice(item.i, 1);
          renderCanvas();
        }
        renderCustomLayersList();
      };
      row.appendChild(btn);
      box.appendChild(row);
    });
  }

  function syncCanvasInputs() {
    $("inpCanvasW").value = state.canvas.width;
    $("inpCanvasH").value = state.canvas.height;
    $("colCanvasBg").value = state.canvas.bg;
    $("hexCanvasBg").textContent = state.canvas.bg;
    $("chkConnectors").checked = state.canvas.connectors;
    $("connectorColorRow").style.display = state.canvas.connectors ? "flex" : "none";
    $("colConnector").value = state.canvas.connectorColor;
    $("hexConnector").textContent = state.canvas.connectorColor;
    $("chkStableMode").checked = state.canvas.stableMode;
    $("chkRulers").checked = state.canvas.rulers;
    $("rulerUnitsRow").style.display = state.canvas.rulers ? "block" : "none";
    $("selRulerUnits").value = state.canvas.rulerUnits;
    $("chkCanvasGrid").checked = state.canvas.grid;
    $("canvasGridControls").style.display = state.canvas.grid ? "block" : "none";
    $("chkCanvasCite").checked = state.canvas.embedCitation;
  }

  function syncRightSidebar() {
    const st = state.frames[state.activeFrame]?.style;
    if (!st) return;

    $("valZoom").textContent = st.zoom.toFixed(1);
    $("rngPadding").value = st.padding;
    $("valPadding").textContent = `${st.padding}px`;

    $("chkWaterBodies").checked = st.waterBodies;
    $("waterBodiesOpts").style.display = st.waterBodies ? "block" : "none";
    $("colWaterBody").value = st.waterBodyColor;
    $("hexWaterBody").textContent = st.waterBodyColor;

    $("chkWaterways").checked = st.waterways;
    $("waterwaysOpts").style.display = st.waterways ? "block" : "none";
    $("selWaterwaysSrc").value = st.waterwaysSource;
    $("colRiver").value = st.riverColor;
    $("hexRiver").textContent = st.riverColor;
    $("rngRiverW").value = st.riverWeight;
    $("valRiverW").textContent = st.riverWeight;
    $("rngRiverOp").value = st.riverOpacity;
    $("valRiverOp").textContent = st.riverOpacity;

    $("chkSubregions").checked = st.subregions;
    $("subregionsOpts").style.display = st.subregions ? "block" : "none";
    $("colSubBorder").value = st.subBorderColor;
    $("hexSubBorder").textContent = st.subBorderColor;
    $("rngSubWeight").value = st.subBorderWeight;
    $("valSubWeight").textContent = `${st.subBorderWeight.toFixed(1)}px`;
    $("chkRegLabels").checked = st.regLabels;
    $("regLabelOpts").style.display = st.regLabels ? "block" : "none";
    $("colRegLabel").value = st.regLabelColor;
    $("hexRegLabel").textContent = st.regLabelColor;
    $("rngRegLabelSize").value = st.regLabelSize;
    $("valRegLabelSize").textContent = `${st.regLabelSize}px`;
    $("chkRegionFills").checked = st.regionFills;
    $("regionFillOpts").style.display = st.regionFills ? "block" : "none";
    $("rngFillOp").value = st.fillOpacity;
    $("valFillOp").textContent = st.fillOpacity;
    renderPaletteChips();

    $("chkClipArea").checked = st.clipToArea;
    $("chkTerrain").checked = st.terrain;
    $("terrainOpts").style.display = st.terrain ? "block" : "none";
    $("selTerrainStyle").value = st.terrainStyle;
    $("rngTerrainOp").value = st.terrainOpacity;
    $("valTerrainOp").textContent = st.terrainOpacity;

    $("chkLandcover").checked = st.landcover;
    $("landcoverOpts").style.display = st.landcover ? "block" : "none";
    $("rngLandcoverOp").value = st.landcoverOpacity;
    $("valLandcoverOp").textContent = st.landcoverOpacity;

    $("chkNdvi").checked = st.ndvi;
    $("ndviOpts").style.display = st.ndvi ? "block" : "none";
    $("rngNdviOp").value = st.ndviOpacity;
    $("valNdviOp").textContent = st.ndviOpacity;

    $("chkRoads").checked = st.roads;
    $("roadsOpts").style.display = st.roads ? "block" : "none";
    $("colRoads").value = st.roadColor;
    $("hexRoads").textContent = st.roadColor;
    $("rngRoadsOp").value = st.roadOpacity;
    $("valRoadsOp").textContent = st.roadOpacity;
    $("chkMedRoads").checked = st.includeMediumRoads;

    $("chkCities").checked = st.cities;
    $("citiesOpts").style.display = st.cities ? "block" : "none";
    $("rngMaxCities").value = st.maxCities;
    $("valMaxCities").textContent = st.maxCities;
    $("rngCitySize").value = st.citySize;
    $("valCitySize").textContent = st.citySize;
    $("chkCityNames").checked = st.cityNames;
    $("rngCityLabelSize").value = st.cityLabelSize;
    $("valCityLabelSize").textContent = st.cityLabelSize;
    $("colCities").value = st.cityColor;
    $("hexCities").textContent = st.cityColor;

    $("selBasemap").value = st.basemap;

    $("colMainBound").value = st.mainBoundColor;
    $("hexMainBound").textContent = st.mainBoundColor;
    $("rngMainWidth").value = st.mainBoundWidth;
    $("valMainWidth").textContent = `${st.mainBoundWidth}px`;
    $("colMainFill").value = st.mainFillColor;
    $("hexMainFill").textContent = st.mainFillColor;
    $("rngMainOp").value = st.mainFillOpacity;
    $("valMainOp").textContent = st.mainFillOpacity;
    $("colHighlight").value = st.highlightColor;
    $("hexHighlight").textContent = st.highlightColor;

    $("selBorderStyle").value = st.borderStyle;
    $("colFrameBorder").value = st.borderColor;
    $("hexFrameBorder").textContent = st.borderColor;
    $("rngFrameBorderW").value = st.borderWidth;
    $("valFrameBorderW").textContent = `${st.borderWidth}px`;

    $("chkGridLines").checked = st.gridLines;
    document.querySelectorAll("#gridDensityPills .pill-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.density === String(st.gridDensity));
    });
    $("colGridLine").value = st.gridColor;
    $("hexGridLine").textContent = st.gridColor;
    $("rngGridOp").value = st.gridOpacity;
    $("valGridOp").textContent = st.gridOpacity;
    $("rngGridLblSize").value = st.gridLabelSize;
    $("valGridLblSize").textContent = `${st.gridLabelSize}px`;
    $("rngGridPad").value = st.gridLabelPad;
    $("valGridPad").textContent = `${st.gridLabelPad}px`;
    $("chkGridBold").checked = st.gridBold;
    $("chkGridRotX").checked = st.gridRotX;
    $("chkGridRotY").checked = st.gridRotY;
    document.querySelectorAll("#gridSidesPills .pill-btn").forEach((b) => {
      b.classList.toggle("active", Boolean(st.gridSides[b.dataset.side]));
    });

    $("chkLegend").checked = st.legendOn;
    $("legendOpts").style.display = st.legendOn ? "block" : "none";
    $("rngLegFont").value = st.legendFontSize;
    $("valLegFont").textContent = `${st.legendFontSize}px`;
    $("colLegBorder").value = st.legendBorderColor;
    $("hexLegBorder").textContent = st.legendBorderColor;
    $("rngLegBorderW").value = st.legendBorderWidth;
    $("valLegBorderW").textContent = `${st.legendBorderWidth}px`;
    renderLegendItemsEditor();

    $("chkCentroids").checked = st.centroidsOn;
    $("centroidOpts").style.display = st.centroidsOn ? "block" : "none";
    $("rngDotSize").value = st.dotSize;
    $("valDotSize").textContent = `${st.dotSize}px`;
    $("rngDotOp").value = st.dotOpacity;
    $("valDotOp").textContent = st.dotOpacity;
    $("btnDotMode").textContent = st.dotMode === "match" ? "Match Region" : "Fixed";
    $("dotFixedRow").style.display = st.dotMode === "fixed" ? "flex" : "none";
    $("colDotFixed").value = st.dotFixedColor;
    $("hexDotFixed").textContent = st.dotFixedColor;

    $("chkNorthArrow").checked = st.northArrowOn;
    $("northOpts").style.display = st.northArrowOn ? "block" : "none";
    $("selNorthStyle").value = st.northStyle;
    $("colNorth").value = st.northColor;
    $("hexNorth").textContent = st.northColor;
    $("rngNorthSize").value = st.northSize;
    $("valNorthSize").textContent = `${st.northSize}x`;

    $("chkScaleBar").checked = st.scaleBarOn;
    $("scaleOpts").style.display = st.scaleBarOn ? "block" : "none";
    $("selScaleStyle").value = st.scaleStyle;
    $("colScale").value = st.scaleColor;
    $("hexScale").textContent = st.scaleColor;
    $("rngScaleScaler").value = st.scaleScaler;
    $("valScaleScaler").textContent = st.scaleScaler;

    $("chkMapTitle").checked = st.titleOn;
    $("inpMapTitle").value = st.titleText;

    renderCustomLayersList();
  }

  // ==================== LOCATION LOADING ====================
  function enableExports(ready) {
    $("btnExportPng").disabled = !ready;
    $("btnExportSvg").disabled = !ready;
    $("btnExportPdf").disabled = !ready;
    $("btnReset").disabled = !ready;
  }

  async function onCountryChanged(country) {
    state.location.country = country;
    state.location.level1 = "";
    state.location.level2 = "";
    state.location.level3 = "";
    state.adminData = { adm0: null, adm1: null, adm2: null, adm3: null };
    $("selLevel1").innerHTML = '<option value="">Select state...</option>';
    $("selLevel2").innerHTML = '<option value="">Select district...</option>';
    $("selLevel3").innerHTML = '<option value="">Optional city...</option>';
    $("selLevel1").disabled = true;
    $("selLevel2").disabled = true;
    $("selLevel3").disabled = true;

    if (!country) {
      enableExports(false);
      renderCanvas();
      return;
    }

    const meta = state.countries.find((c) => c.name === country);
    if (meta) {
      $("lblLevel1").textContent = meta.levelLabels[0];
      $("lblLevel2").textContent = meta.levelLabels[1];
      $("lblLevel3").textContent = meta.levelLabels[2];
      $("countryBadge").textContent = meta.bundled ? "Offline + Online" : "GADM Online";
    }

    setLoading(true, `Loading ${country}...`);
    try {
      const [adm0, adm1] = await Promise.all([
        apiJson(`/api/boundaries?country=${encodeURIComponent(country)}&level=0&simplify=0.008`),
        apiJson(`/api/boundaries?country=${encodeURIComponent(country)}&level=1&simplify=0.005`),
      ]);
      state.adminData.adm0 = adm0;
      state.adminData.adm1 = adm1;
      for (const n of adm1.names) {
        const opt = document.createElement("option");
        opt.value = n;
        opt.textContent = n;
        $("selLevel1").appendChild(opt);
      }
      $("selLevel1").disabled = false;

      // Auto-enable subregions, fills & coordinate grid like app.acadgis.com
      state.frames.forEach((f) => {
        f.style.subregions = true;
        f.style.regionFills = true;
        f.style.gridLines = true;
      });
      enableExports(true);
      syncRightSidebar();
      renderCanvas();
      state.frames.forEach((_, idx) => scheduleFrameLayerSync(idx));
    } catch (err) {
      showToast(`Failed to load ${country}: ${err.message}`, 5000);
    } finally {
      setLoading(false);
    }
  }

  async function onLevel1Changed(val) {
    state.location.level1 = val;
    state.location.level2 = "";
    state.location.level3 = "";
    state.adminData.adm2 = null;
    state.adminData.adm3 = null;
    $("selLevel2").innerHTML = '<option value="">Select district...</option>';
    $("selLevel3").innerHTML = '<option value="">Optional city...</option>';
    $("selLevel2").disabled = true;
    $("selLevel3").disabled = true;

    if (!val) {
      renderCanvas();
      return;
    }

    setLoading(true, `Loading ${val}...`);
    try {
      const adm2 = await apiJson(
        `/api/boundaries?country=${encodeURIComponent(state.location.country)}&level=2&within=${encodeURIComponent(val)}&simplify=0.003`
      );
      state.adminData.adm2 = adm2;
      for (const n of adm2.names) {
        const opt = document.createElement("option");
        opt.value = n;
        opt.textContent = n;
        $("selLevel2").appendChild(opt);
      }
      $("selLevel2").disabled = false;
      renderCanvas();
      state.frames.forEach((_, idx) => scheduleFrameLayerSync(idx));
    } catch (err) {
      showToast(`Level-2 unavailable for ${val}: ${err.message}`, 4000);
      renderCanvas();
    } finally {
      setLoading(false);
    }
  }

  async function onLevel2Changed(val) {
    state.location.level2 = val;
    state.location.level3 = "";
    state.adminData.adm3 = null;
    $("selLevel3").innerHTML = '<option value="">Optional city...</option>';
    $("selLevel3").disabled = true;
    if (!val) {
      renderCanvas();
      return;
    }

    setLoading(true, `Loading ${val}...`);
    try {
      const parentParam = state.location.level1 ? `&parent=${encodeURIComponent(state.location.level1)}` : "";
      const adm3 = await apiJson(
        `/api/boundaries?country=${encodeURIComponent(state.location.country)}&level=3&within=${encodeURIComponent(val)}${parentParam}&simplify=0.001`
      );
      state.adminData.adm3 = adm3;
      for (const n of adm3.names) {
        const opt = document.createElement("option");
        opt.value = n;
        opt.textContent = n;
        $("selLevel3").appendChild(opt);
      }
      $("selLevel3").disabled = adm3.names.length === 0;
    } catch {
      // Many countries stop at level 2; keep graceful
    } finally {
      setLoading(false);
      renderCanvas();
      state.frames.forEach((_, idx) => scheduleFrameLayerSync(idx));
    }
  }

  // ==================== INTERNET GIS DOWNLOADER ====================
  async function refreshCacheLibrary() {
    try {
      const data = await apiJson("/api/cache/list");
      $("cachePathLbl").textContent = `Cache Folder: ${data.downloadsDir}`;
      const list = $("cacheFilesList");
      list.innerHTML = "";
      if (!data.files.length) {
        list.innerHTML = '<p class="toggle-sub">No downloaded or cached GIS files yet.</p>';
        return;
      }
      for (const f of data.files) {
        const kb = (f.sizeBytes / 1024).toFixed(1);
        const row = document.createElement("div");
        row.className = "cache-row";
        row.innerHTML = `<div class="cache-meta"><div class="cache-name">${f.name}</div><div class="cache-sub">${f.kind.toUpperCase()} · ${kb} KB · ${f.detail}</div></div>`;
        const actions = document.createElement("div");
        actions.style.display = "flex";
        actions.style.gap = "5px";
        if (f.kind === "raster" || f.kind === "vector") {
          const addBtn = document.createElement("button");
          addBtn.className = "btn btn-sm btn-primary";
          addBtn.textContent = "Add to Map";
          addBtn.onclick = async () => {
            const st = state.frames[state.activeFrame].style;
            if (f.kind === "raster") {
              st.customRasters.push({ name: f.name, path: f.path, cmap: "viridis", opacity: 0.85 });
              syncRightSidebar();
              await syncFrameBackendLayers(state.activeFrame);
              showToast(`Added raster ${f.name} to active map`);
            } else {
              const v = await apiJson("/api/cache/load-vector", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ path: f.path }),
              });
              st.customVectors.push({ name: f.name, geojson: v.geojson, color: "#059669", visible: true });
              syncRightSidebar();
              renderCanvas();
              showToast(`Added vector ${f.name} (${v.count} features)`);
            }
          };
          actions.appendChild(addBtn);
        }
        const saveBtn = document.createElement("a");
        saveBtn.className = "btn btn-sm";
        saveBtn.textContent = "Save Copy";
        saveBtn.style.textDecoration = "none";
        saveBtn.href = `/api/cache/download-file?path=${encodeURIComponent(f.path)}`;
        actions.appendChild(saveBtn);
        row.appendChild(actions);
        list.appendChild(row);
      }
    } catch (err) {
      showToast("Cache list error: " + err.message);
    }
  }

  async function runDownload(url, body, msgElId = "dlStatusMsg") {
    const elMsg = $(msgElId);
    elMsg.textContent = "Downloading from internet GIS source... please wait.";
    try {
      const res = await apiJson(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      elMsg.textContent = `Saved: ${res.name} (${(res.sizeBytes / 1024).toFixed(1)} KB) — ${res.detail}`;
      showToast(`Downloaded ${res.name}`);
      await refreshCacheLibrary();
    } catch (err) {
      elMsg.textContent = `Error: ${err.message}`;
      showToast("Download failed: " + err.message, 5000);
    }
  }

  // ==================== AUTH & SAVED PROJECTS ====================
  function updateAuthState(authData) {
    state.auth = {
      authenticated: Boolean(authData?.authenticated),
      mode: authData?.mode || "guest",
      user: authData?.user || null,
    };
    const u = state.auth.user;
    const pill = $("btnAccountPill");
    const welcomeAuth = $("btnWelcomeAuth");
    const startBtn = $("btnStartMapping");

    if (state.auth.authenticated && u) {
      pill.textContent = `👤 ${u.displayName}`;
      pill.classList.add("btn-primary");
      welcomeAuth.textContent = `👤 ${u.displayName} (Projects)`;
      startBtn.textContent = `Continue as ${u.displayName}`;
      $("authGuestPane").style.display = "none";
      $("authUserPane").style.display = "block";
      $("btnContinueGuest").style.display = "none";
      $("userBadgeName").textContent = `${u.displayName} (@${u.username})`;
      $("userBadgeMeta").textContent = [u.email, u.affiliation].filter(Boolean).join(" · ");
      $("inpProfName").value = u.displayName || "";
      $("inpProfAff").value = u.affiliation || "";
    } else {
      pill.textContent = "👤 Guest · Sign In";
      pill.classList.remove("btn-primary");
      welcomeAuth.textContent = "👤 Sign In / Register";
      startBtn.textContent = "Got it — start mapping (Guest)";
      $("authGuestPane").style.display = "block";
      $("authUserPane").style.display = "none";
      $("btnContinueGuest").style.display = "inline-flex";
    }
  }

  function serializeProjectState() {
    return {
      template: state.template,
      location: { ...state.location },
      canvas: { ...state.canvas },
      frames: state.frames.map((f) => ({
        rect: { ...f.rect },
        style: { ...f.style, rasterDataUrl: null, vectorOverlays: {} },
      })),
      userPoints: state.userPoints,
      annotations: state.annotations,
    };
  }

  async function restoreProjectState(saved) {
    const p = saved.state || {};
    if (p.template && TEMPLATES[p.template]) {
      document.querySelectorAll("#templateGrid .template-card").forEach((c) => {
        c.classList.toggle("active", c.dataset.template === p.template);
      });
      initFramesForTemplate(p.template, false);
    }
    if (p.canvas) state.canvas = { ...state.canvas, ...p.canvas };
    syncCanvasInputs();

    if (p.location?.country) {
      $("selCountry").value = p.location.country;
      await onCountryChanged(p.location.country);
      if (p.location.level1) {
        $("selLevel1").value = p.location.level1;
        await onLevel1Changed(p.location.level1);
      }
      if (p.location.level2) {
        $("selLevel2").value = p.location.level2;
        await onLevel2Changed(p.location.level2);
      }
      if (p.location.level3) {
        $("selLevel3").value = p.location.level3;
        state.location.level3 = p.location.level3;
      }
    }
    if (Array.isArray(p.frames)) {
      p.frames.forEach((pf, idx) => {
        if (state.frames[idx]) {
          state.frames[idx].rect = { ...pf.rect };
          state.frames[idx].style = { ...defaultFrameStyle(idx), ...pf.style };
        }
      });
    }
    state.userPoints = p.userPoints || null;
    state.annotations = Array.isArray(p.annotations) ? p.annotations : [];
    state.undoStack = [];
    state.redoStack = [];
    updateHistoryButtons();
    syncRightSidebar();
    renderCanvas();
    state.frames.forEach((_, i) => scheduleFrameLayerSync(i));
  }

  async function refreshSavedProjects() {
    if (!state.auth.authenticated) return;
    try {
      const data = await apiJson("/api/projects");
      const list = $("savedProjectsList");
      list.innerHTML = "";
      if (!data.projects?.length) {
        list.innerHTML = '<p class="toggle-sub">No saved projects yet. Configure a map and click Save Map above.</p>';
        return;
      }
      for (const proj of data.projects) {
        const row = document.createElement("div");
        row.className = "cache-row";
        row.innerHTML = `<div class="cache-meta"><div class="cache-name">${proj.name}</div><div class="cache-sub">${proj.country || "Blank"} · ${proj.template}</div></div>`;
        const acts = document.createElement("div");
        acts.style.display = "flex";
        acts.style.gap = "5px";
        const loadBtn = document.createElement("button");
        loadBtn.className = "btn btn-sm btn-primary";
        loadBtn.textContent = "Load";
        loadBtn.onclick = async () => {
          const full = await apiJson(`/api/projects/${proj.id}`);
          $("modalAuth").classList.add("hidden");
          await restoreProjectState(full.project);
          showToast(`Loaded project "${proj.name}"`);
        };
        const delBtn = document.createElement("button");
        delBtn.className = "btn btn-sm";
        delBtn.textContent = "×";
        delBtn.onclick = async () => {
          await apiJson(`/api/projects/${proj.id}`, { method: "DELETE" });
          await refreshSavedProjects();
          showToast(`Deleted "${proj.name}"`);
        };
        acts.appendChild(loadBtn);
        acts.appendChild(delBtn);
        row.appendChild(acts);
        list.appendChild(row);
      }
    } catch (err) {
      showToast("Projects error: " + err.message);
    }
  }

  // ==================== EXPORT ====================
  async function performExport() {
    // Re-render in clean exportMode (no selection handles/rulers)
    renderCanvas(true);
    const svgText = new XMLSerializer().serializeToString($("mapSvg"));
    renderCanvas(false);

    const countrySlug = (state.location.country || "acadgis_map").replace(/[^a-zA-Z0-9_-]+/g, "_");
    const ext = state.exportFmt;
    const filename = `${countrySlug}_${state.template}.${ext}`;
    $("modalExport").classList.add("hidden");
    setLoading(true, `Exporting ${ext.toUpperCase()} (${state.exportQuality})...`);
    try {
      const resp = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          svg: svgText,
          format: ext,
          quality: state.exportQuality,
          filename,
        }),
      });
      if (!resp.ok) {
        const err = await resp.json();
        throw new Error(err.error || "Export failed");
      }
      const blob = await resp.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      showToast(`Exported ${filename}`);
    } catch (err) {
      showToast("Export error: " + err.message, 5000);
    } finally {
      setLoading(false);
    }
  }

  async function refreshConnectivity(announce = false) {
    const btn = $("btnConnectivity");
    if (!btn) return;
    btn.textContent = "🔄 Checking...";
    try {
      const c = await apiJson("/api/connectivity");
      if (c.online) {
        btn.textContent = "🟢 Online";
        btn.title = `Connected (${c.checkedUrl}) — live GADM, basemaps, Copernicus DEM, WorldCover, NDVI, OSM & web links enabled`;
        if (announce) showToast(`Online access verified (${c.checkedUrl})`);
      } else {
        btn.textContent = "🟡 Offline";
        btn.title = "No internet detected — bundled countries (Bangladesh, India, Iraq, USA) and local cache work offline";
        if (announce) showToast("Offline mode: using bundled offline GIS datasets", 4000);
      }
    } catch {
      btn.textContent = "🟡 Offline";
    }
  }

  // ==================== INITIALIZATION ====================
  async function boot() {
    initFramesForTemplate("two", false);
    setupCanvasInteraction();
    if ($("btnConnectivity")) {
      $("btnConnectivity").onclick = () => refreshConnectivity(true);
    }
    refreshConnectivity(false);

    // Load metadata + countries + current auth session
    try {
      const [meta, cData, authData] = await Promise.all([
        apiJson("/api/metadata"),
        apiJson("/api/countries"),
        apiJson("/api/auth/me"),
      ]);
      state.metadata = meta;
      state.countries = cData.countries || [];
      updateAuthState(authData);
      $("txtCiteApa").textContent = meta.citationApa;
      $("txtCiteBibtex").textContent = meta.citationBibtex;

      for (const c of state.countries) {
        for (const selId of ["selCountry", "dlCountry"]) {
          const opt = document.createElement("option");
          opt.value = c.name;
          opt.textContent = c.bundled ? `${c.name} ★ (Offline)` : `${c.name} (${c.iso3})`;
          $(selId).appendChild(opt);
        }
      }
    } catch (err) {
      showToast("Backend init warning: " + err.message, 5000);
    }

    // Template Cards
    document.querySelectorAll("#templateGrid .template-card").forEach((card) => {
      card.onclick = () => {
        document.querySelectorAll("#templateGrid .template-card").forEach((c) => c.classList.remove("active"));
        card.classList.add("active");
        initFramesForTemplate(card.dataset.template, true);
        renderCanvas();
        if (state.location.country) state.frames.forEach((_, i) => scheduleFrameLayerSync(i));
      };
    });

    // Location Cascading Dropdowns
    $("selCountry").onchange = (e) => {
      $("dlCountry").value = e.target.value;
      onCountryChanged(e.target.value);
    };
    $("selLevel1").onchange = (e) => onLevel1Changed(e.target.value);
    $("selLevel2").onchange = (e) => onLevel2Changed(e.target.value);
    $("selLevel3").onchange = (e) => {
      state.location.level3 = e.target.value;
      renderCanvas();
      state.frames.forEach((_, i) => scheduleFrameLayerSync(i));
    };

    // Canvas Controls
    $("inpCanvasW").onchange = (e) => { state.canvas.width = Math.max(300, parseInt(e.target.value, 10) || 900); renderCanvas(); };
    $("inpCanvasH").onchange = (e) => { state.canvas.height = Math.max(300, parseInt(e.target.value, 10) || 500); renderCanvas(); };
    $("colCanvasBg").oninput = (e) => { state.canvas.bg = e.target.value; $("hexCanvasBg").textContent = e.target.value; renderCanvas(); };
    $("chkConnectors").onchange = (e) => { state.canvas.connectors = e.target.checked; $("connectorColorRow").style.display = e.target.checked ? "flex" : "none"; renderCanvas(); };
    $("colConnector").oninput = (e) => { state.canvas.connectorColor = e.target.value; $("hexConnector").textContent = e.target.value; renderCanvas(); };
    $("chkStableMode").onchange = (e) => { state.canvas.stableMode = e.target.checked; };
    $("chkRulers").onchange = (e) => { state.canvas.rulers = e.target.checked; $("rulerUnitsRow").style.display = e.target.checked ? "block" : "none"; renderCanvas(); };
    $("selRulerUnits").onchange = (e) => { state.canvas.rulerUnits = e.target.value; renderCanvas(); };
    $("chkCanvasGrid").onchange = (e) => { state.canvas.grid = e.target.checked; $("canvasGridControls").style.display = e.target.checked ? "block" : "none"; renderCanvas(); };
    $("colCanvasGrid").oninput = (e) => { state.canvas.gridColor = e.target.value; $("hexCanvasGrid").textContent = e.target.value; renderCanvas(); };
    $("rngCanvasGridOp").oninput = (e) => { state.canvas.gridOpacity = parseFloat(e.target.value); $("valCanvasGridOp").textContent = e.target.value; renderCanvas(); };
    $("chkCanvasCite").onchange = (e) => { state.canvas.embedCitation = e.target.checked; renderCanvas(); };

    // Uploads
    $("btnUploadCsv").onclick = () => $("fileCsv").click();
    $("fileCsv").onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const fd = new FormData();
      fd.append("file", f);
      try {
        const res = await apiJson("/api/upload/csv", { method: "POST", body: fd });
        state.userPoints = res;
        $("dataStatusNote").textContent = `Loaded ${res.count} points from ${res.filename}`;
        renderCanvas();
        showToast(`Loaded ${res.count} CSV points`);
      } catch (err) {
        showToast("CSV Error: " + err.message, 5000);
      }
      e.target.value = "";
    };

    $("btnUploadVector").onclick = () => $("fileVector").click();
    $("fileVector").onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const fd = new FormData();
      fd.append("file", f);
      try {
        const res = await apiJson("/api/upload/vector", { method: "POST", body: fd });
        state.frames[state.activeFrame].style.customVectors.push({ name: res.name, geojson: res.geojson, color: "#059669", visible: true });
        syncRightSidebar();
        renderCanvas();
        showToast(`Added vector ${res.name} (${res.count} features)`);
      } catch (err) {
        showToast("Vector Upload Error: " + err.message, 5000);
      }
      e.target.value = "";
    };

    $("btnUploadRaster").onclick = () => $("fileRaster").click();
    $("fileRaster").onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const fd = new FormData();
      fd.append("file", f);
      try {
        const res = await apiJson("/api/upload/raster", { method: "POST", body: fd });
        state.frames[state.activeFrame].style.customRasters.push({ name: res.name, path: res.path, cmap: "viridis", opacity: 0.85 });
        syncRightSidebar();
        await syncFrameBackendLayers(state.activeFrame);
        showToast(`Loaded GeoTIFF ${res.name}`);
      } catch (err) {
        showToast("Raster Upload Error: " + err.message, 5000);
      }
      e.target.value = "";
    };

    // Accordions (Single-open behavior matching app.acadgis.com)
    document.querySelectorAll("#styleAccordions .accordion-head").forEach((head) => {
      head.onclick = () => {
        const item = head.parentElement;
        const wasOpen = item.classList.contains("open");
        document.querySelectorAll("#styleAccordions .accordion-item").forEach((it) => {
          it.classList.remove("open");
          it.querySelector(".accordion-head span:last-child").textContent = "▸";
        });
        if (!wasOpen) {
          item.classList.add("open");
          head.querySelector("span:last-child").textContent = "▾";
        }
      };
    });

    // Right Sidebar Style Controls
    const curStyle = () => state.frames[state.activeFrame].style;
    $("btnZoomIn").onclick = () => { curStyle().zoom = Math.min(8, +(curStyle().zoom + 0.5).toFixed(1)); syncRightSidebar(); renderCanvas(); scheduleFrameLayerSync(state.activeFrame); };
    $("btnZoomOut").onclick = () => { curStyle().zoom = Math.max(-4, +(curStyle().zoom - 0.5).toFixed(1)); syncRightSidebar(); renderCanvas(); scheduleFrameLayerSync(state.activeFrame); };
    $("btnZoomAuto").onclick = () => { curStyle().zoom = 0; syncRightSidebar(); renderCanvas(); scheduleFrameLayerSync(state.activeFrame); };
    $("rngPadding").oninput = (e) => { curStyle().padding = parseInt(e.target.value, 10); $("valPadding").textContent = `${e.target.value}px`; renderCanvas(); scheduleFrameLayerSync(state.activeFrame); };

    $("chkWaterBodies").onchange = (e) => { curStyle().waterBodies = e.target.checked; syncRightSidebar(); scheduleFrameLayerSync(state.activeFrame); };
    $("colWaterBody").oninput = (e) => { curStyle().waterBodyColor = e.target.value; $("hexWaterBody").textContent = e.target.value; renderCanvas(); };
    $("chkWaterways").onchange = (e) => { curStyle().waterways = e.target.checked; syncRightSidebar(); scheduleFrameLayerSync(state.activeFrame); };
    $("selWaterwaysSrc").onchange = (e) => { curStyle().waterwaysSource = e.target.value; scheduleFrameLayerSync(state.activeFrame); };
    $("colRiver").oninput = (e) => { curStyle().riverColor = e.target.value; $("hexRiver").textContent = e.target.value; renderCanvas(); };
    $("rngRiverW").oninput = (e) => { curStyle().riverWeight = parseFloat(e.target.value); $("valRiverW").textContent = e.target.value; renderCanvas(); };
    $("rngRiverOp").oninput = (e) => { curStyle().riverOpacity = parseFloat(e.target.value); $("valRiverOp").textContent = e.target.value; renderCanvas(); };

    $("chkSubregions").onchange = (e) => { curStyle().subregions = e.target.checked; syncRightSidebar(); renderCanvas(); };
    $("colSubBorder").oninput = (e) => { curStyle().subBorderColor = e.target.value; $("hexSubBorder").textContent = e.target.value; renderCanvas(); };
    $("rngSubWeight").oninput = (e) => { curStyle().subBorderWeight = parseFloat(e.target.value); $("valSubWeight").textContent = `${parseFloat(e.target.value).toFixed(1)}px`; renderCanvas(); };
    $("chkRegLabels").onchange = (e) => { curStyle().regLabels = e.target.checked; syncRightSidebar(); renderCanvas(); };
    $("colRegLabel").oninput = (e) => { curStyle().regLabelColor = e.target.value; $("hexRegLabel").textContent = e.target.value; renderCanvas(); };
    $("rngRegLabelSize").oninput = (e) => { curStyle().regLabelSize = parseInt(e.target.value, 10); $("valRegLabelSize").textContent = `${e.target.value}px`; renderCanvas(); };
    $("chkRegionFills").onchange = (e) => { curStyle().regionFills = e.target.checked; syncRightSidebar(); renderCanvas(); };
    $("rngFillOp").oninput = (e) => { curStyle().fillOpacity = parseFloat(e.target.value); $("valFillOp").textContent = e.target.value; renderCanvas(); };

    $("chkClipArea").onchange = (e) => { curStyle().clipToArea = e.target.checked; scheduleFrameLayerSync(state.activeFrame); };
    $("chkTerrain").onchange = (e) => { curStyle().terrain = e.target.checked; syncRightSidebar(); scheduleFrameLayerSync(state.activeFrame); };
    $("selTerrainStyle").onchange = (e) => { curStyle().terrainStyle = e.target.value; scheduleFrameLayerSync(state.activeFrame); };
    $("rngTerrainOp").oninput = (e) => { curStyle().terrainOpacity = parseFloat(e.target.value); $("valTerrainOp").textContent = e.target.value; scheduleFrameLayerSync(state.activeFrame); };
    $("chkLandcover").onchange = (e) => { curStyle().landcover = e.target.checked; syncRightSidebar(); scheduleFrameLayerSync(state.activeFrame); };
    $("rngLandcoverOp").oninput = (e) => { curStyle().landcoverOpacity = parseFloat(e.target.value); $("valLandcoverOp").textContent = e.target.value; scheduleFrameLayerSync(state.activeFrame); };
    $("chkNdvi").onchange = (e) => { curStyle().ndvi = e.target.checked; syncRightSidebar(); scheduleFrameLayerSync(state.activeFrame); };
    $("rngNdviOp").oninput = (e) => { curStyle().ndviOpacity = parseFloat(e.target.value); $("valNdviOp").textContent = e.target.value; scheduleFrameLayerSync(state.activeFrame); };
    $("chkRoads").onchange = (e) => { curStyle().roads = e.target.checked; syncRightSidebar(); scheduleFrameLayerSync(state.activeFrame); };
    $("colRoads").oninput = (e) => { curStyle().roadColor = e.target.value; $("hexRoads").textContent = e.target.value; renderCanvas(); };
    $("rngRoadsOp").oninput = (e) => { curStyle().roadOpacity = parseFloat(e.target.value); $("valRoadsOp").textContent = e.target.value; renderCanvas(); };
    $("chkMedRoads").onchange = (e) => { curStyle().includeMediumRoads = e.target.checked; scheduleFrameLayerSync(state.activeFrame); };
    $("chkCities").onchange = (e) => { curStyle().cities = e.target.checked; syncRightSidebar(); scheduleFrameLayerSync(state.activeFrame); };
    $("rngMaxCities").onchange = (e) => { curStyle().maxCities = parseInt(e.target.value, 10); $("valMaxCities").textContent = e.target.value; scheduleFrameLayerSync(state.activeFrame); };
    $("rngCitySize").oninput = (e) => { curStyle().citySize = parseFloat(e.target.value); $("valCitySize").textContent = e.target.value; renderCanvas(); };
    $("chkCityNames").onchange = (e) => { curStyle().cityNames = e.target.checked; renderCanvas(); };
    $("rngCityLabelSize").oninput = (e) => { curStyle().cityLabelSize = parseFloat(e.target.value); $("valCityLabelSize").textContent = e.target.value; renderCanvas(); };
    $("colCities").oninput = (e) => { curStyle().cityColor = e.target.value; $("hexCities").textContent = e.target.value; renderCanvas(); };

    $("selBasemap").onchange = (e) => { curStyle().basemap = e.target.value; scheduleFrameLayerSync(state.activeFrame); };

    $("colMainBound").oninput = (e) => { curStyle().mainBoundColor = e.target.value; $("hexMainBound").textContent = e.target.value; renderCanvas(); };
    $("rngMainWidth").oninput = (e) => { curStyle().mainBoundWidth = parseFloat(e.target.value); $("valMainWidth").textContent = `${e.target.value}px`; renderCanvas(); };
    $("colMainFill").oninput = (e) => { curStyle().mainFillColor = e.target.value; $("hexMainFill").textContent = e.target.value; renderCanvas(); };
    $("rngMainOp").oninput = (e) => { curStyle().mainFillOpacity = parseFloat(e.target.value); $("valMainOp").textContent = e.target.value; renderCanvas(); };
    $("colHighlight").oninput = (e) => { curStyle().highlightColor = e.target.value; $("hexHighlight").textContent = e.target.value; renderCanvas(); };

    $("selBorderStyle").onchange = (e) => { curStyle().borderStyle = e.target.value; renderCanvas(); };
    $("colFrameBorder").oninput = (e) => { curStyle().borderColor = e.target.value; $("hexFrameBorder").textContent = e.target.value; renderCanvas(); };
    $("rngFrameBorderW").oninput = (e) => { curStyle().borderWidth = parseFloat(e.target.value); $("valFrameBorderW").textContent = `${e.target.value}px`; renderCanvas(); };

    $("chkGridLines").onchange = (e) => { curStyle().gridLines = e.target.checked; renderCanvas(); };
    document.querySelectorAll("#gridDensityPills .pill-btn").forEach((b) => {
      b.onclick = () => { curStyle().gridDensity = b.dataset.density; syncRightSidebar(); renderCanvas(); };
    });
    $("colGridLine").oninput = (e) => { curStyle().gridColor = e.target.value; $("hexGridLine").textContent = e.target.value; renderCanvas(); };
    $("rngGridOp").oninput = (e) => { curStyle().gridOpacity = parseFloat(e.target.value); $("valGridOp").textContent = e.target.value; renderCanvas(); };
    $("rngGridLblSize").oninput = (e) => { curStyle().gridLabelSize = parseFloat(e.target.value); $("valGridLblSize").textContent = `${e.target.value}px`; renderCanvas(); };
    $("rngGridPad").oninput = (e) => { curStyle().gridLabelPad = parseInt(e.target.value, 10); $("valGridPad").textContent = `${e.target.value}px`; renderCanvas(); };
    $("chkGridBold").onchange = (e) => { curStyle().gridBold = e.target.checked; renderCanvas(); };
    $("chkGridRotX").onchange = (e) => { curStyle().gridRotX = e.target.checked; renderCanvas(); };
    $("chkGridRotY").onchange = (e) => { curStyle().gridRotY = e.target.checked; renderCanvas(); };
    document.querySelectorAll("#gridSidesPills .pill-btn").forEach((b) => {
      b.onclick = () => { curStyle().gridSides[b.dataset.side] = !curStyle().gridSides[b.dataset.side]; syncRightSidebar(); renderCanvas(); };
    });

    $("chkLegend").onchange = (e) => { curStyle().legendOn = e.target.checked; syncRightSidebar(); renderCanvas(); };
    $("rngLegFont").oninput = (e) => { curStyle().legendFontSize = parseInt(e.target.value, 10); $("valLegFont").textContent = `${e.target.value}px`; renderCanvas(); };
    $("colLegBorder").oninput = (e) => { curStyle().legendBorderColor = e.target.value; $("hexLegBorder").textContent = e.target.value; renderCanvas(); };
    $("rngLegBorderW").oninput = (e) => { curStyle().legendBorderWidth = parseFloat(e.target.value); $("valLegBorderW").textContent = `${e.target.value}px`; renderCanvas(); };
    $("btnAddLegendEntry").onclick = () => { curStyle().legendItems.push({ color: "#10b981", label: "New Class" }); renderLegendItemsEditor(); renderCanvas(); };

    $("chkCentroids").onchange = (e) => { curStyle().centroidsOn = e.target.checked; syncRightSidebar(); renderCanvas(); };
    $("rngDotSize").oninput = (e) => { curStyle().dotSize = parseFloat(e.target.value); $("valDotSize").textContent = `${e.target.value}px`; renderCanvas(); };
    $("rngDotOp").oninput = (e) => { curStyle().dotOpacity = parseFloat(e.target.value); $("valDotOp").textContent = e.target.value; renderCanvas(); };
    $("btnDotMode").onclick = () => { curStyle().dotMode = curStyle().dotMode === "fixed" ? "match" : "fixed"; syncRightSidebar(); renderCanvas(); };
    $("colDotFixed").oninput = (e) => { curStyle().dotFixedColor = e.target.value; $("hexDotFixed").textContent = e.target.value; renderCanvas(); };

    $("chkNorthArrow").onchange = (e) => { curStyle().northArrowOn = e.target.checked; syncRightSidebar(); renderCanvas(); };
    $("selNorthStyle").onchange = (e) => { curStyle().northStyle = e.target.value; renderCanvas(); };
    $("colNorth").oninput = (e) => { curStyle().northColor = e.target.value; $("hexNorth").textContent = e.target.value; renderCanvas(); };
    $("rngNorthSize").oninput = (e) => { curStyle().northSize = parseFloat(e.target.value); $("valNorthSize").textContent = `${e.target.value}x`; renderCanvas(); };

    $("chkScaleBar").onchange = (e) => { curStyle().scaleBarOn = e.target.checked; syncRightSidebar(); renderCanvas(); };
    $("selScaleStyle").onchange = (e) => { curStyle().scaleStyle = e.target.value; renderCanvas(); };
    $("colScale").oninput = (e) => { curStyle().scaleColor = e.target.value; $("hexScale").textContent = e.target.value; renderCanvas(); };
    $("rngScaleScaler").oninput = (e) => { curStyle().scaleScaler = parseFloat(e.target.value); $("valScaleScaler").textContent = e.target.value; renderCanvas(); };

    $("chkMapTitle").onchange = (e) => { curStyle().titleOn = e.target.checked; renderCanvas(); };
    $("inpMapTitle").oninput = (e) => { curStyle().titleText = e.target.value; renderCanvas(); };

    // Top Drawing Toolbar
    document.querySelectorAll("#drawingTools .tool-btn").forEach((btn) => {
      btn.onclick = () => {
        document.querySelectorAll("#drawingTools .tool-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.tool = btn.dataset.tool;
        polyPoints = [];
        $("wrapFill").style.display = ["rect", "polygon", "circle", "icon"].includes(state.tool) ? "inline-flex" : "none";
        $("wrapIconKind").style.display = state.tool === "icon" ? "inline-flex" : "none";
        $("wrapTextOpts").style.display = state.tool === "text" ? "inline-flex" : "none";
        $("wrapStroke").style.display = state.tool === "text" ? "none" : "inline-flex";
      };
    });
    $("toolColor").oninput = (e) => { state.toolOpts.color = e.target.value; };
    $("toolFillColor").oninput = (e) => { state.toolOpts.fillColor = e.target.value; };
    $("btnToolFillToggle").onclick = () => {
      state.toolOpts.fillOn = !state.toolOpts.fillOn;
      $("btnToolFillToggle").textContent = state.toolOpts.fillOn ? "On" : "Off";
      $("btnToolFillToggle").classList.toggle("btn-primary", state.toolOpts.fillOn);
    };
    $("toolWidth").oninput = (e) => { state.toolOpts.width = parseFloat(e.target.value); };
    $("toolIconKind").onchange = (e) => { state.toolOpts.iconKind = e.target.value; };
    $("toolTextSize").onchange = (e) => { state.toolOpts.textSize = parseInt(e.target.value, 10) || 12; };
    $("toolTextFont").onchange = (e) => { state.toolOpts.textFont = e.target.value; };

    const doUndo = () => {
      if (!state.undoStack.length) return;
      state.redoStack.push(JSON.stringify(state.annotations));
      state.annotations = JSON.parse(state.undoStack.pop());
      updateHistoryButtons();
      renderCanvas();
    };
    const doRedo = () => {
      if (!state.redoStack.length) return;
      state.undoStack.push(JSON.stringify(state.annotations));
      state.annotations = JSON.parse(state.redoStack.pop());
      updateHistoryButtons();
      renderCanvas();
    };
    $("btnUndo").onclick = doUndo;
    $("btnRedo").onclick = doRedo;
    $("btnDeleteSelected").onclick = () => {
      if (state.selectedTarget?.type === "ann") {
        pushUndo();
        state.annotations.splice(state.selectedTarget.index, 1);
        state.selectedTarget = { type: "frame", index: state.activeFrame };
        updateHistoryButtons();
        renderCanvas();
      }
    };
    window.addEventListener("keydown", (e) => {
      if (e.ctrlKey && e.key.toLowerCase() === "z" && !e.shiftKey) { e.preventDefault(); doUndo(); }
      else if ((e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "z") || (e.ctrlKey && e.key.toLowerCase() === "y")) { e.preventDefault(); doRedo(); }
      else if (e.key === "Delete" && state.selectedTarget?.type === "ann") { $("btnDeleteSelected").click(); }
    });

    // Modals & Citation Actions
    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.onclick = () => $(btn.dataset.close).classList.add("hidden");
    });
    const openAbout = () => $("modalAbout").classList.remove("hidden");
    $("btnOpenAbout").onclick = openAbout;
    $("btnTopCitation").onclick = openAbout;
    $("btnBannerCite").onclick = openAbout;
    $("btnStartMapping").onclick = () => $("modalAbout").classList.add("hidden");
    $("btnCopyApa").onclick = () => { navigator.clipboard.writeText($("txtCiteApa").textContent); showToast("APA citation copied!"); };
    $("btnCopyBibtex").onclick = () => { navigator.clipboard.writeText($("txtCiteBibtex").textContent); showToast("BibTeX copied!"); };

    // Auth & Saved Projects Modal
    const openAuthModal = () => {
      $("loginErrorMsg").style.display = "none";
      $("regErrorMsg").style.display = "none";
      $("profMsg").style.display = "none";
      $("modalAuth").classList.remove("hidden");
      if (state.auth.authenticated) refreshSavedProjects();
    };
    $("btnAccountPill").onclick = openAuthModal;
    $("btnWelcomeAuth").onclick = () => {
      $("modalAbout").classList.add("hidden");
      openAuthModal();
    };
    $("tabAuthLogin").onclick = () => {
      $("tabAuthLogin").classList.add("active");
      $("tabAuthRegister").classList.remove("active");
      $("formLogin").style.display = "flex";
      $("formRegister").style.display = "none";
    };
    $("tabAuthRegister").onclick = () => {
      $("tabAuthRegister").classList.add("active");
      $("tabAuthLogin").classList.remove("active");
      $("formRegister").style.display = "flex";
      $("formLogin").style.display = "none";
    };
    $("tabUserProjects").onclick = () => {
      $("tabUserProjects").classList.add("active");
      $("tabUserProfile").classList.remove("active");
      $("paneUserProjects").style.display = "flex";
      $("formProfile").style.display = "none";
      refreshSavedProjects();
    };
    $("tabUserProfile").onclick = () => {
      $("tabUserProfile").classList.add("active");
      $("tabUserProjects").classList.remove("active");
      $("formProfile").style.display = "flex";
      $("paneUserProjects").style.display = "none";
    };

    $("formLogin").onsubmit = async (e) => {
      e.preventDefault();
      $("loginErrorMsg").style.display = "none";
      try {
        const res = await apiJson("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            identifier: $("inpLoginId").value.trim(),
            password: $("inpLoginPass").value,
            rememberMe: $("chkLoginRemember").checked,
          }),
        });
        updateAuthState(res);
        $("inpLoginPass").value = "";
        await refreshSavedProjects();
        showToast(`Welcome back, ${res.user.displayName}`);
      } catch (err) {
        $("loginErrorMsg").textContent = err.message;
        $("loginErrorMsg").style.display = "block";
      }
    };

    $("formRegister").onsubmit = async (e) => {
      e.preventDefault();
      $("regErrorMsg").style.display = "none";
      try {
        const res = await apiJson("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: $("inpRegUser").value.trim(),
            email: $("inpRegEmail").value.trim(),
            displayName: $("inpRegName").value.trim(),
            affiliation: $("inpRegAff").value.trim(),
            password: $("inpRegPass").value,
            rememberMe: $("chkRegRemember").checked,
          }),
        });
        updateAuthState(res);
        $("inpRegPass").value = "";
        await refreshSavedProjects();
        showToast(`Account created — signed in as ${res.user.displayName}`);
      } catch (err) {
        $("regErrorMsg").textContent = err.message;
        $("regErrorMsg").style.display = "block";
      }
    };

    $("btnContinueGuest").onclick = async () => {
      const res = await apiJson("/api/auth/guest", { method: "POST" });
      updateAuthState(res);
      $("modalAuth").classList.add("hidden");
      showToast("Continuing in Guest mode");
    };

    $("btnSignOut").onclick = async () => {
      const res = await apiJson("/api/auth/logout", { method: "POST" });
      updateAuthState(res);
      showToast("Signed out — switched to Guest mode");
    };

    $("formProfile").onsubmit = async (e) => {
      e.preventDefault();
      const msgEl = $("profMsg");
      msgEl.style.display = "none";
      try {
        const res = await apiJson("/api/auth/profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            displayName: $("inpProfName").value.trim(),
            affiliation: $("inpProfAff").value.trim(),
            currentPassword: $("inpProfCurPass").value || null,
            newPassword: $("inpProfNewPass").value || null,
          }),
        });
        updateAuthState({ authenticated: true, mode: "user", user: res.user });
        $("inpProfCurPass").value = "";
        $("inpProfNewPass").value = "";
        msgEl.style.color = "var(--accent)";
        msgEl.textContent = "Profile updated.";
        msgEl.style.display = "block";
      } catch (err) {
        msgEl.style.color = "#f87171";
        msgEl.textContent = err.message;
        msgEl.style.display = "block";
      }
    };

    $("btnSaveProject").onclick = async () => {
      const name = $("inpSaveProjName").value.trim() || `${state.location.country || "Study Area"} (${state.template})`;
      try {
        await apiJson("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            template: state.template,
            country: state.location.country || "",
            state: serializeProjectState(),
          }),
        });
        $("inpSaveProjName").value = "";
        await refreshSavedProjects();
        showToast(`Saved project "${name}"`);
      } catch (err) {
        showToast("Save failed: " + err.message, 4000);
      }
    };

    // Internet GIS Downloader Modal
    const openDl = () => {
      $("modalDownloader").classList.remove("hidden");
      if (!$("dlCountry").value && state.location.country) $("dlCountry").value = state.location.country;
      if (!$("dlWithin").value && state.location.level1) $("dlWithin").value = state.location.level1;
      refreshCacheLibrary();
    };
    $("btnOpenDownloader").onclick = openDl;
    $("btnTopDownloader").onclick = openDl;
    document.querySelectorAll("[data-dltab]").forEach((b) => {
      b.onclick = () => {
        document.querySelectorAll("[data-dltab]").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        $("dlTabDatasets").style.display = b.dataset.dltab === "datasets" ? "block" : "none";
        $("dlTabCustomUrl").style.display = b.dataset.dltab === "customurl" ? "block" : "none";
        $("dlTabLibrary").style.display = b.dataset.dltab === "library" ? "block" : "none";
        if (b.dataset.dltab === "library") refreshCacheLibrary();
      };
    });

    $("btnDlGadm").onclick = () => {
      const c = $("dlCountry").value;
      if (!c) return showToast("Select a country first");
      runDownload("/api/download/gadm", { country: c, level: parseInt($("dlGadmLevel").value, 10), within: $("dlWithin").value.trim() || null, format: $("dlGadmFmt").value });
    };
    $("btnDlDem").onclick = () => {
      const c = $("dlCountry").value;
      if (!c) return showToast("Select a country first");
      runDownload("/api/download/dem", { area: c, within: $("dlWithin").value.trim() || null });
    };
    $("btnDlWorldcover").onclick = () => {
      const c = $("dlCountry").value;
      if (!c) return showToast("Select a country first");
      runDownload("/api/download/worldcover", { area: c, within: $("dlWithin").value.trim() || null, year: parseInt($("dlWcYear").value, 10) });
    };
    $("btnDlNdvi").onclick = () => {
      const c = $("dlCountry").value;
      if (!c) return showToast("Select a country first");
      runDownload("/api/download/ndvi", { area: c, within: $("dlWithin").value.trim() || null, start: $("dlNdviStart").value.trim(), end: $("dlNdviEnd").value.trim() });
    };
    $("btnDlOsmRivers").onclick = () => {
      const c = $("dlCountry").value;
      if (!c) return showToast("Select a country first");
      runDownload("/api/download/osm", { kind: "rivers", area: c, within: $("dlWithin").value.trim() || null });
    };
    $("btnDlOsmRoads").onclick = () => {
      const c = $("dlCountry").value;
      if (!c) return showToast("Select a country first");
      runDownload("/api/download/osm", { kind: "roads", area: c, within: $("dlWithin").value.trim() || null });
    };
    $("btnDlNeRivers").onclick = () => runDownload("/api/download/natural-earth", { dataset: "rivers_10m" });
    $("btnDlNeLakes").onclick = () => runDownload("/api/download/natural-earth", { dataset: "lakes_10m" });
    $("btnDlNeCities").onclick = () => runDownload("/api/download/natural-earth", { dataset: "cities_10m" });
    $("btnDlCustomUrl").onclick = () => {
      const u = $("inpCustomUrl").value.trim();
      if (!u) return showToast("Enter a valid URL");
      runDownload("/api/download/url", { url: u, filename: $("inpCustomFname").value.trim() || null }, "dlUrlMsg");
    };
    $("btnRefreshCache").onclick = refreshCacheLibrary;
    $("btnOpenCacheFolder").onclick = () => apiJson("/api/cache/open-folder", { method: "POST" });

    // Export Modal
    const openExport = (fmt) => {
      state.exportFmt = fmt;
      $("exportModalTitle").textContent = `Export ${fmt.toUpperCase()}`;
      $("exportQualityWrap").style.display = fmt === "svg" ? "none" : "flex";
      $("exportSvgNotice").style.display = fmt === "svg" ? "block" : "none";
      $("modalExport").classList.remove("hidden");
    };
    $("btnExportPng").onclick = () => openExport("png");
    $("btnExportPdf").onclick = () => openExport("pdf");
    $("btnExportSvg").onclick = () => openExport("svg");
    document.querySelectorAll("#exportQualityWrap .quality-card").forEach((card) => {
      card.onclick = () => {
        document.querySelectorAll("#exportQualityWrap .quality-card").forEach((c) => {
          c.classList.remove("active");
          c.querySelector("span:last-child").textContent = "○";
        });
        card.classList.add("active");
        card.querySelector("span:last-child").textContent = "●";
        state.exportQuality = card.dataset.quality;
      };
    });
    $("btnConfirmExport").onclick = performExport;

    // Cache Purge & Reset
    $("btnPurgeCache").onclick = async () => {
      const res = await apiJson("/api/cache/purge", { method: "POST" });
      showToast(`Purged ${res.removedFiles} cached file(s)`);
    };
    $("btnReset").onclick = () => {
      state.annotations = [];
      state.userPoints = null;
      state.undoStack = [];
      state.redoStack = [];
      $("selCountry").value = "";
      onCountryChanged("");
      initFramesForTemplate(state.template, false);
      renderCanvas();
      showToast("Workspace reset");
    };

    renderCanvas();
  }

  window.addEventListener("DOMContentLoaded", boot);
})();
