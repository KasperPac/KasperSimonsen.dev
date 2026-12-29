"use client";

import { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF, useTexture } from "@react-three/drei";
import * as THREE from "three";
import colors from "ks-design-system/colors.json";
import manifest from "@/office/manifest.json";
import { playState } from "./heroScroll";
import { aiExample, heroAdmin, heroAnswers, heroImages, heroPlan } from "./content";

/*
 * The hero's devices as real 3D models (scripts/blender/devices.py), drawn over the CSS ones once they are
 * ready. The CSS devices stay underneath, invisible: they are the fallback, they hold the images' alt text,
 * and they still take the clicks.
 *
 * One world unit is one CSS pixel at the depth the devices sit at, so the scene is laid out from the same
 * numbers as the page (see Hero.tsx).
 */

/** What Hero.tsx measured, read every frame. Pixels within the stage; rx and ry in degrees. */
export type DeviceLayout = { fw: number; fh: number; fy: number; spread: number; side: number; morph: boolean; play: number; rx: number; ry: number };

const FOV = 26;
const COUNT = heroAnswers.length;
// The drawn screens use the design system's colours, the same ones as agency.css. Take a colour from here, never type one.
const { yellow: YELLOW, ink: INK, "ink-raised": INK_RAISED, white: WHITE, fog: FOG, mist: MIST, slate: SLATE } = colors;

const offset = (k: number, index: number) => {
  const d = (((k - index) % COUNT) + COUNT) % COUNT;
  return d > 2 ? d - COUNT : d;
};

/** Words wrapped to a width. Returns the y under the last line. */
function write(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, width: number, line: number) {
  let row = "";
  for (const word of text.split(" ")) {
    const next = row ? `${row} ${word}` : word;
    if (row && ctx.measureText(next).width > width) { ctx.fillText(row, x, y); row = word; y += line; } else row = next;
  }
  ctx.fillText(row, x, y);
  return y + line;
}

function box(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function tick(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, done = true) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (!done) { ctx.setLineDash([7, 6]); ctx.lineWidth = 3; ctx.strokeStyle = SLATE; ctx.stroke(); ctx.setLineDash([]); return; }
  ctx.fillStyle = YELLOW;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - r * 0.42, y + r * 0.02);
  ctx.lineTo(x - r * 0.1, y + r * 0.36);
  ctx.lineTo(x + r * 0.45, y - r * 0.32);
  ctx.lineWidth = r * 0.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = INK;
  ctx.stroke();
}

type Font = (weight: number, size: number) => string;
type AppFrame = { client: string; mark: string; app: string; nav: readonly string[]; page: string; user: { name: string; initials: string }; title: string; status: string };
const SIDE = 240, X0 = SIDE + 44;

/** What every drawn client app shares: the client's own sidebar, then the page's heading and status. */
function frame(ctx: CanvasRenderingContext2D, font: Font, app: AppFrame, crumb: string) {
  ctx.fillStyle = WHITE;
  ctx.fillRect(0, 0, 1600, 900);
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, SIDE, 900);
  box(ctx, 28, 30, 52, 52, 12, YELLOW);
  ctx.fillStyle = INK;
  ctx.font = font(700, 22);
  ctx.textAlign = "center";
  ctx.fillText(app.mark, 54, 64);
  ctx.textAlign = "left";
  ctx.fillStyle = WHITE;
  ctx.font = font(500, 19);
  ctx.fillText(app.client, 92, 52);
  ctx.fillStyle = MIST;
  ctx.font = font(400, 17);
  ctx.fillText(app.app, 92, 76);
  ctx.font = font(400, 23);
  app.nav.forEach((name, i) => {
    const y = 160 + i * 56, on = name === app.page;
    if (on) { box(ctx, 16, y - 32, 208, 48, 10, INK_RAISED); box(ctx, 16, y - 22, 5, 28, 3, YELLOW); }
    ctx.fillStyle = on ? WHITE : MIST;
    ctx.fillText(name, 40, y);
  });
  ctx.beginPath();
  ctx.arc(48, 850, 20, 0, Math.PI * 2);
  ctx.fillStyle = INK_RAISED;
  ctx.fill();
  ctx.fillStyle = MIST;
  ctx.font = font(500, 16);
  ctx.textAlign = "center";
  ctx.fillText(app.user.initials, 48, 856);
  ctx.textAlign = "left";
  ctx.font = font(400, 20);
  ctx.fillText(app.user.name, 82, 857);
  ctx.fillStyle = SLATE;
  ctx.font = font(400, 21);
  ctx.fillText(crumb, X0, 52);
  ctx.fillStyle = INK;
  ctx.font = font(500, 40);
  ctx.fillText(app.title, X0, 106);
  const chip = X0 + ctx.measureText(app.title).width + 22;
  ctx.font = font(500, 20);
  box(ctx, chip, 76, ctx.measureText(app.status).width + 36, 40, 20, YELLOW);
  ctx.fillStyle = INK;
  ctx.fillText(app.status, chip + 18, 103);
}

/** The drawn examples, painted at 1600 x 900 in the page's own typeface. All are made up. */
const drawings = {
  /** A client's office app on its morning page: what ran by itself, with the record each task touched. */
  admin(ctx: CanvasRenderingContext2D, font: Font) {
    const app = heroAdmin;
    frame(ctx, font, app, app.date);
    const gap = 20, w = (1570 - X0 - gap * 3) / 4;
    app.stats.forEach((stat, i) => {
      const x = X0 + i * (w + gap);
      box(ctx, x, 150, w, 122, 14, FOG);
      ctx.fillStyle = SLATE;
      ctx.font = font(400, 20);
      ctx.fillText(stat.label, x + 22, 192);
      ctx.fillStyle = INK;
      ctx.font = font(500, 44);
      ctx.fillText(stat.value, x + 22, 248);
    });
    ctx.fillStyle = INK;
    ctx.font = font(500, 27);
    ctx.fillText(app.heading, X0, 334);
    const cols = [X0 + 20, X0 + 200, 1150, 1400];
    ctx.fillStyle = FOG;
    ctx.fillRect(SIDE, 356, 1600 - SIDE, 46);
    ctx.fillStyle = SLATE;
    ctx.font = font(400, 19);
    app.columns.forEach((name, i) => ctx.fillText(name, cols[i], 386));
    app.rows.forEach((item, i) => {
      const y = 402 + i * 96, mid = y + 48;
      ctx.fillStyle = MIST;
      ctx.fillRect(SIDE, y + 95, 1600 - SIDE, 2);
      ctx.fillStyle = SLATE;
      ctx.font = font(400, 24);
      ctx.fillText(item.time, cols[0], mid + 8);
      ctx.fillText(item.record, cols[2], mid + 8);
      ctx.fillStyle = INK;
      ctx.font = font(400, 28);
      ctx.fillText(item.task, cols[1], mid + 10);
      tick(ctx, cols[3] + 16, mid, 16);
      ctx.fillStyle = INK;
      ctx.font = font(400, 24);
      ctx.fillText(app.done, cols[3] + 44, mid + 8);
    });
  },
  /** A client's job tracker, open on one job's timeline: their own navigation, the job's header, then the chart. */
  plan(ctx: CanvasRenderingContext2D, font: (weight: number, size: number) => string) {
    const plan = heroPlan;
    const side = SIDE, x0 = X0, left = 680, right = 1570, top = 268, row = 77, col = (right - left) / plan.weeks.length;
    frame(ctx, font, plan, `${plan.page}  /  ${plan.job}`);
    plan.facts.forEach((fact, i) => {
      const x = 1090 + i * 170;
      ctx.fillStyle = SLATE;
      ctx.font = font(400, 19);
      ctx.fillText(fact.label, x, 70);
      ctx.fillStyle = INK;
      ctx.font = font(500, 27);
      ctx.fillText(fact.value, x, 106);
    });
    ctx.font = font(400, 23);
    let tx = x0;
    for (const name of plan.tabs) {
      const w = ctx.measureText(name).width, on = name === plan.tab;
      ctx.fillStyle = on ? INK : SLATE;
      ctx.fillText(name, tx, 164);
      if (on) { ctx.fillStyle = YELLOW; ctx.fillRect(tx, 175, w, 5); }
      tx += w + 44;
    }
    // The timeline.
    ctx.fillStyle = FOG;
    ctx.fillRect(side, 180, 1600 - side, 52);
    ctx.fillStyle = SLATE;
    ctx.font = font(400, 20);
    ctx.fillText("Task", x0, 213);
    plan.weeks.forEach((week, w) => ctx.fillText(week, left + w * col + 12, 213));
    ctx.fillStyle = MIST;
    for (let w = 0; w <= plan.weeks.length; w++) ctx.fillRect(left + w * col, 232, 2, 668);
    plan.tasks.forEach((task, i) => {
      const y = top + i * row, x = left + task.start * col, mid = y + row / 2, w = task.length * col;
      ctx.fillStyle = MIST;
      ctx.fillRect(side, y + row - 1, 1600 - side, 2);
      ctx.fillStyle = INK;
      ctx.font = font(400, 28);
      ctx.fillText(task.name, x0, mid + 10);
      ctx.beginPath();
      ctx.arc(640, mid, 19, 0, Math.PI * 2);
      ctx.fillStyle = FOG;
      ctx.fill();
      ctx.fillStyle = SLATE;
      ctx.font = font(500, 16);
      ctx.textAlign = "center";
      ctx.fillText(task.who, 640, mid + 6);
      ctx.textAlign = "left";
      if (!w) { ctx.beginPath(); ctx.moveTo(x, mid - 20); ctx.lineTo(x + 20, mid); ctx.lineTo(x, mid + 20); ctx.lineTo(x - 20, mid); ctx.closePath(); ctx.fillStyle = INK; ctx.fill(); return; }
      box(ctx, x, mid - 18, w, 36, 18, task.state === "done" ? SLATE : task.state === "active" ? MIST : MIST);
      if (task.state !== "active") return;
      box(ctx, x, mid - 18, Math.max(36, w * task.progress), 36, 18, YELLOW);
      ctx.fillStyle = SLATE;
      ctx.font = font(400, 19);
      ctx.fillText(`${Math.round(task.progress * 100)}%`, x + w + 10, mid + 7);
    });
    const now = left + plan.today * col;
    ctx.fillStyle = INK;
    ctx.fillRect(now - 1.5, 240, 3, 660);
    box(ctx, now - 42, 237, 84, 26, 13, INK);
    ctx.fillStyle = WHITE;
    ctx.font = font(500, 16);
    ctx.textAlign = "center";
    ctx.fillText("Today", now, 256);
    ctx.textAlign = "left";
  },
};

/** Text broken into lines that fit a width. */
function lines(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const rows: string[] = [];
  let row = "";
  for (const word of text.split(" ")) {
    const next = row ? `${row} ${word}` : word;
    if (row && ctx.measureText(next).width > width) { rows.push(row); row = word; } else row = next;
  }
  return [...rows, row];
}

/**
 * The agent example, as it stands at `play` (0 to 1) of the scroll. First the enquiry and the agent working
 * through its steps, then the mail client with the reply typed into it. `time` turns the spinner and blinks
 * the caret.
 */
function agentFrame(ctx: CanvasRenderingContext2D, font: Font, play: number, time: number) {
  const { enquiry, agent, draft, mail } = aiExample;
  const now = playState(play, agent.checks.length);
  ctx.globalAlpha = 1;
  ctx.textAlign = "left";
  ctx.fillStyle = FOG;
  ctx.fillRect(0, 0, 1600, 900);

  if (now.mail < 1) {
    const fade = 1 - now.mail;
    ctx.globalAlpha = fade;
    ctx.fillStyle = INK;
    ctx.font = font(500, 34);
    ctx.fillText(mail.inbox, 70, 112);
    // The enquiry slides in from the left.
    const x = 70 - (1 - now.enquiry) * 140;
    ctx.globalAlpha = fade * now.enquiry;
    box(ctx, x, 250, 690, 400, 22, WHITE);
    ctx.beginPath();
    ctx.arc(x + 80, 330, 42, 0, Math.PI * 2);
    ctx.fillStyle = MIST;
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = font(400, 30);
    ctx.textAlign = "center";
    ctx.fillText(enquiry.initials, x + 80, 341);
    ctx.textAlign = "left";
    ctx.font = font(500, 40);
    ctx.fillText(enquiry.from, x + 145, 322);
    ctx.fillStyle = SLATE;
    ctx.font = font(400, 28);
    ctx.fillText(enquiry.meta, x + 145, 362);
    ctx.font = font(500, 24);
    const tag = ctx.measureText(enquiry.status).width + 40;
    box(ctx, x + 650 - tag, 300, tag, 46, 23, YELLOW);
    ctx.fillStyle = INK;
    ctx.fillText(enquiry.status, x + 670 - tag, 331);
    ctx.fillStyle = MIST;
    ctx.fillRect(x + 40, 402, 610, 2);
    ctx.fillStyle = INK;
    ctx.font = font(400, 38);
    write(ctx, enquiry.message, x + 40, 468, 610, 54);
    // The agent starts up, then works through its steps one at a time.
    ctx.globalAlpha = fade * now.agent;
    box(ctx, 820, 170, 710, 560, 22, WHITE);
    ctx.fillStyle = INK;
    ctx.font = font(500, 40);
    ctx.fillText(agent.title, 866, 250);
    ctx.fillStyle = SLATE;
    ctx.font = font(400, 28);
    ctx.fillText(now.steps[0] === "wait" ? agent.starting : now.steps.every((step) => step === "done") ? agent.finished : agent.meta, 866, 292);
    ctx.fillStyle = MIST;
    ctx.fillRect(866, 326, 618, 2);
    ctx.font = font(400, 36);
    agent.checks.forEach((check, i) => {
      const state = now.steps[i], y = 392 + i * 72;
      if (state === "wait") return;
      if (state === "done") { tick(ctx, 890, y, 24, check.done); ctx.fillStyle = INK; ctx.fillText(check.text, 936, y + 12); return; }
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(890, y, 21, 0, Math.PI * 2);
      ctx.strokeStyle = MIST;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(890, y, 21, time * 6, time * 6 + Math.PI * 0.6);
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.fillStyle = SLATE;
      ctx.fillText(`${agent.doing[i]}…`, 936, y + 12);
    });
  }

  if (now.mail > 0) {
    ctx.globalAlpha = now.mail;
    ctx.fillStyle = WHITE;
    ctx.fillRect(0, 0, 1600, 900);
    ctx.fillStyle = INK;
    ctx.fillRect(0, 0, 1600, 88);
    ctx.fillStyle = WHITE;
    ctx.font = font(500, 32);
    ctx.fillText(mail.app, 48, 56);
    ctx.font = font(500, 22);
    const label = now.sent ? mail.sentBadge : mail.badge;
    const badge = ctx.measureText(label).width + 40;
    box(ctx, 1552 - badge, 24, badge, 40, 20, YELLOW);
    ctx.fillStyle = INK;
    ctx.fillText(label, 1572 - badge, 52);
    ctx.fillStyle = FOG;
    ctx.fillRect(0, 88, 290, 812);
    ctx.font = font(400, 27);
    mail.folders.forEach((name, i) => {
      const y = 170 + i * 62, on = name === (now.sent ? mail.sentFolder : mail.folder);
      if (on) box(ctx, 20, y - 38, 250, 54, 12, WHITE);
      ctx.fillStyle = on ? INK : SLATE;
      ctx.fillText(name, 48, y);
      if (on && !now.sent) { box(ctx, 214, y - 28, 36, 34, 17, YELLOW); ctx.fillStyle = INK; ctx.font = font(500, 20); ctx.textAlign = "center"; ctx.fillText("1", 232, y - 4); ctx.textAlign = "left"; ctx.font = font(400, 27); }
    });
    const x = 350;
    ctx.fillStyle = INK;
    ctx.font = font(500, 40);
    ctx.fillText(mail.subject, x, 176);
    ctx.font = font(400, 26);
    [[mail.to, draft.meta.replace(/^To /, "")], [mail.from, mail.sender]].forEach(([label, value], i) => {
      const y = 246 + i * 56;
      ctx.fillStyle = SLATE;
      ctx.fillText(label, x, y);
      ctx.fillStyle = INK;
      ctx.fillText(value, x + 100, y);
      ctx.fillStyle = MIST;
      ctx.fillRect(x, y + 20, 1200, 2);
    });
    // The reply, typed a letter at a time, with a caret that blinks once the typing stops.
    ctx.fillStyle = INK;
    ctx.font = font(400, 36);
    const rows = lines(ctx, draft.message, 1150);
    let left = Math.round(now.typed * draft.message.length), cx = x, cy = 410;
    rows.forEach((row, i) => {
      if (left <= 0) return;
      const shown = row.slice(0, left);
      cy = 410 + i * 58;
      ctx.fillText(shown, x, cy);
      cx = x + ctx.measureText(shown).width;
      left -= row.length + 1;
    });
    if (now.mail === 1 && !now.sent && (now.typed > 0 && now.typed < 1 || Math.floor(time * 2) % 2 === 0)) ctx.fillRect(cx + 4, cy - 32, 3, 42);
    // Nothing is sent until someone approves it: the pointer goes down to the button and presses it.
    ctx.font = font(500, 26);
    const [edit, send] = draft.actions;
    const wide = ctx.measureText(edit).width + 56, wider = ctx.measureText(send).width + 56;
    const sendX = x + wide + 18;
    if (now.sent) {
      ctx.globalAlpha = now.mail;
      tick(ctx, x + 26, 802, 26);
      ctx.fillStyle = INK;
      ctx.font = font(500, 30);
      ctx.fillText(mail.sent, x + 70, 813);
    } else {
      ctx.globalAlpha = now.mail * (now.ready ? 1 : 0.3);
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.beginPath();
      ctx.roundRect(x, 770, wide, 64, 10);
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.fillText(edit, x + 28, 811);
      const down = now.pressed ? 3 : 0;
      box(ctx, sendX, 770 + down, wider, 64, 10, now.pressed ? SLATE : INK);
      ctx.fillStyle = WHITE;
      ctx.fillText(send, sendX + 28, 811 + down);
      if (now.ready) {
        ctx.font = font(400, 24);
        ctx.fillStyle = SLATE;
        ctx.fillText(draft.status, sendX + wider + 28, 810);
      }
    }
    if (now.cursor > 0) {
      // An arrow pointer, tip first, travelling from beside the text to the middle of the approve button.
      const px = 1180 + (sendX + wider / 2 - 1180) * now.cursor, py = 560 + (808 - 560) * now.cursor;
      ctx.globalAlpha = now.mail;
      ctx.beginPath();
      [[0, 0], [0, 46], [11, 36], [19, 54], [28, 50], [20, 33], [35, 33]].forEach(([dx, dy], i) => (i ? ctx.lineTo(px + dx, py + dy) : ctx.moveTo(px + dx, py + dy)));
      ctx.closePath();
      ctx.lineJoin = "round";
      ctx.lineWidth = 5;
      ctx.strokeStyle = WHITE;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function sheet() {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 900;
  const family = getComputedStyle(document.body).fontFamily;
  return { canvas, ctx: canvas.getContext("2d")!, font: ((weight, size) => `${weight} ${size}px ${family}`) as Font };
}

function drawn(kind: keyof typeof drawings) {
  const { canvas, ctx, font } = sheet();
  ctx.fillStyle = FOG;
  ctx.fillRect(0, 0, 1600, 900);
  drawings[kind](ctx, font);
  return canvas;
}

/** A texture set up for a device screen: sharp at an angle, and cropped to fill the screen from the top. */
function prepare(texture: THREE.Texture, screenAspect: number, anisotropy: number) {
  const image = texture.image as { width: number; height: number };
  const aspect = image.width / image.height;
  texture.flipY = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.repeat.set(1, 1);
  texture.offset.set(0, 0);
  if (aspect > screenAspect) { texture.repeat.x = screenAspect / aspect; texture.offset.x = (1 - texture.repeat.x) / 2; }
  else texture.repeat.y = aspect / screenAspect;
  texture.needsUpdate = true;
  return texture;
}

const TABLET = 16 / 9, PHONE = 9 / 18.65;
const damp = (from: number, to: number, k: number) => from + (to - from) * k;

type Item = { group: THREE.Group; phone: boolean; o: number; flip: number; placed: boolean };

function Scene({ index, layout, onReady }: { index: number; layout: React.RefObject<DeviceLayout>; onReady: () => void }) {
  const { scene: model } = useGLTF(manifest.devices.url, false, true);
  const images = useTexture([heroImages.siteDesktop.src, heroImages.sitePhone.src, heroImages.booking.src, heroImages.register.src]);
  const anisotropy = useThree((state) => state.gl.capabilities.getMaxAnisotropy());
  const ready = useRef(false);
  const agent = useRef({ flip: 0, play: -1, beat: -1 });

  const { items, agentGroup, root, live, liveTexture } = useMemo(() => {
    const device = (name: "device_tablet" | "device_phone", texture: THREE.Texture) => {
      const object = model.getObjectByName(name)!.clone(true);
      const screen = object.getObjectByName(`${name}_screen`) as THREE.Mesh;
      screen.material = new THREE.MeshBasicMaterial({ map: prepare(texture, name === "device_tablet" ? TABLET : PHONE, anisotropy), toneMapped: false });
      return object;
    };
    const paint = (kind: keyof typeof drawings) => new THREE.CanvasTexture(drawn(kind));
    const [siteDesktop, sitePhone, booking, register] = images;
    const website = new THREE.Group();
    const companion = device("device_phone", sitePhone);
    companion.position.set(0.43, -0.2, 0.09);
    companion.scale.setScalar(0.5);
    website.add(device("device_tablet", siteDesktop), companion);
    const wrap = (object: THREE.Object3D) => new THREE.Group().add(object);
    // In the order of heroAnswers: website, app, quoting, admin, processes.
    const groups = [website, wrap(device("device_phone", booking)), wrap(device("device_tablet", register)), wrap(device("device_tablet", paint("admin"))), wrap(device("device_tablet", paint("plan")))];
    const live = sheet();
    agentFrame(live.ctx, live.font, 0, 0);
    const liveTexture = new THREE.CanvasTexture(live.canvas);
    const agentGroup = wrap(device("device_tablet", liveTexture));
    agentGroup.visible = false;
    const root = new THREE.Group().add(...groups, agentGroup);
    const items: Item[] = groups.map((group, k) => ({ group, phone: k === 1, o: 0, flip: 0, placed: false }));
    return { items, agentGroup, root, live, liveTexture };
  }, [model, images, anisotropy]);

  useFrame((state, delta) => {
    const now = layout.current;
    if (!now || !now.fw) return;
    const { height } = state.size;
    const camera = state.camera as THREE.PerspectiveCamera;
    const distance = height / 2 / Math.tan((FOV * Math.PI) / 360);
    if (Math.abs(camera.position.z - distance) > 0.5) {
      camera.position.set(0, 0, distance);
      camera.near = distance / 20;
      camera.far = distance * 4;
      camera.updateProjectionMatrix();
    }
    // How quickly a device settles after a change: about a quarter of a second.
    const k = 1 - Math.exp(-11 * Math.min(delta, 0.1));
    const top = height / 2 - now.fy;
    const step = now.fw * 0.96 + 24;
    const lean = 1 - now.spread / 1.5;
    const sway = Math.sin(state.clock.elapsedTime * 0.7) * 0.035;
    items.forEach((item, i) => {
      const o = offset(i, index);
      const centre = o === 0;
      const size = (item.phone ? now.fh * 1.25 : now.fw) * (centre ? 1 : 0.86);
      const x = o * step * (1 + now.spread);
      const y = top - (item.phone ? now.fh * 1.25 : now.fh) / 2;
      const turn = centre ? ((now.ry * Math.PI) / 180) * lean + sway * lean : -o * 0.6;
      const tip = centre ? ((-now.rx * Math.PI) / 180) * lean : 0;
      // A device that wraps round from one end of the row to the other jumps there, unseen.
      const jump = !item.placed || Math.abs(o - item.o) > 2;
      item.o = o;
      item.placed = true;
      item.flip = damp(item.flip, centre && now.morph ? 1 : 0, k);
      const group = item.group;
      group.position.set(jump ? x : damp(group.position.x, x, k), y, 0);
      group.scale.setScalar(jump ? size : damp(group.scale.x, size, k));
      const base = jump ? turn : damp(group.rotation.y - group.userData.flip, turn, k);
      group.userData.flip = item.flip * Math.PI;
      group.rotation.set(jump ? tip : damp(group.rotation.x, tip, k), base + group.userData.flip, 0);
      group.visible = Math.abs(o) < 2 && item.flip < 0.5 && (centre || now.side > 0);
    });
    // The device in the middle turns over and comes back as the agent example.
    const flip = (agent.current.flip = damp(agent.current.flip, now.morph ? 1 : 0, k));
    agentGroup.visible = flip >= 0.5;
    agentGroup.position.set(0, top - now.fh / 2, 0);
    agentGroup.scale.setScalar(now.fw);
    agentGroup.rotation.set(0, (flip - 1) * Math.PI, 0);
    // Repaint its screen when the scroll has moved it on, and while something on it is turning or blinking.
    if (agentGroup.visible) {
      const time = state.clock.elapsedTime, stage = playState(now.play, aiExample.agent.checks.length);
      const beat = stage.steps.includes("busy") ? time : stage.mail === 1 ? Math.floor(time * 2) : 0;
      if (now.play !== agent.current.play || beat !== agent.current.beat) {
        agent.current.play = now.play;
        agent.current.beat = beat;
        agentFrame(live.ctx, live.font, now.play, time);
        liveTexture.needsUpdate = true;
      }
    }
    if (!ready.current) { ready.current = true; onReady(); }
  });

  useEffect(() => { for (const item of items) item.group.userData.flip = 0; }, [items]);

  return <primitive object={root} />;
}

class Fallback extends Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function HeroDevices({ index, layout, onReady }: { index: number; layout: React.RefObject<DeviceLayout>; onReady: () => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(true);
  const [fonts, setFonts] = useState(false);

  // The drawn examples use the page's typeface, so wait for it. Stop drawing when the hero is off screen.
  useEffect(() => {
    let alive = true;
    document.fonts.ready.then(() => { if (alive) setFonts(true); });
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting));
    if (wrap.current) observer.observe(wrap.current);
    return () => { alive = false; observer.disconnect(); };
  }, []);

  return (
    <div className="lead-gl" aria-hidden="true" ref={wrap}>
      {fonts && (
        <Fallback>
          <Canvas style={{ pointerEvents: "none" }} dpr={[1, 2]}frameloop={seen ? "always" : "never"} camera={{ fov: FOV, position: [0, 0, 1000] }} gl={{ antialias: true, alpha: true }}>
            <ambientLight intensity={0.9} />
            <directionalLight position={[300, 600, 900]} intensity={1.6} />
            <Environment resolution={64}>
              <Lightformer intensity={3} position={[0, 4, 6]} scale={[12, 5, 1]} />
              <Lightformer intensity={2} position={[-7, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 4, 1]} />
              <Lightformer intensity={2} position={[7, 1, 2]} rotation-y={-Math.PI / 2} scale={[6, 4, 1]} />
            </Environment>
            <Suspense fallback={null}><Scene index={index} layout={layout} onReady={onReady} /></Suspense>
          </Canvas>
        </Fallback>
      )}
    </div>
  );
}
