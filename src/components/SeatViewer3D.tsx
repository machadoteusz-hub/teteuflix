import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  isReserved,
  seatPositionLabel,
  type Auditorium,
  type Seat,
} from '../lib/seats';

type Mode = 'poltrona' | 'tela';

interface Props {
  seat: Seat;
  auditorium: Auditorium;
  movieTitle: string;
}

const RED = 0xa31621;
const RED_DARK = 0x6d0f16;
const BLACK = 0x17171d;

function box(
  width: number,
  height: number,
  depth: number,
  color: number,
  x = 0,
  y = 0,
  z = 0,
  roughness = 0.85,
): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.05 }),
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function cylinder(
  radiusTop: number,
  radiusBottom: number,
  height: number,
  color: number,
  x = 0,
  y = 0,
  z = 0,
): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 32),
    new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.1 }),
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** Poltrona de cinema modelada proceduralmente (referência: poltrona vermelha clássica). */
function buildArmchair(): THREE.Group {
  const chair = new THREE.Group();

  // Base e pedestal
  chair.add(box(1.15, 0.1, 1.05, BLACK, 0, 0.05, 0.05, 0.5));
  chair.add(cylinder(0.16, 0.24, 0.42, BLACK, 0, 0.3, 0.12));

  // Assento com a frente arredondada
  chair.add(box(1.08, 0.3, 0.95, RED, 0, 0.66, 0));
  const seatFront = cylinder(0.15, 0.15, 1.08, RED, 0, 0.66, -0.48);
  seatFront.rotation.z = Math.PI / 2;
  chair.add(seatFront);
  chair.add(box(0.92, 0.1, 0.78, RED_DARK, 0, 0.83, -0.02));

  // Encosto alto levemente reclinado, com apoio de cabeça e laterais
  const back = new THREE.Group();
  back.position.set(0, 0.78, 0.46);
  back.rotation.x = THREE.MathUtils.degToRad(11);
  back.add(box(1.08, 1.42, 0.27, RED, 0, 0.68, 0));
  back.add(box(0.9, 1.18, 0.1, RED_DARK, 0, 0.62, -0.16));
  back.add(box(0.78, 0.34, 0.3, RED, 0, 1.48, 0.01));
  for (const side of [-1, 1]) {
    const bolster = cylinder(0.13, 0.15, 1.3, RED, side * 0.56, 0.68, -0.05);
    back.add(bolster);
  }
  chair.add(back);

  // Apoios de braço com porta-copos
  for (const side of [-1, 1]) {
    chair.add(box(0.16, 0.52, 0.8, BLACK, side * 0.66, 0.72, 0.05, 0.55));
    chair.add(box(0.24, 0.13, 0.95, RED_DARK, side * 0.66, 1.04, 0));
    const cup = cylinder(0.085, 0.07, 0.05, 0x050507, side * 0.66, 1.11, -0.34);
    chair.add(cup);
    const cupRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.085, 0.012, 10, 32),
      new THREE.MeshStandardMaterial({ color: 0x3a3a44, roughness: 0.4, metalness: 0.5 }),
    );
    cupRing.rotation.x = Math.PI / 2;
    cupRing.position.set(side * 0.66, 1.135, -0.34);
    chair.add(cupRing);
  }

  return chair;
}

function screenTexture(movieTitle: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 432;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createLinearGradient(0, 0, 1024, 432);
  gradient.addColorStop(0, '#2b0a10');
  gradient.addColorStop(0.55, '#14141c');
  gradient.addColorStop(1, '#0b0b0f');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1024, 432);
  ctx.fillStyle = '#f5b301';
  ctx.font = '700 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('T E T E U F L I X', 512, 120);
  ctx.fillStyle = '#f5f5f7';
  ctx.font = '900 64px sans-serif';
  const words = movieTitle.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    if (`${line} ${word}`.trim().length > 22 && line) {
      lines.push(line);
      line = word;
    } else {
      line = `${line} ${word}`.trim();
    }
  }
  if (line) lines.push(line);
  lines.slice(0, 3).forEach((text, index) => {
    ctx.fillText(text, 512, 220 + index * 76);
  });
  return new THREE.CanvasTexture(canvas);
}

/** Sala vista da poltrona: tela à frente e encostos das fileiras anteriores. */
function buildScreenView(movieTitle: string, rowsInFront: number): THREE.Group {
  const group = new THREE.Group();

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(17, 7.2),
    new THREE.MeshBasicMaterial({ map: screenTexture(movieTitle) }),
  );
  screen.position.set(0, 3.6, -15);
  group.add(screen);
  group.add(box(18.4, 8.6, 0.3, 0x101016, 0, 3.6, -15.35, 1));

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 24),
    new THREE.MeshStandardMaterial({ color: 0x111118, roughness: 1 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -0.55, -5);
  floor.receiveShadow = true;
  group.add(floor);

  for (let row = 0; row < rowsInFront; row += 1) {
    const z = -2.2 - (rowsInFront - row) * 1.55;
    const y = -0.15 + row * 0.16;
    for (let seatIndex = -6; seatIndex <= 6; seatIndex += 1) {
      if (seatIndex === 0 && row === rowsInFront - 1) continue;
      const back = box(0.92, 1.25, 0.24, row % 2 ? RED_DARK : 0x7d121c,
        seatIndex * 1.18, y + 0.62, z);
      back.rotation.x = THREE.MathUtils.degToRad(9);
      group.add(back);
    }
  }
  return group;
}

export default function SeatViewer3D({ seat, auditorium, movieTitle }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>('poltrona');
  const stateRef = useRef<{
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    chairGroup: THREE.Group;
    screenGroup: THREE.Group | null;
    mode: Mode;
    seat: Seat;
    movieTitle: string;
  } | null>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(3.4, 2.2, 4.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.05, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.2;
    controls.maxDistance = 9;
    controls.maxPolarAngle = Math.PI * 0.55;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.4;

    let resumeTimer: number | undefined;
    const pauseRotation = () => {
      controls.autoRotate = false;
      window.clearTimeout(resumeTimer);
    };
    const scheduleResume = () => {
      window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        if (stateRef.current?.mode === 'poltrona') controls.autoRotate = true;
      }, 4000);
    };
    controls.addEventListener('start', pauseRotation);
    controls.addEventListener('end', scheduleResume);

    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const key = new THREE.DirectionalLight(0xfff2df, 2.4);
    key.position.set(4, 6, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xe50914, 1.1);
    rim.position.set(-5, 3, -4);
    scene.add(rim);
    const fill = new THREE.PointLight(0xf5b301, 12, 14);
    fill.position.set(0, 3.4, 3.2);
    scene.add(fill);

    const chairGroup = new THREE.Group();
    chairGroup.add(buildArmchair());
    const podium = cylinder(1.55, 1.7, 0.12, 0x1c1c26, 0, -0.06, 0);
    chairGroup.add(podium);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.62, 0.02, 10, 80),
      new THREE.MeshBasicMaterial({ color: 0xf5b301 }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.01;
    chairGroup.add(ring);
    scene.add(chairGroup);

    stateRef.current = {
      camera,
      controls,
      chairGroup,
      screenGroup: null,
      mode: 'poltrona',
      seat,
      movieTitle,
    };

    const resize = () => {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(mount);

    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(resumeTimer);
      observer.disconnect();
      controls.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const material = object.material as THREE.Material & {
            map?: THREE.Texture;
          };
          material.map?.dispose();
          material.dispose();
        }
      });
      renderer.dispose();
      mount.removeChild(renderer.domElement);
      stateRef.current = null;
    };
    // A cena é criada uma única vez; assento/modo/filme são aplicados abaixo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const state = stateRef.current;
    if (!state) return;
    state.mode = mode;
    state.seat = seat;
    state.movieTitle = movieTitle;

    if (mode === 'poltrona') {
      state.chairGroup.visible = true;
      if (state.screenGroup) state.screenGroup.visible = false;
      state.camera.position.set(3.4, 2.2, 4.6);
      state.controls.target.set(0, 1.05, 0);
      state.controls.minDistance = 2.2;
      state.controls.maxDistance = 9;
      state.controls.autoRotate = true;
    } else {
      state.chairGroup.visible = false;
      const scene = state.chairGroup.parent;
      if (state.screenGroup && scene) {
        scene.remove(state.screenGroup);
      }
      state.screenGroup = buildScreenView(movieTitle, seat.rowIndex);
      scene?.add(state.screenGroup);
      const seatsInRow = Math.max(
        ...auditorium.rows.flatMap((row) =>
          row.blocks.flat().map((item) => item.number),
        ),
      );
      const x = (seat.number - (seatsInRow + 1) / 2) * 0.32;
      state.camera.position.set(x, 1.55 + seat.rowIndex * 0.17, 1.6);
      state.controls.target.set(0, 3.1, -15);
      state.controls.minDistance = 0.5;
      state.controls.maxDistance = 20;
      state.controls.autoRotate = false;
    }
    state.controls.update();
  }, [mode, seat, movieTitle, auditorium]);

  const reserved = isReserved(seat);

  return (
    <section className="viewer" aria-label={`Poltrona ${seat.code} em 3D`}>
      <div className="viewer__canvas-wrap" ref={mountRef}>
        <div className="viewer__seat-code">{seat.code}</div>
        <div className="viewer__status">
          {reserved ? 'Reservada (simulação)' : 'Livre (simulação)'}
        </div>
        <p className="viewer__hint">
          {mode === 'poltrona'
            ? 'Arraste para girar 360° · rolamento ou pinça para zoom'
            : 'Arraste para olhar ao redor da sala'}
        </p>
      </div>
      <div className="viewer__bar">
        <p className="viewer__info">
          <strong>{seat.code}</strong> · {seatPositionLabel(seat, auditorium)}
          {auditorium.vip ? ' · sala VIP' : ''}
        </p>
        <button
          type="button"
          className={`btn btn--small ${mode === 'poltrona' ? 'btn--on' : 'btn--ghost'}`}
          onClick={() => setMode('poltrona')}
        >
          Poltrona 3D
        </button>
        <button
          type="button"
          className={`btn btn--small ${mode === 'tela' ? 'btn--on' : 'btn--ghost'}`}
          onClick={() => setMode('tela')}
        >
          Vista da tela
        </button>
      </div>
    </section>
  );
}
