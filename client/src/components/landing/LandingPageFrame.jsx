/**
 * LandingPageFrame — React port of ThreeUI's LandingPageFrame.tsx
 *
 * Renders an iframe that loads an authored Three.js page and optionally
 * isolates a single canvas element for use as a full-viewport background.
 *
 * When backgroundCanvasSelector is provided:
 *   - All body content except the canvas is hidden via injected CSS
 *   - The canvas is stretched to fill the viewport (position: fixed)
 *   - A resize event is dispatched so the renderer remeasures
 *
 * When backgroundCanvasSelector is omitted the full authored page is shown.
 */
import { useEffect, useRef, useState } from "react";

const BACKGROUND_STYLE_ID = "threeui-background-presentation";

/**
 * Injects presentation CSS into the iframe's document so only the chosen
 * canvas is visible, filling the full viewport.
 */
export function applyBackgroundPresentation(frame, backgroundCanvasSelector) {
  const doc = frame?.contentDocument;
  if (!doc) return;

  // Clean up any previous presentation state
  doc.getElementById(BACKGROUND_STYLE_ID)?.remove();
  doc.querySelectorAll("[data-threeui-background-layer]").forEach((el) => {
    el.removeAttribute("data-threeui-background-layer");
    el.removeAttribute("data-threeui-background-fill");
  });

  if (!backgroundCanvasSelector) {
    doc.documentElement.removeAttribute("data-threeui-presentation");
    return;
  }

  const canvas = doc.querySelector(backgroundCanvasSelector);
  if (!canvas) return;

  canvas.setAttribute("data-threeui-background-layer", "");
  canvas.setAttribute("data-threeui-background-fill", "");

  doc.documentElement.setAttribute("data-threeui-presentation", "background");

  const style = doc.createElement("style");
  style.id = BACKGROUND_STYLE_ID;
  style.textContent = `
    html[data-threeui-presentation="background"],
    html[data-threeui-presentation="background"] body {
      width: 100% !important;
      height: 100% !important;
      min-height: 100% !important;
      overflow: hidden !important;
    }
    html[data-threeui-presentation="background"] body * {
      visibility: hidden !important;
      pointer-events: none !important;
    }
    html[data-threeui-presentation="background"] [data-threeui-background-layer],
    html[data-threeui-presentation="background"] [data-threeui-background-layer] * {
      visibility: visible !important;
    }
    html[data-threeui-presentation="background"] [data-threeui-background-fill] {
      position: fixed !important;
      inset: 0 !important;
      width: 100vw !important;
      height: 100vh !important;
      max-width: none !important;
      max-height: none !important;
      margin: 0 !important;
      transform: none !important;
    }
  `;
  doc.head.appendChild(style);

  // Re-run the authored resize path now that the canvas is full-frame
  frame.contentWindow?.requestAnimationFrame(() => {
    frame.contentWindow?.dispatchEvent(new Event("resize"));
  });
}

/**
 * @param {object} props
 * @param {string}  props.sourceUrl               URL of the authored HTML page (served from /public)
 * @param {string}  [props.backgroundCanvasSelector] CSS selector for the WebGL canvas to isolate
 * @param {string}  [props.className]
 * @param {object}  [props.style]
 * @param {string}  props.title                   iframe title (accessibility)
 */
export function LandingPageFrame({
  sourceUrl,
  backgroundCanvasSelector,
  className = "",
  style,
  title,
}) {
  const [ready, setReady] = useState(false);
  const frameRef = useRef(null);

  useEffect(() => {
    applyBackgroundPresentation(frameRef.current, backgroundCanvasSelector);
  }, [backgroundCanvasSelector]);

  return (
    <div
      className={`threeui-background landing-page-frame${className ? ` ${className}` : ""}`}
      style={{
        position: "relative",
        overflow: "hidden",
        background: "#080808",
        pointerEvents: "auto",
        ...style,
      }}
    >
      <iframe
        ref={frameRef}
        title={title}
        src={sourceUrl}
        // allow-same-origin is required so we can inject CSS into the frame document
        sandbox="allow-downloads allow-forms allow-modals allow-popups allow-same-origin allow-scripts"
        loading="eager"
        onLoad={(event) => {
          applyBackgroundPresentation(event.currentTarget, backgroundCanvasSelector);
          setReady(true);
        }}
        style={{
          position: "absolute",
          inset: 0,
          display: "block",
          width: "100%",
          height: "100%",
          border: 0,
          background: "#080808",
          // Seal the frame until the canvas is isolated so no authored page chrome flashes
          opacity: backgroundCanvasSelector && !ready ? 0 : 1,
          transition: "opacity 0.6s ease",
          pointerEvents: backgroundCanvasSelector && !ready ? "none" : "auto",
        }}
      />
    </div>
  );
}
