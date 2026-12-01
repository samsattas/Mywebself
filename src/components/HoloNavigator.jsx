import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

const PRIMARY = new THREE.Color("hsl(190, 38%, 52%)");
const EXIT_DURATION = 0.45;
const ENTER_DURATION = 0.6;
const ZOOM_IN = 4;
const ZOOM_OUT = 0.15;
const DRAG_SPEED = 0.008;
const IDLE_MS = 2500;
const MAX_PREVIEW = 3;
const CLICK_TOLERANCE = 5;
const ORIGIN = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const RIGHT = new THREE.Vector3(1, 0, 0);
const tmp = new THREE.Vector3();
const offset = new THREE.Vector3();

const easeInOut = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function fibonacciSphere(n, radius) {
  const step = 2 / n;
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: n }, (_, i) => {
    const y = i * step - 1 + step / 2;
    const r = Math.sqrt(1 - y * y);
    const phi = i * golden;
    return new THREE.Vector3(
      Math.cos(phi) * r * radius,
      y * radius,
      Math.sin(phi) * r * radius,
    );
  });
}

function nearestIndices(point, list, k) {
  return list
    .map((q, i) => [i, point.distanceToSquared(q)])
    .sort((a, b) => a[1] - b[1])
    .slice(0, k)
    .map(([i]) => i);
}

function buildLevel(node) {
  const children = node.children ?? [];
  const hasSatellites = children.some((c) => c.children?.length);
  const radius = hasSatellites ? 1.25 : 1.9;
  const positions = fibonacciSphere(children.length, radius);
  const satellites = [];
  const segments = [];
  const seen = new Set();

  positions.forEach((p, i) => {
    segments.push(ORIGIN, p);
    nearestIndices(p, positions, 3)
      .filter((j) => j !== i)
      .forEach((j) => {
        const key = `${Math.min(i, j)}-${Math.max(i, j)}`;
        if (seen.has(key)) return;
        seen.add(key);
        segments.push(p, positions[j]);
      });
  });

  // A few of each section's items fan outward from it as a preview.
  children.forEach((c, i) => {
    const items = (c.children ?? []).slice(0, MAX_PREVIEW);
    if (!items.length) return;
    const p = positions[i];
    const out = p.clone().normalize();
    const u = new THREE.Vector3()
      .crossVectors(out, Math.abs(out.y) < 0.9 ? UP : RIGHT)
      .normalize();
    const v = new THREE.Vector3().crossVectors(out, u);
    items.forEach((item, k) => {
      const a = (k / items.length) * Math.PI * 2 + i;
      const position = p
        .clone()
        .addScaledVector(out, 0.7)
        .addScaledVector(u, Math.cos(a) * 0.4)
        .addScaledVector(v, Math.sin(a) * 0.4);
      satellites.push({ item, parent: c, position });
      segments.push(p, position);
    });
  });

  return {
    positions,
    satellites,
    geometry: new THREE.BufferGeometry().setFromPoints(segments),
  };
}

function HitArea({ radius, onSelect, onHover }) {
  return (
    <mesh
      onClick={onSelect}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(true);
      }}
      onPointerOut={() => onHover(false)}
    >
      <sphereGeometry args={[radius, 12, 12]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

function Scene({
  focus,
  nav,
  control,
  busy,
  interactive,
  reducedMotion,
  onDrill,
  onBack,
  onLeaf,
  onHoverChange,
}) {
  const rotator = useRef();
  const level = useRef();
  const focusRef = useRef(focus);
  focusRef.current = focus;
  const [displayed, setDisplayed] = useState(focus);
  const anim = useRef({ phase: "enter", t: 0, dir: "in", anchorId: null });
  const hovered = useRef(null);
  const materials = useRef(new Map());
  const labels = useRef(new Map());
  const nodeMeshes = useRef(new Map());

  const layout = useMemo(() => buildLevel(displayed), [displayed]);
  useEffect(() => () => layout.geometry.dispose(), [layout]);

  useEffect(() => {
    hovered.current = null;
    onHoverChange(false);
  }, [displayed, onHoverChange]);

  useEffect(() => {
    if (focus === displayed) return;
    anim.current = {
      phase: "exit",
      t: 0,
      dir: nav.dir,
      anchorId: nav.anchorId,
    };
  }, [focus, displayed, nav]);

  const posOf = (id) => {
    const i = displayed.children?.findIndex((c) => c.id === id) ?? -1;
    return i >= 0 ? layout.positions[i] : null;
  };

  const regMaterial = (key, base) => (m) =>
    m ? materials.current.set(key, { m, base }) : materials.current.delete(key);
  const regLabel = (key, pos, kind = "node") => (el) =>
    el ? labels.current.set(key, { el, pos, kind }) : labels.current.delete(key);
  const regMesh = (key, spin) => (m) =>
    m
      ? nodeMeshes.current.set(key, { m, spin })
      : nodeMeshes.current.delete(key);

  const activate = (node, parent) => {
    if (anim.current.phase !== "idle") return;
    if (node.children?.length) onDrill(node);
    else if (parent && !node.target) onDrill(parent);
    else onLeaf(node);
  };

  const meshSelect = (node, parent) => (e) => {
    e.stopPropagation();
    if (e.delta > CLICK_TOLERANCE) return;
    activate(node, parent);
  };

  const canGoBack = displayed !== nav.path[0];
  const goBack = () => {
    if (anim.current.phase === "idle" && canGoBack) onBack();
  };

  const meshHover = (key) => (over) => {
    if (over) hovered.current = key;
    else if (hovered.current === key) hovered.current = null;
    onHoverChange(hovered.current !== null);
  };

  useFrame((state, delta) => {
    const ctl = control.current;

    if (!ctl.dragging) {
      ctl.yaw += ctl.vYaw * delta;
      ctl.pitch = THREE.MathUtils.clamp(ctl.pitch + ctl.vPitch * delta, -0.9, 0.9);
      const decay = Math.exp(-3 * delta);
      ctl.vYaw *= decay;
      ctl.vPitch *= decay;
      if (performance.now() - ctl.lastInteraction > IDLE_MS) {
        if (!reducedMotion && hovered.current === null) ctl.yaw += delta * 0.12;
        ctl.pitch = THREE.MathUtils.damp(ctl.pitch, 0.25, 0.8, delta);
      }
    }

    const scroll = Math.min(window.scrollY / window.innerHeight, 1.5);
    const r = rotator.current;
    r.rotation.y = ctl.yaw + scroll * 1.5;
    r.rotation.x = ctl.pitch;
    r.position.y = THREE.MathUtils.damp(r.position.y, scroll * 1.2, 4, delta);

    // Level transition: fly into the selected node, or pull back out of it.
    const a = anim.current;
    let scale = 1;
    let fade = 1;
    offset.set(0, 0, 0);
    if (a.phase === "exit") {
      a.t = Math.min(a.t + delta / EXIT_DURATION, 1);
      const e = easeInOut(a.t);
      if (a.dir === "in") {
        scale = THREE.MathUtils.lerp(1, ZOOM_IN, e);
        const p = posOf(a.anchorId);
        if (p) offset.copy(p).multiplyScalar(-scale * e);
      } else {
        scale = THREE.MathUtils.lerp(1, ZOOM_OUT, e);
      }
      // Fade lags the zoom so the fly-through stays visible.
      fade = 1 - a.t * a.t;
      if (a.t >= 1) {
        a.phase = "enter";
        a.t = 0;
        setDisplayed(focusRef.current);
      }
    } else if (a.phase === "enter") {
      a.t = Math.min(a.t + delta / ENTER_DURATION, 1);
      const e = easeInOut(a.t);
      if (a.dir === "in") {
        scale = THREE.MathUtils.lerp(ZOOM_OUT, 1, e);
      } else {
        scale = THREE.MathUtils.lerp(ZOOM_IN, 1, e);
        const p = posOf(a.anchorId);
        if (p) offset.copy(p).multiplyScalar(-scale * (1 - e));
      }
      fade = Math.min(1, a.t * 2);
      if (a.t >= 1) {
        a.phase = "idle";
        busy.current = false;
      }
    }

    const lvl = level.current;
    lvl.scale.setScalar(scale);
    lvl.position.copy(offset);
    r.updateMatrixWorld(true);

    materials.current.forEach(({ m, base }) => {
      m.opacity = base * fade;
    });
    nodeMeshes.current.forEach(({ m, spin }, key) => {
      if (spin) {
        m.rotation.y += delta * 0.6;
        m.rotation.x += delta * 0.25;
      }
      const target = hovered.current === key ? 1.5 : 1;
      m.scale.setScalar(THREE.MathUtils.damp(m.scale.x, target, 10, delta));
    });

    // Fade labels on the far side so the front of the structure reads clearly.
    const idle = a.phase === "idle";
    labels.current.forEach(({ el, pos, kind }) => {
      tmp.copy(pos).applyMatrix4(lvl.matrixWorld);
      const depth = THREE.MathUtils.clamp((tmp.z + 2.2) / 4.4, 0, 1);
      const o = (kind === "core" ? 1 : 0.15 + depth * 0.85) * fade;
      el.style.opacity = String(o);
      el.style.pointerEvents = idle && o > 0.45 ? "auto" : "none";
    });
  });

  const children = displayed.children ?? [];

  return (
    <group ref={rotator}>
      <group ref={level} key={displayed.id}>
        <lineSegments geometry={layout.geometry}>
          <lineBasicMaterial
            ref={regMaterial("lines", 0.28)}
            color={PRIMARY}
            transparent
            opacity={0}
            depthWrite={false}
          />
        </lineSegments>

        <mesh ref={regMesh("core", true)}>
          <icosahedronGeometry args={[0.32, 0]} />
          <meshBasicMaterial
            ref={regMaterial("core-wire", 0.7)}
            color={PRIMARY}
            wireframe
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.09, 16, 16]} />
          <meshBasicMaterial
            ref={regMaterial("core-dot", 1)}
            color={PRIMARY}
            transparent
            opacity={0}
          />
        </mesh>
        {interactive && canGoBack && (
          <>
            <HitArea
              radius={0.4}
              onSelect={(e) => {
                e.stopPropagation();
                if (e.delta <= CLICK_TOLERANCE) goBack();
              }}
              onHover={meshHover("core")}
            />
            <Html center position={[0, 0.55, 0]} zIndexRange={[20, 0]}>
              <button
                type="button"
                ref={regLabel("core", ORIGIN, "core")}
                onClick={goBack}
                className="flex items-center gap-1.5 whitespace-nowrap font-mono text-xs font-semibold uppercase tracking-[0.3em] text-primary transition-opacity hover:opacity-70 cursor-pointer"
              >
                <ArrowLeft className="h-3 w-3" />
                {displayed.label}
              </button>
            </Html>
          </>
        )}

        {children.map((c, i) => {
          const p = layout.positions[i];
          const branch = Boolean(c.children?.length);
          return (
            <group key={c.id} position={p}>
              <mesh ref={regMesh(c.id, branch)}>
                {branch ? (
                  <octahedronGeometry args={[0.13, 0]} />
                ) : (
                  <sphereGeometry args={[0.06, 16, 16]} />
                )}
                <meshBasicMaterial
                  ref={regMaterial(`node-${c.id}`, branch ? 0.9 : 1)}
                  color={PRIMARY}
                  wireframe={branch}
                  transparent
                  opacity={0}
                  depthWrite={false}
                />
              </mesh>
              {interactive && (
                <>
                  <HitArea
                    radius={0.22}
                    onSelect={meshSelect(c)}
                    onHover={meshHover(c.id)}
                  />
                  <Html center position={[0, 0.26, 0]} zIndexRange={[20, 0]}>
                    <div ref={regLabel(c.id, p)} className="flex flex-col items-center">
                      <button
                        type="button"
                        onClick={() => activate(c)}
                        className={cn(
                          "group flex items-center gap-1.5 whitespace-nowrap px-3 py-1 text-xs backdrop-blur transition-colors cursor-pointer hover:bg-primary hover:text-primary-foreground",
                          branch
                            ? "rounded-full border border-primary/40 bg-background/80 font-semibold text-foreground"
                            : "rounded-md border border-dashed border-primary/50 bg-background/70 font-medium text-foreground hover:border-solid",
                        )}
                      >
                        {c.label}
                        {branch ? (
                          <span className="rounded-full bg-primary/15 px-1.5 text-[10px] text-primary group-hover:text-primary-foreground">
                            {c.children.length}
                          </span>
                        ) : (
                          <ArrowUpRight className="h-3 w-3" />
                        )}
                      </button>
                      {c.sub && (
                        <span className="mt-0.5 whitespace-nowrap text-[10px] text-muted-foreground">
                          {c.sub}
                        </span>
                      )}
                    </div>
                  </Html>
                </>
              )}
            </group>
          );
        })}

        {layout.satellites.map(({ item, parent, position }) => {
          const key = `${parent.id}/${item.id}`;
          return (
            <group key={key} position={position}>
              <mesh ref={regMesh(key, false)}>
                <sphereGeometry args={[0.035, 12, 12]} />
                <meshBasicMaterial
                  ref={regMaterial(`sat-${key}`, 0.75)}
                  color={PRIMARY}
                  transparent
                  opacity={0}
                  depthWrite={false}
                />
              </mesh>
              {interactive && (
                <>
                  <HitArea
                    radius={0.11}
                    onSelect={meshSelect(item, parent)}
                    onHover={meshHover(key)}
                  />
                  <Html center position={[0, 0.12, 0]} zIndexRange={[20, 0]}>
                    <button
                      type="button"
                      ref={regLabel(key, position)}
                      onClick={() => activate(item, parent)}
                      className="whitespace-nowrap text-[11px] text-muted-foreground transition-colors hover:text-primary cursor-pointer"
                    >
                      {item.label}
                    </button>
                  </Html>
                </>
              )}
            </group>
          );
        })}
      </group>
    </group>
  );
}

export default function HoloNavigator({
  tree,
  onSelectLeaf,
  interactive = true,
}) {
  const [nav, setNav] = useState({ path: [tree], dir: "in", anchorId: null });
  const [grabbing, setGrabbing] = useState(false);
  const [hovering, setHovering] = useState(false);
  const wrapper = useRef();
  const busy = useRef(false);
  const drag = useRef(null);
  const suppressClick = useRef(false);
  const control = useRef({
    yaw: 0,
    pitch: 0.25,
    vYaw: 0,
    vPitch: 0,
    dragging: false,
    lastInteraction: 0,
  });
  const reducedMotion = useMemo(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  const depth = nav.path.length - 1;

  const drill = (node) => {
    if (busy.current) return;
    busy.current = true;
    setNav({ path: [...nav.path, node], dir: "in", anchorId: node.id });
  };

  const goUp = (index) => {
    if (busy.current || index >= depth) return;
    busy.current = true;
    setNav({
      path: nav.path.slice(0, index + 1),
      dir: "out",
      anchorId: nav.path[index + 1].id,
    });
  };

  const onPointerDown = (e) => {
    if (!interactive || e.button !== 0) return;
    drag.current = {
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      t: performance.now(),
      moved: false,
    };
  };

  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const ctl = control.current;
    if (!d.moved) {
      if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) < CLICK_TOLERANCE) {
        return;
      }
      d.moved = true;
      ctl.dragging = true;
      wrapper.current.setPointerCapture(e.pointerId);
      setGrabbing(true);
    }
    const now = performance.now();
    const dt = Math.max((now - d.t) / 1000, 1 / 240);
    const dYaw = (e.clientX - d.x) * DRAG_SPEED;
    const dPitch = (e.clientY - d.y) * DRAG_SPEED * 0.75;
    ctl.yaw += dYaw;
    ctl.pitch = THREE.MathUtils.clamp(ctl.pitch + dPitch, -0.9, 0.9);
    ctl.vYaw = dYaw / dt;
    ctl.vPitch = dPitch / dt;
    ctl.lastInteraction = now;
    d.x = e.clientX;
    d.y = e.clientY;
    d.t = now;
  };

  const endDrag = () => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    const ctl = control.current;
    ctl.dragging = false;
    ctl.lastInteraction = performance.now();
    // A drag that stalled before release shouldn't fling the structure.
    if (performance.now() - d.t > 80) {
      ctl.vYaw = 0;
      ctl.vPitch = 0;
    }
    setGrabbing(false);
    suppressClick.current = true;
    setTimeout(() => {
      suppressClick.current = false;
    }, 0);
  };

  return (
    <div
      ref={wrapper}
      className={cn(
        "relative h-full w-full select-none touch-pan-y",
        interactive &&
          (grabbing
            ? "cursor-grabbing"
            : hovering
              ? "cursor-pointer"
              : "cursor-grab"),
      )}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={(e) => {
        if (!suppressClick.current) return;
        e.stopPropagation();
        e.preventDefault();
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 5.8], fov: 50 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
      >
        <Scene
          focus={nav.path[depth]}
          nav={nav}
          control={control}
          busy={busy}
          interactive={interactive}
          reducedMotion={reducedMotion}
          onDrill={drill}
          onBack={() => goUp(depth - 1)}
          onLeaf={(node) => onSelectLeaf?.(node.target)}
          onHoverChange={setHovering}
        />
      </Canvas>

      {interactive && (
        <p className="pointer-events-none absolute inset-x-0 bottom-0 text-center font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          {depth > 0
            ? "Drag to rotate · Click the center to go back"
            : "Drag to rotate · Click a node to dive in"}
        </p>
      )}
    </div>
  );
}
