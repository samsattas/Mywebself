import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { cn } from "@/lib/utils";

const PRIMARY = new THREE.Color("hsl(190, 38%, 52%)");
const ZOOM_DURATION = 1.1;
const INTRO_DURATION = 0.8;
// A child level lives inside its parent node at this scale; zooming by its
// inverse makes it fill the view exactly, so the hand-off has no visible cut.
const INNER_SCALE = 0.07;
const LOG_ZOOM = Math.log(1 / INNER_SCALE);
const BASE_CAMERA_Z = 5.3;
const DRAG_SPEED = 0.008;
const IDLE_MS = 2500;
const MAX_PREVIEW = 3;
const CLICK_TOLERANCE = 5;
const ORIGIN = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const RIGHT = new THREE.Vector3(1, 0, 0);
const tmp = new THREE.Vector3();
const qTmp = new THREE.Quaternion();
const { smoothstep, clamp, lerp } = THREE.MathUtils;

const easeInOut = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

// Rotate around screen-space axes so dragging never inverts, even upside down.
function spin(quat, aroundX, aroundY) {
  quat.premultiply(qTmp.setFromAxisAngle(UP, aroundY));
  quat.premultiply(qTmp.setFromAxisAngle(RIGHT, aroundX));
  quat.normalize();
}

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

function buildLevel(node) {
  const children = node.children ?? [];
  const hasSatellites = children.some((c) => c.children?.length);
  const positions = fibonacciSphere(children.length, hasSatellites ? 1.25 : 1.7);
  const satellites = [];
  const segments = [];

  children.forEach((c, i) => {
    const p = positions[i];
    segments.push(ORIGIN, p);

    // A few of each section's items fan outward from it as a preview.
    const items = (c.children ?? []).slice(0, MAX_PREVIEW);
    if (!items.length) return;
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

function getLayout(cache, node) {
  let layout = cache.get(node.id);
  if (!layout) {
    layout = buildLevel(node);
    cache.set(node.id, layout);
  }
  return layout;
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

function LevelGraph({ node, layout, interactive, canGoBack, reg, handlers }) {
  const { select, activate, hover, back } = handlers;
  const id = node.id;
  const k = (s) => `${id}:${s}`;
  const children = node.children ?? [];

  return (
    <group ref={reg.group(id)}>
      <lineSegments geometry={layout.geometry}>
        <lineBasicMaterial
          ref={reg.material(k("lines"), 0.28, id)}
          color={PRIMARY}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </lineSegments>

      <mesh ref={reg.mesh(k("core"), true)}>
        <icosahedronGeometry args={[0.32, 0]} />
        <meshBasicMaterial
          ref={reg.material(k("core-wire"), 0.7, id)}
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
          ref={reg.material(k("core-dot"), 1, id)}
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
              if (e.delta <= CLICK_TOLERANCE) back();
            }}
            onHover={hover(k("core"))}
          />
          <Html center position={[0, 0.55, 0]} zIndexRange={[20, 0]}>
            <button
              type="button"
              ref={reg.label(k("core"), ORIGIN, id, null, "core")}
              style={{ opacity: 0 }}
              onClick={back}
              className="whitespace-nowrap font-mono text-xs font-semibold uppercase tracking-[0.3em] text-primary transition-opacity hover:opacity-70 cursor-pointer"
            >
              {node.label}
            </button>
          </Html>
        </>
      )}

      {children.map((c, i) => {
        const p = layout.positions[i];
        const branch = Boolean(c.children?.length);
        return (
          <group key={c.id} position={p}>
            <mesh ref={reg.mesh(k(c.id), branch)}>
              {branch ? (
                <octahedronGeometry args={[0.13, 0]} />
              ) : (
                <sphereGeometry args={[0.06, 16, 16]} />
              )}
              <meshBasicMaterial
                ref={reg.material(k(`node-${c.id}`), branch ? 0.9 : 1, id, c.id)}
                color={PRIMARY}
                wireframe={branch}
                transparent
                opacity={0}
                depthWrite={false}
              />
            </mesh>
            {interactive && (
              <>
                <HitArea radius={0.22} onSelect={select(c)} onHover={hover(k(c.id))} />
                <Html center position={[0, 0.26, 0]} zIndexRange={[20, 0]}>
                  <div
                    ref={reg.label(k(c.id), p, id, c.id)}
                    style={{ opacity: 0 }}
                    className="flex flex-col items-center"
                  >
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
                      {branch && (
                        <span className="rounded-full bg-primary/15 px-1.5 text-[10px] text-primary group-hover:text-primary-foreground">
                          {c.children.length}
                        </span>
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
        const key = k(`${parent.id}/${item.id}`);
        return (
          <group key={key} position={position}>
            <mesh ref={reg.mesh(key, false)}>
              <sphereGeometry args={[0.035, 12, 12]} />
              <meshBasicMaterial
                ref={reg.material(`${key}:sat`, 0.75, id, parent.id)}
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
                  onSelect={select(item, parent)}
                  onHover={hover(key)}
                />
                <Html center position={[0, 0.12, 0]} zIndexRange={[20, 0]}>
                  <button
                    type="button"
                    ref={reg.label(key, position, id, parent.id)}
                    style={{ opacity: 0 }}
                    onClick={() => activate(item, parent)}
                    className="block w-max max-w-[5.5rem] sm:max-w-none text-center leading-tight text-[10px] sm:text-[11px] sm:whitespace-nowrap text-muted-foreground transition-colors hover:text-primary cursor-pointer"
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
  );
}

function Scene({
  root,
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
  const scrollGroup = useRef();
  const rotator = useRef();
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const [levels, setLevels] = useState([focus]);
  const activeId = useRef(focus.id);
  const transition = useRef(null);
  const intro = useRef(0);
  const hovered = useRef(null);
  const materials = useRef(new Map());
  const labels = useRef(new Map());
  const meshes = useRef(new Map());
  const groups = useRef(new Map());
  const layouts = useMemo(() => new Map(), []);
  const fades = useMemo(() => new Map(), []);

  // Pull the camera back on narrow (portrait) canvases so the structure fits.
  useEffect(() => {
    const aspect = size.width / size.height;
    camera.position.z =
      aspect < 1
        ? Math.max(BASE_CAMERA_Z, BASE_CAMERA_Z / Math.max(aspect, 0.55))
        : BASE_CAMERA_Z;
    camera.updateProjectionMatrix();
  }, [camera, size]);

  useEffect(() => {
    hovered.current = null;
    onHoverChange(false);
  }, [levels, onHoverChange]);

  useEffect(() => {
    if (transition.current || focus.id === activeId.current) return;
    const current = levels[0];
    const outer = nav.dir === "in" ? current : focus;
    const inner = nav.dir === "in" ? focus : current;
    const i = outer.children.findIndex((c) => c.id === inner.id);
    transition.current = {
      outer,
      inner,
      dir: nav.dir,
      anchor: getLayout(layouts, outer).positions[i],
      t: 0,
    };
    setLevels([outer, inner]);
  }, [focus, levels, nav, layouts]);

  const reg = {
    material: (key, base, level, owner = null) => (m) =>
      m
        ? materials.current.set(key, { m, base, level, owner })
        : materials.current.delete(key),
    label: (key, pos, level, owner = null, kind = "node") => (el) =>
      el
        ? labels.current.set(key, { el, pos, level, owner, kind })
        : labels.current.delete(key),
    mesh: (key, spins) => (m) =>
      m ? meshes.current.set(key, { m, spins }) : meshes.current.delete(key),
    group: (level) => (g) =>
      g ? groups.current.set(level, g) : groups.current.delete(level),
  };

  const activate = (node, parent) => {
    if (transition.current) return;
    if (node.children?.length) onDrill(node);
    else if (parent && !node.target) onDrill(parent);
    else onLeaf(node);
  };

  const handlers = {
    activate,
    select: (node, parent) => (e) => {
      e.stopPropagation();
      if (e.delta > CLICK_TOLERANCE) return;
      activate(node, parent);
    },
    hover: (key) => (over) => {
      if (over) hovered.current = key;
      else if (hovered.current === key) hovered.current = null;
      onHoverChange(hovered.current !== null);
    },
    back: () => {
      if (!transition.current) onBack();
    },
  };

  useFrame((state, delta) => {
    const ctl = control.current;
    if (!ctl.dragging) {
      spin(ctl.quat, ctl.vX * delta, ctl.vY * delta);
      const decay = Math.exp(-3 * delta);
      ctl.vX *= decay;
      ctl.vY *= decay;
      if (
        performance.now() - ctl.lastInteraction > IDLE_MS &&
        !reducedMotion &&
        hovered.current === null
      ) {
        spin(ctl.quat, 0, delta * 0.12);
      }
    }
    rotator.current.quaternion.copy(ctl.quat);

    const scroll = Math.min(window.scrollY / window.innerHeight, 1.5);
    const sg = scrollGroup.current;
    sg.rotation.y = scroll * 1.5;
    sg.position.y = THREE.MathUtils.damp(sg.position.y, scroll * 1.2, 4, delta);

    const tr = transition.current;
    fades.clear();
    let anchorFade = 1;
    let labelGate = () => 1;
    if (tr) {
      // One continuous dolly: the parent scales up around the chosen node while
      // that node drifts to the center, revealing the child level living inside it.
      tr.t = Math.min(tr.t + delta / ZOOM_DURATION, 1);
      const p = easeInOut(tr.t);
      const e = tr.dir === "in" ? p : 1 - p;
      const zoom = Math.exp(e * LOG_ZOOM);
      const outerGroup = groups.current.get(tr.outer.id);
      const innerGroup = groups.current.get(tr.inner.id);
      if (outerGroup) {
        outerGroup.scale.setScalar(zoom);
        outerGroup.position.copy(tr.anchor).multiplyScalar(1 - e - zoom);
      }
      if (innerGroup) {
        innerGroup.scale.setScalar(INNER_SCALE * zoom);
        innerGroup.position.copy(tr.anchor).multiplyScalar(1 - e);
      }
      fades.set(tr.outer.id, 1 - smoothstep(e, 0.3, 0.9));
      fades.set(tr.inner.id, smoothstep(e, 0.1, 0.7));
      anchorFade = 1 - smoothstep(e, 0.05, 0.4);
      // Labels don't scale with the scene, so keep them off while their level is
      // far from full size or they pile up on top of each other.
      labelGate = (level) =>
        level === tr.outer.id
          ? 1 - smoothstep(e, 0.1, 0.45)
          : smoothstep(e, 0.6, 0.95);
    } else {
      intro.current = Math.min(intro.current + delta / INTRO_DURATION, 1);
      const p = easeInOut(intro.current);
      const g = groups.current.get(activeId.current);
      if (g) {
        g.scale.setScalar(lerp(0.6, 1, p));
        g.position.set(0, 0, 0);
      }
      fades.set(activeId.current, p);
    }
    sg.updateMatrixWorld(true);

    const fadeOf = (level, owner) =>
      (fades.get(level) ?? 0) *
      (tr && level === tr.outer.id && owner === tr.inner.id ? anchorFade : 1);

    materials.current.forEach(({ m, base, level, owner }) => {
      m.opacity = base * fadeOf(level, owner);
    });
    meshes.current.forEach(({ m, spins }, key) => {
      if (spins) {
        m.rotation.y += delta * 0.6;
        m.rotation.x += delta * 0.25;
      }
      const target = hovered.current === key ? 1.5 : 1;
      m.scale.setScalar(THREE.MathUtils.damp(m.scale.x, target, 10, delta));
    });

    // Fade labels on the far side so the front of the structure reads clearly.
    labels.current.forEach(({ el, pos, level, owner, kind }) => {
      const g = groups.current.get(level);
      if (!g) return;
      tmp.copy(pos).applyMatrix4(g.matrixWorld);
      const depth = clamp((tmp.z + 2.2) / 4.4, 0, 1);
      const o =
        (kind === "core" ? 1 : 0.15 + depth * 0.85) *
        fadeOf(level, owner) *
        labelGate(level);
      el.style.opacity = String(o);
      el.style.pointerEvents = !tr && o > 0.45 ? "auto" : "none";
    });

    if (tr && tr.t >= 1) {
      const final = tr.dir === "in" ? tr.inner : tr.outer;
      activeId.current = final.id;
      intro.current = 1;
      transition.current = null;
      busy.current = false;
      setLevels([final]);
    }
  });

  return (
    <group ref={scrollGroup}>
      <group ref={rotator}>
        {levels.map((node) => (
          <LevelGraph
            key={node.id}
            node={node}
            layout={getLayout(layouts, node)}
            interactive={interactive}
            canGoBack={node !== root}
            reg={reg}
            handlers={handlers}
          />
        ))}
      </group>
    </group>
  );
}

export default function HoloNavigator({ tree, onSelectLeaf }) {
  const [nav, setNav] = useState({ path: [tree], dir: "in" });
  const [grabbing, setGrabbing] = useState(false);
  const [hovering, setHovering] = useState(false);
  const wrapper = useRef();
  const busy = useRef(false);
  const drag = useRef(null);
  const suppressClick = useRef(false);
  const control = useRef({
    quat: new THREE.Quaternion().setFromAxisAngle(RIGHT, 0.25),
    vX: 0,
    vY: 0,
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
    setNav({ path: [...nav.path, node], dir: "in" });
  };

  const back = () => {
    if (busy.current || depth === 0) return;
    busy.current = true;
    setNav({ path: nav.path.slice(0, -1), dir: "out" });
  };

  const onPointerDown = (e) => {
    if (e.button !== 0) return;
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
    spin(ctl.quat, dPitch, dYaw);
    ctl.vX = dPitch / dt;
    ctl.vY = dYaw / dt;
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
      ctl.vX = 0;
      ctl.vY = 0;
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
        "relative h-full w-full select-none touch-none",
        grabbing ? "cursor-grabbing" : hovering ? "cursor-pointer" : "cursor-grab",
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
        camera={{ position: [0, 0, BASE_CAMERA_Z], fov: 50 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
      >
        <Scene
          root={tree}
          focus={nav.path[depth]}
          nav={nav}
          control={control}
          busy={busy}
          interactive
          reducedMotion={reducedMotion}
          onDrill={drill}
          onBack={back}
          onLeaf={(node) => onSelectLeaf?.(node.target)}
          onHoverChange={setHovering}
        />
      </Canvas>

    </div>
  );
}
