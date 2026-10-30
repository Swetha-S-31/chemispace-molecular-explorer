import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
let loading: Promise<Any> | null = null;
function load3Dmol(): Promise<Any> {
  const w = window as Any;
  if (w.$3Dmol) return Promise.resolve(w.$3Dmol);
  if (loading) return loading;
  loading = new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/3dmol@2.4.2/build/3Dmol-min.js";
    s.onload = () => res(w.$3Dmol);
    s.onerror = () => {
      loading = null;
      rej(new Error("Could not load the 3D viewer library."));
    };
    document.head.appendChild(s);
  });
  return loading;
}

export type Style3D = "ballstick" | "stick" | "sphere" | "line" | "cpk-small";
export interface ViewerOpts {
  style: Style3D;
  showH: boolean;
  labels: "none" | "element" | "index";
  surface: boolean;
  colorScheme: "default" | "Jmol" | "rasmol";
  selected: number[];
  highlight: number[];
}
export interface AtomInfo {
  index: number;
  elem: string;
  x: number;
  y: number;
  z: number;
}
export interface ViewerHandle {
  reset: () => void;
  png: () => string;
  fullscreen: () => void;
}

export const Viewer3D = forwardRef<ViewerHandle, { sdf: string; opts: ViewerOpts; onPick?: (a: AtomInfo) => void; height?: number }>(
  function Viewer3D({ sdf, opts, onPick, height = 520 }, ref) {
    const el = useRef<HTMLDivElement>(null);
    const viewer = useRef<Any>(null);
    const [err, setErr] = useState<string | null>(null);
    const [ready, setReady] = useState(false);
    const pickRef = useRef(onPick);
    pickRef.current = onPick;

    useImperativeHandle(ref, () => ({
      reset: () => {
        viewer.current?.zoomTo();
        viewer.current?.render();
      },
      png: () => viewer.current?.pngURI() ?? "",
      fullscreen: () => el.current?.requestFullscreen?.(),
    }));

    useEffect(() => {
      let alive = true;
      load3Dmol().then(
        ($3Dmol) => {
          if (!alive || !el.current) return;
          viewer.current = $3Dmol.createViewer(el.current, { backgroundColor: "#09090B", antialias: true });
          setReady(true);
        },
        (e) => setErr(e.message),
      );
      return () => {
        alive = false;
        viewer.current?.clear?.();
      };
    }, []);

    useEffect(() => {
      const v = viewer.current;
      if (!v || !ready) return;
      const w = window as Any;
      v.removeAllModels();
      v.removeAllSurfaces();
      v.removeAllLabels();
      const m = v.addModel(sdf, "sdf");
      const scheme = opts.colorScheme === "default" ? "default" : opts.colorScheme;
      const colorscheme = scheme === "default" ? undefined : scheme;
      const base: Record<string, Any> = {
        ballstick: { stick: { radius: 0.14, colorscheme }, sphere: { scale: 0.25, colorscheme } },
        stick: { stick: { radius: 0.18, colorscheme } },
        sphere: { sphere: { colorscheme } },
        "cpk-small": { sphere: { scale: 0.45, colorscheme } },
        line: { line: { linewidth: 2, colorscheme } },
      };
      v.setStyle({}, base[opts.style]);
      if (!opts.showH) v.setStyle({ elem: "H" }, {});
      const hl = [...opts.highlight];
      if (hl.length) v.addStyle({ index: hl }, { sphere: { scale: 0.32, color: "#FBBF24", opacity: 0.85 } });
      if (opts.selected.length) v.addStyle({ index: opts.selected }, { sphere: { scale: 0.36, color: "#A78BFA" } });
      if (opts.labels !== "none") {
        m.selectedAtoms(opts.showH ? {} : { not: { elem: "H" } }).forEach((a: Any) =>
          v.addLabel(opts.labels === "index" ? String(a.index) : a.elem, {
            position: a,
            fontSize: 11,
            fontColor: "#F4F4F5",
            backgroundColor: "#202024",
            backgroundOpacity: 0.75,
            inFront: true,
          }),
        );
      }
      v.setClickable({}, true, (a: Any) => pickRef.current?.({ index: a.index, elem: a.elem, x: a.x, y: a.y, z: a.z }));
      if (opts.surface) v.addSurface(w.$3Dmol.SurfaceType.VDW, { opacity: 0.6, color: "#60A5FA" });
      v.zoomTo();
      v.render();
    }, [sdf, ready, opts]);

    return (
      <div className="relative w-full overflow-hidden mol-canvas" style={{ height }}>
        {!ready && !err && <Skeleton className="absolute inset-0" />}
        {err && <div className="p-6 text-sm text-destructive">{err}</div>}
        <div ref={el} className="absolute inset-0" />
      </div>
    );
  },
);
