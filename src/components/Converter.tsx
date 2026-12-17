"use client";

import { useEffect, useRef } from "react";
import en from "@/lib/converter-en.json";

// The converter logic lives in plain browser scripts under /public/roas (parser, strings, samples, UI).
// They are the same files covered by tests/converter/test.js. Nothing here sends data anywhere.
const SCRIPTS = ["/roas/parser.js", "/roas/i18n.js", "/roas/sample-data.js", "/roas/app.js"];
const VERSION = "2026-12-16";

declare global {
  interface Window {
    ROASMount?: (root: HTMLElement) => () => void;
  }
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[data-roas="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded) return resolve();
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error(src)));
      return;
    }
    const s = document.createElement("script");
    s.src = `${src}?v=${VERSION}`;
    s.async = false;
    s.dataset.roas = src;
    s.onload = () => {
      s.dataset.loaded = "1";
      resolve();
    };
    s.onerror = () => reject(new Error(src));
    document.body.appendChild(s);
  });
}

export default function Converter() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    (async () => {
      for (const src of SCRIPTS) await loadScript(src);
      const root = ref.current;
      if (cancelled || !root || root.dataset.mounted || !window.ROASMount) return;
      root.dataset.mounted = "1";
      cleanup = window.ROASMount(root);
    })().catch((err) => console.error("ROAS converter failed to load", err));
    return () => {
      cancelled = true;
      if (cleanup) cleanup();
    };
  }, []);

  return (
    <div className="roas-app google-adsense-content-exclude" id="roas-app" ref={ref}>
      <header className="top no-print">
        <div className="wrap bar">
          {/* Visually hidden, so the page keeps one h1 without repeating the logo text on screen. */}
          <h1 className="sr-only-heading">ROAS: Free Airbnb Earnings CSV Converter and Owner Statements</h1>
          <label className="lang">
            <span data-i18n="langLabel">{en.langLabel}</span>{" "}
            <select id="langSel" aria-label="Language" defaultValue="en">
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="pt">Português</option>
              <option value="it">Italiano</option>
              <option value="el">Ελληνικά</option>
            </select>
          </label>
        </div>
      </header>
      <div className="wrap">
        <p className="tagline no-print" data-i18n="tagline">{en.tagline}</p>
        <section className="privacy no-print" aria-labelledby="pvt">
          <strong id="pvt" data-i18n="privacyBadge">{en.privacyBadge}</strong>
          <p data-i18n="privacy">{en.privacy}</p>
        </section>
        <p className="ads-note no-print">
          <span data-i18n="adsNote">{en.adsNote}</span>{" "}
          <a href="/privacy-policy" data-i18n="adsNoteLink">{en.adsNoteLink}</a><span data-i18n="adsNoteEnd">{en.adsNoteEnd}</span>{" "}
          <span data-i18n="adsNoteCsv">{en.adsNoteCsv}</span>
        </p>

        <section className="upload no-print">
          <div id="dropzone" className="dropzone">
            <p className="dz-title" data-i18n="dropTitle">{en.dropTitle}</p>
            <p>
              <span data-i18n="dropOr">{en.dropOr}</span>{" "}
              <button type="button" className="btn primary" id="pickBtn" data-i18n="choose">{en.choose}</button>
            </p>
            <input type="file" id="fileInput" accept=".csv,.txt,text/csv" multiple hidden />
          </div>
          <p className="samples">
            <span data-i18n="sampleTitle">{en.sampleTitle}</span>
            <button type="button" className="btn" data-sample="en" data-i18n="sampleEn">{en.sampleEn}</button>
            <button type="button" className="btn" data-sample="es" data-i18n="sampleEs">{en.sampleEs}</button>
            <button type="button" className="btn" data-sample="legacy" data-i18n="sampleLegacy">{en.sampleLegacy}</button>
            <button type="button" className="btn link" id="clearBtn" data-i18n="clear" hidden>{en.clear}</button>
          </p>
          <details className="how">
            <summary data-i18n="howTitle">{en.howTitle}</summary>
            <p data-i18n="howBody">{en.howBody}</p>
          </details>
        </section>

        <section id="results" hidden>
          <div className="no-print">
            <h2 data-i18n="filesRead">{en.filesRead}</h2>
            <div id="filesList"></div>
            <div id="summary"></div>
          </div>
          <div id="tabs" hidden>
            <div id="tabbar" className="tabbar no-print" role="tablist"></div>
            <div id="options" className="options no-print"></div>
            <div id="panel" className="panel"></div>
          </div>
        </section>
      </div>
      <div className="wrap foot no-print">
        <p data-i18n="footer">{en.footer}</p>
      </div>
      <noscript>
        <div className="wrap"><p>This converter needs JavaScript. It runs only in your browser and does not upload your file.</p></div>
      </noscript>
    </div>
  );
}
