#!/usr/bin/env node
/**
 * Gera 21 GIFs animados (600x380, 20fps) com cinemática 2D articulada
 * para todos os exercícios do Treino Full Body 3x (A, B e C).
 *
 * Sem dependências npm externas: usa Google Chrome headless (CDP via WebSocket)
 * + Canvas 2D + ffmpeg.
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT_DIR, 'assets', 'gifs');
const CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const WIDTH = 600;
const HEIGHT = 380;
const FPS = 20;

const EXERCISES = [
  // Treino A
  { id: 'a1-agachamento', treino: 'A', title: 'AGACHAMENTO LIVRE', muscles: 'QUADRÍCEPS • GLÚTEOS', frames: 48 },
  { id: 'a2-supino-reto', treino: 'A', title: 'SUPINO RETO', muscles: 'PEITORAL • TRÍCEPS', frames: 48 },
  { id: 'a3-remada-curvada', treino: 'A', title: 'REMADA CURVADA', muscles: 'DORSAIS • POST. OMBRO', frames: 48 },
  { id: 'a4-desenvolvimento', treino: 'A', title: 'DESENVOLVIMENTO HALTERES', muscles: 'DELTOIDES • TRÍCEPS', frames: 48 },
  { id: 'a5-cadeira-extensora', treino: 'A', title: 'CADEIRA EXTENSORA', muscles: 'QUADRÍCEPS', frames: 48 },
  { id: 'a6-triceps-corda', treino: 'A', title: 'TRÍCEPS CORDA NA POLIA', muscles: 'TRÍCEPS', frames: 44 },
  { id: 'a7-prancha-abdominal', treino: 'A', title: 'PRANCHA ABDOMINAL', muscles: 'CORE • ABDÔMEN', frames: 40 },
  // Treino B
  { id: 'b1-stiff', treino: 'B', title: 'TERRA ROMENO (STIFF)', muscles: 'POSTERIOR • GLÚTEOS', frames: 52 },
  { id: 'b2-puxada-frontal', treino: 'B', title: 'PUXADA FRONTAL POLIA', muscles: 'LATÍSSIMO • BÍCEPS', frames: 48 },
  { id: 'b3-leg-press', treino: 'B', title: 'LEG PRESS 45°', muscles: 'QUADRÍCEPS • GLÚTEOS', frames: 48 },
  { id: 'b4-supino-inclinado', treino: 'B', title: 'SUPINO INCLINADO', muscles: 'PEITORAL SUPERIOR', frames: 48 },
  { id: 'b5-mesa-flexora', treino: 'B', title: 'MESA FLEXORA', muscles: 'POSTERIOR DE COXA', frames: 48 },
  { id: 'b6-rosca-direta', treino: 'B', title: 'ROSCA DIRETA', muscles: 'BÍCEPS', frames: 44 },
  { id: 'b7-abdominal-infra', treino: 'B', title: 'ABDOMINAL INFRA', muscles: 'ABDÔMEN INFERIOR', frames: 48 },
  // Treino C
  { id: 'c1-agachamento-bulgaro', treino: 'C', title: 'AGACHAMENTO BÚLGARO', muscles: 'QUADRÍCEPS • GLÚTEOS', frames: 48 },
  { id: 'c2-remada-serrote', treino: 'C', title: 'REMADA SERROTE', muscles: 'DORSAIS • CORE', frames: 48 },
  { id: 'c3-crucifixo-peck-deck', treino: 'C', title: 'CRUCIFIXO PECK DECK', muscles: 'PEITORAL', frames: 48 },
  { id: 'c4-elevacao-lateral', treino: 'C', title: 'ELEVAÇÃO LATERAL', muscles: 'DELTOIDE LATERAL', frames: 44 },
  { id: 'c5-cadeira-abdutora', treino: 'C', title: 'CADEIRA ABDUTORA', muscles: 'GLÚTEO MÉDIO • ABDUTOR', frames: 44 },
  { id: 'c6-biset-martelo-testa', treino: 'C', title: 'BI-SET: MARTELO + TESTA', muscles: 'BÍCEPS + TRÍCEPS', frames: 56 },
  { id: 'c7-abdominal-supra', treino: 'C', title: 'ABDOMINAL SUPRA', muscles: 'ABDÔMEN SUPERIOR', frames: 44 },

  // Calistenia em Casa — Treino A
  { id: 'cal-a1-agachamento-livre', mode: 'casa', treino: 'A', title: 'AGACHAMENTO PESO CORPORAL', muscles: 'QUADRÍCEPS • GLÚTEOS', frames: 48 },
  { id: 'cal-a2-flexao-tradicional', mode: 'casa', treino: 'A', title: 'FLEXÃO DE BRAÇO', muscles: 'PEITORAL • TRÍCEPS', frames: 48 },
  { id: 'cal-a3-superman-puxada', mode: 'casa', treino: 'A', title: 'SUPERMAN PUXADA DORSAL', muscles: 'DORSAIS • LOMBAR', frames: 48 },
  { id: 'cal-a4-flexao-pike', mode: 'casa', treino: 'A', title: 'FLEXÃO PIKE (OMBROS)', muscles: 'DELTOIDES • TRÍCEPS', frames: 48 },
  { id: 'cal-a5-cadeira-chinesa', mode: 'casa', treino: 'A', title: 'CADEIRA CHINESA (WALL SIT)', muscles: 'QUADRÍCEPS', frames: 40 },
  { id: 'cal-a6-mergulho-cadeira', mode: 'casa', treino: 'A', title: 'MERGULHO NA CADEIRA', muscles: 'TRÍCEPS • OMBROS', frames: 46 },
  { id: 'cal-a7-prancha-toque-ombro', mode: 'casa', treino: 'A', title: 'PRANCHA TOQUE NO OMBRO', muscles: 'CORE • ABDÔMEN', frames: 48 },

  // Calistenia em Casa — Treino B
  { id: 'cal-b1-elevacao-pelvica', mode: 'casa', treino: 'B', title: 'ELEVAÇÃO PÉLVICA (PONTE)', muscles: 'POSTERIOR • GLÚTEOS', frames: 48 },
  { id: 'cal-b2-remada-invertida', mode: 'casa', treino: 'B', title: 'REMADA INVERTIDA NA MESA', muscles: 'LATÍSSIMO • BÍCEPS', frames: 48 },
  { id: 'cal-b3-afundo-alternado', mode: 'casa', treino: 'B', title: 'AFUNDO NO LUGAR (PASSADA)', muscles: 'QUADRÍCEPS • GLÚTEOS', frames: 48 },
  { id: 'cal-b4-flexao-declinada', mode: 'casa', treino: 'B', title: 'FLEXÃO DECLINADA (PÉS ALTOS)', muscles: 'PEITORAL SUPERIOR', frames: 48 },
  { id: 'cal-b5-posterior-deslizante', mode: 'casa', treino: 'B', title: 'POSTERIOR DESLIZANTE (MEIA)', muscles: 'POSTERIOR DE COXA', frames: 48 },
  { id: 'cal-b6-rosca-mochila', mode: 'casa', treino: 'B', title: 'ROSCA BÍCEPS COM MOCHILA', muscles: 'BÍCEPS', frames: 44 },
  { id: 'cal-b7-abdominal-infra-solo', mode: 'casa', treino: 'B', title: 'ABDOMINAL INFRA NO SOLO', muscles: 'ABDÔMEN INFERIOR', frames: 48 },

  // Calistenia em Casa — Treino C
  { id: 'cal-c1-bulgaro-cadeira', mode: 'casa', treino: 'C', title: 'BÚLGARO NA CADEIRA', muscles: 'QUADRÍCEPS • GLÚTEOS', frames: 48 },
  { id: 'cal-c2-remada-mochila', mode: 'casa', treino: 'C', title: 'REMADA SERROTE COM MOCHILA', muscles: 'DORSAIS • CORE', frames: 48 },
  { id: 'cal-c3-flexao-aberta', mode: 'casa', treino: 'C', title: 'FLEXÃO ABERTA (PEITORAL)', muscles: 'PEITORAL', frames: 48 },
  { id: 'cal-c4-elevacao-lateral-garrafas', mode: 'casa', treino: 'C', title: 'ELEVAÇÃO LATERAL (GARRAFAS)', muscles: 'DELTOIDE LATERAL', frames: 44 },
  { id: 'cal-c5-abducao-lateral', mode: 'casa', treino: 'C', title: 'ABDUÇÃO LATERAL NO SOLO', muscles: 'GLÚTEO MÉDIO • ABDUTOR', frames: 44 },
  { id: 'cal-c6-biset-diamante-escalador', mode: 'casa', treino: 'C', title: 'BI-SET: DIAMANTE + ESCALADOR', muscles: 'TRÍCEPS + METABÓLICO', frames: 56 },
  { id: 'cal-c7-abdominal-bicicleta', mode: 'casa', treino: 'C', title: 'ABDOMINAL BICICLETA', muscles: 'ABDÔMEN • OBLÍQUOS', frames: 48 },
];

/** HTML + motor de renderização 2D injetado no Chrome headless */
const RENDERER_HTML = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;background:#0b1120;">
<canvas id="c" width="${WIDTH}" height="${HEIGHT}"></canvas>
<script>
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = ${WIDTH}, H = ${HEIGHT};

const PAL = {
  bg: '#0b1120',
  bgPanel: '#111c33',
  grid: 'rgba(56, 189, 248, 0.055)',
  floor: '#334155',
  equip: '#475569',
  equipDark: '#1e293b',
  equipLight: '#64748b',
  pad: '#334155',
  bar: '#94a3b8',
  plate: '#f97316',
  plateRim: '#fdba74',
  backLimb: '#64748b',
  torso: '#cbd5e1',
  frontLimb: '#f1f5f9',
  skin: '#e2e8f0',
  joint: '#0f172a',
  cyan: '#38bdf8',
  orange: '#f97316',
  purple: '#a855f7',
  green: '#22c55e',
  text: '#f8fafc',
  muted: '#94a3b8'
};

function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
function easeWave(t) { return 0.5 - 0.5 * Math.cos(2 * Math.PI * t); }
function dist(a, b) { return Math.hypot(b.x - a.x, b.y - a.y); }
function pt(x, y) { return { x, y }; }

/** Cinemática inversa 2D de 2 ossos com direção de dobra configurável (+1 ou -1) */
function solveIK(root, target, l1, l2, bend = 1) {
  const dx = target.x - root.x;
  const dy = target.y - root.y;
  let d = Math.hypot(dx, dy);
  const maxD = (l1 + l2) * 0.995;
  const minD = Math.abs(l1 - l2) + 1;
  d = clamp(d, minD, maxD);
  const baseAngle = Math.atan2(dy, dx);
  const cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  const angleA = Math.acos(cosA);
  const jointAngle = baseAngle + bend * angleA;
  return {
    x: root.x + Math.cos(jointAngle) * l1,
    y: root.y + Math.sin(jointAngle) * l1
  };
}

function drawBackground(ex, t, phaseText, phaseVal) {
  ctx.fillStyle = PAL.bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle radial glow behind center
  const rg = ctx.createRadialGradient(W * 0.5, H * 0.52, 20, W * 0.5, H * 0.52, 260);
  rg.addColorStop(0, 'rgba(30, 58, 138, 0.22)');
  rg.addColorStop(1, 'rgba(11, 17, 32, 0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, W, H);

  // Blueprint grid
  ctx.strokeStyle = PAL.grid;
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 30) {
    ctx.beginPath(); ctx.moveTo(x, 44); ctx.lineTo(x, H - 36); ctx.stroke();
  }
  for (let y = 44; y <= H - 36; y += 30) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // Top HUD bar
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.fillRect(0, 0, W, 44);
  ctx.strokeStyle = '#1e293b';
  ctx.beginPath(); ctx.moveTo(0, 44); ctx.lineTo(W, 44); ctx.stroke();

  const isHome = ex.mode === 'casa';
  const badgeColor = isHome
    ? PAL.green
    : ex.treino === 'A'
      ? PAL.cyan
      : ex.treino === 'B'
        ? PAL.orange
        : PAL.purple;
  const badgeText = isHome ? 'CASA ' + ex.treino : ex.treino;
  const badgeW = isHome ? 64 : 28;
  ctx.fillStyle = badgeColor;
  roundRect(14, 10, badgeW, 24, 6, true);
  ctx.fillStyle = (isHome || ex.treino === 'A') ? '#0f172a' : '#ffffff';
  ctx.font = '800 ' + (isHome ? '11.5' : '13') + 'px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, 14 + badgeW / 2, 22.5);

  ctx.fillStyle = PAL.text;
  ctx.font = '800 ' + (isHome ? '13' : '14') + 'px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(ex.title, 14 + badgeW + 8, 22.5);

  // Muscle pill on right
  ctx.font = '700 10.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const mText = ex.muscles;
  const mw = ctx.measureText(mText).width + 18;
  ctx.fillStyle = 'rgba(249, 115, 22, 0.16)';
  roundRect(W - mw - 14, 11, mw, 22, 11, true);
  ctx.strokeStyle = 'rgba(249, 115, 22, 0.45)';
  ctx.lineWidth = 1;
  roundRect(W - mw - 14, 11, mw, 22, 11, false, true);
  ctx.fillStyle = '#fdba74';
  ctx.textAlign = 'center';
  ctx.fillText(mText, W - 14 - mw / 2, 22.5);

  // Bottom HUD bar
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.fillRect(0, H - 36, W, 36);
  ctx.strokeStyle = '#1e293b';
  ctx.beginPath(); ctx.moveTo(0, H - 36); ctx.lineTo(W, H - 36); ctx.stroke();

  // Phase bar
  const barX = 16, barY = H - 20, barW = 220, barH = 6;
  ctx.fillStyle = '#1e293b';
  roundRect(barX, barY, barW, barH, 3, true);
  ctx.fillStyle = phaseVal > 0.55 ? PAL.orange : PAL.cyan;
  roundRect(barX, barY, Math.max(8, barW * phaseVal), barH, 3, true);

  ctx.fillStyle = PAL.muted;
  ctx.font = '700 11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(phaseText, W - 16, H - 17);
}

function roundRect(x, y, w, h, r, fill = false, stroke = false) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  if (fill) ctx.fill();
  if (stroke) ctx.stroke();
}

function drawFloor(y = 320, x1 = 40, x2 = 560) {
  ctx.strokeStyle = PAL.floor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();
}

function drawMat(x, y, w, h = 8) {
  ctx.fillStyle = '#1e3a5f';
  roundRect(x, y - h, w, h, 4, true);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1;
  roundRect(x, y - h, w, h, 4, false, true);
}

function drawLimb(p1, p2, w1, w2, color, highlight = 0) {
  const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
  const nx = -Math.sin(angle), ny = Math.cos(angle);
  ctx.beginPath();
  ctx.moveTo(p1.x + nx * w1 * 0.5, p1.y + ny * w1 * 0.5);
  ctx.lineTo(p2.x + nx * w2 * 0.5, p2.y + ny * w2 * 0.5);
  ctx.arc(p2.x, p2.y, w2 * 0.5, angle + Math.PI / 2, angle - Math.PI / 2, true);
  ctx.lineTo(p1.x - nx * w1 * 0.5, p1.y - ny * w1 * 0.5);
  ctx.arc(p1.x, p1.y, w1 * 0.5, angle - Math.PI / 2, angle + Math.PI / 2, true);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  if (highlight > 0.05) {
    const mid = pt(lerp(p1.x, p2.x, 0.45), lerp(p1.y, p2.y, 0.45));
    const len = dist(p1, p2) * 0.36;
    const rad = Math.max(w1, w2) * 0.58;
    ctx.save();
    ctx.translate(mid.x, mid.y);
    ctx.rotate(angle);
    ctx.fillStyle = \`rgba(249, 115, 22, \${0.25 + 0.65 * highlight})\`;
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = 12 * highlight;
    ctx.beginPath();
    ctx.ellipse(0, 0, len, rad, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawJoint(p, r = 4.5, color = PAL.cyan) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawHead(p, r = 13, dir = 1) {
  ctx.fillStyle = PAL.skin;
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.fill();
  // Headband / athletic accent
  ctx.strokeStyle = PAL.cyan;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(p.x, p.y - 1, r - 1, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  if (dir !== 0) {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(p.x + dir * r * 0.45, p.y - 1, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawShoe(ankle, dir = 1) {
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.ellipse(ankle.x + dir * 7, ankle.y + 3, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawTorso(hip, shoulder, wHip = 18, wSh = 24, highlight = 0, muscleSpot = 0.5) {
  drawLimb(hip, shoulder, wHip, wSh, PAL.torso, 0);
  if (highlight > 0.05) {
    const angle = Math.atan2(shoulder.y - hip.y, shoulder.x - hip.x);
    const spot = pt(lerp(hip.x, shoulder.x, muscleSpot), lerp(hip.y, shoulder.y, muscleSpot));
    ctx.save();
    ctx.translate(spot.x, spot.y);
    ctx.rotate(angle);
    ctx.fillStyle = \`rgba(249, 115, 22, \${0.28 + 0.65 * highlight})\`;
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = 14 * highlight;
    ctx.beginPath();
    ctx.ellipse(0, 0, dist(hip, shoulder) * 0.28, wSh * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawBarbellSide(center, plateR = 20) {
  ctx.fillStyle = PAL.equipDark;
  ctx.strokeStyle = PAL.plate;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(center.x, center.y, plateR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PAL.bar;
  ctx.beginPath();
  ctx.arc(center.x, center.y, 4.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawBarbellFront(cx, cy, width = 150) {
  ctx.strokeStyle = PAL.bar;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - width / 2, cy);
  ctx.lineTo(cx + width / 2, cy);
  ctx.stroke();
  for (const s of [-1, 1]) {
    const px = cx + s * (width / 2 - 14);
    ctx.fillStyle = PAL.plate;
    roundRect(px - 5, cy - 18, 10, 36, 3, true);
    ctx.fillStyle = PAL.plateRim;
    roundRect(px + s * 9 - 3, cy - 13, 6, 26, 2, true);
  }
}

function drawDumbbell(center, angle = 0, size = 1) {
  ctx.save();
  ctx.translate(center.x, center.y);
  ctx.rotate(angle);
  ctx.strokeStyle = PAL.bar;
  ctx.lineWidth = 4 * size;
  ctx.beginPath();
  ctx.moveTo(-12 * size, 0);
  ctx.lineTo(12 * size, 0);
  ctx.stroke();
  ctx.fillStyle = PAL.plate;
  roundRect(-17 * size, -8 * size, 7 * size, 16 * size, 2, true);
  roundRect(10 * size, -8 * size, 7 * size, 16 * size, 2, true);
  ctx.restore();
}

function drawArrow(x1, y1, x2, y2) {
  ctx.save();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
  ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.setLineDash([]);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - 9 * Math.cos(ang - 0.5), y2 - 9 * Math.sin(ang - 0.5));
  ctx.lineTo(x2 - 9 * Math.cos(ang + 0.5), y2 - 9 * Math.sin(ang + 0.5));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBench(x, y, w = 160) {
  ctx.fillStyle = PAL.equip;
  roundRect(x, y, w, 12, 4, true);
  ctx.strokeStyle = PAL.equipLight;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 22, y + 12); ctx.lineTo(x + 22, 320);
  ctx.moveTo(x + w - 22, y + 12); ctx.lineTo(x + w - 22, 320);
  ctx.stroke();
}

function drawPulleyTower(x, stackOffset = 0) {
  ctx.strokeStyle = PAL.equipLight;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x, 65); ctx.lineTo(x, 320);
  ctx.moveTo(x - 28, 320); ctx.lineTo(x + 28, 320);
  ctx.moveTo(x, 65); ctx.lineTo(x - 55, 65);
  ctx.stroke();
  // Weight stack
  const sy = 235 - stackOffset;
  ctx.fillStyle = PAL.equipDark;
  roundRect(x - 16, sy, 32, 48, 3, true);
  ctx.strokeStyle = PAL.plate;
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 14, sy + 10 + i * 10);
    ctx.lineTo(x + 14, sy + 10 + i * 10);
    ctx.stroke();
  }
}

function drawChair(x, seatY = 236, w = 78, backSide = 'left') {
  ctx.fillStyle = PAL.equip;
  roundRect(x, seatY, w, 12, 4, true);
  ctx.strokeStyle = PAL.equipLight;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 12, seatY + 12); ctx.lineTo(x + 12, 320);
  ctx.moveTo(x + w - 12, seatY + 12); ctx.lineTo(x + w - 12, 320);
  if (backSide === 'left') {
    ctx.moveTo(x + 10, seatY - 76); ctx.lineTo(x + 10, seatY);
  } else if (backSide === 'right') {
    ctx.moveTo(x + w - 10, seatY - 76); ctx.lineTo(x + w - 10, seatY);
  }
  ctx.stroke();
}

function drawBackpack(hand, scale = 1) {
  ctx.save();
  ctx.translate(hand.x, hand.y + 18 * scale);
  ctx.strokeStyle = PAL.plateRim;
  ctx.lineWidth = 3 * scale;
  ctx.beginPath();
  ctx.arc(0, -14 * scale, 7 * scale, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = PAL.equip;
  roundRect(-14 * scale, -12 * scale, 28 * scale, 34 * scale, 6 * scale, true);
  ctx.fillStyle = PAL.plate;
  roundRect(-10 * scale, 2 * scale, 20 * scale, 14 * scale, 4 * scale, true);
  ctx.restore();
}

function drawBottle(hand, angle = 0, scale = 1) {
  ctx.save();
  ctx.translate(hand.x, hand.y);
  ctx.rotate(angle);
  ctx.fillStyle = '#0ea5e9';
  roundRect(-6 * scale, -12 * scale, 12 * scale, 24 * scale, 4 * scale, true);
  ctx.fillStyle = '#e2e8f0';
  roundRect(-3 * scale, -16 * scale, 6 * scale, 5 * scale, 1 * scale, true);
  ctx.restore();
}

/* ================= CADA EXERCÍCIO ================= */
const SCENES = {
  'a1-agachamento': (t) => {
    const p = easeWave(t); // 0 = em pé, 1 = agachado
    const phase = t < 0.5 ? 'DESCIDA CONTROLADA • JOELHOS ALINHADOS' : 'SUBIDA • EMPURRE PELOS CALCANHARES';
    drawFloor(320);
    // Squat rack silhouette
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(220, 90); ctx.lineTo(220, 320); ctx.moveTo(200, 320); ctx.lineTo(240, 320); ctx.stroke();

    const ankle = pt(300, 314);
    const hip = pt(lerp(292, 255, p), lerp(196, 258, p));
    const knee = solveIK(hip, ankle, 62, 62, -1); // joelho vai pra frente (+x? Wait: +x is right, facing right -> bend -1 puts knee right!)
    // Verify knee direction: hip (255,258), ankle (300,314), dx=45, dy=56, baseAngle ~ 0.9 rad. bend=-1 gives smaller angle -> knee right/up (+x)
    const shoulder = pt(lerp(296, 294, p), lerp(124, 192, p));
    const head = pt(shoulder.x + 6, shoulder.y - 22);
    const hand = pt(shoulder.x + 4, shoulder.y + 4);
    const elbow = solveIK(shoulder, hand, 26, 26, 1);

    drawShoe(ankle, 1);
    drawLimb(hip, knee, 22, 16, PAL.frontLimb, p);
    drawLimb(knee, ankle, 15, 10, PAL.frontLimb, 0);
    drawTorso(hip, shoulder, 20, 26, p * 0.5, 0.2);
    drawHead(head, 13, 1);
    drawLimb(shoulder, elbow, 12, 10, PAL.frontLimb);
    drawLimb(elbow, hand, 10, 8, PAL.frontLimb);
    drawBarbellSide(pt(shoulder.x - 4, shoulder.y + 2), 20);
    drawJoint(hip); drawJoint(knee); drawJoint(shoulder);
    drawArrow(365, lerp(145, 200, p), 365, p < 0.5 ? 210 : 135);
    return [phase, p];
  },

  'a2-supino-reto': (t) => {
    const p = easeWave(t); // 0 = em cima, 1 = no peito
    const phase = t < 0.5 ? 'DESCIDA CONTROLADA ATÉ O PEITO' : 'EMPURRE EXPLOSIVO • PEITORAL';
    drawFloor(320);
    drawBench(190, 232, 190);
    // Rack upright
    ctx.strokeStyle = PAL.equipLight; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(222, 150); ctx.lineTo(222, 320); ctx.stroke();

    const hip = pt(320, 224);
    const shoulder = pt(242, 222);
    const head = pt(214, 218);
    const knee = pt(375, 230);
    const ankle = pt(390, 314);
    const barPos = pt(255, lerp(145, 202, p));
    const elbow = solveIK(shoulder, barPos, 36, 36, 1);

    drawShoe(ankle, 1);
    drawLimb(hip, knee, 20, 15, PAL.frontLimb);
    drawLimb(knee, ankle, 14, 10, PAL.frontLimb);
    drawTorso(hip, shoulder, 20, 24, 1 - p * 0.7, 0.85);
    drawHead(head, 13, 0);
    drawLimb(shoulder, elbow, 13, 11, PAL.frontLimb, (1 - p) * 0.5);
    drawLimb(elbow, barPos, 11, 9, PAL.frontLimb, (1 - p) * 0.6);
    drawBarbellSide(barPos, 21);
    drawJoint(shoulder); drawJoint(elbow);
    drawArrow(305, 195, 305, 145);
    return [phase, 1 - p];
  },

  'a3-remada-curvada': (t) => {
    const p = easeWave(t); // 0 = braços estendidos, 1 = puxada no umbigo
    const phase = t < 0.5 ? 'PUXADA EM DIREÇÃO AO UMBIGO' : 'RETORNO CONTROLADO • COSTAS FIRMES';
    drawFloor(320);
    const ankle = pt(275, 314);
    const hip = pt(258, 205);
    const knee = solveIK(hip, ankle, 58, 58, -1);
    const shoulder = pt(322, 158);
    const head = pt(346, 144);
    const barPos = pt(lerp(322, 294, p), lerp(236, 192, p));
    const elbow = solveIK(shoulder, barPos, 38, 38, 1);

    drawShoe(ankle, 1);
    drawLimb(hip, knee, 22, 16, PAL.frontLimb);
    drawLimb(knee, ankle, 15, 10, PAL.frontLimb);
    drawTorso(hip, shoulder, 20, 25, p, 0.72);
    drawHead(head, 13, 1);
    drawLimb(shoulder, elbow, 13, 10, PAL.frontLimb, p * 0.5);
    drawLimb(elbow, barPos, 10, 8, PAL.frontLimb);
    drawBarbellSide(barPos, 20);
    drawJoint(hip); drawJoint(shoulder); drawJoint(elbow);
    drawArrow(355, 225, 330, 185);
    return [phase, p];
  },

  'a4-desenvolvimento': (t) => {
    const p = easeWave(t); // 0 = ombros, 1 = acima da cabeça
    const phase = t < 0.5 ? 'EMPURRE ACIMA DA CABEÇA' : 'DESCIDA CONTROLADA ATÉ AS ORELHAS';
    drawFloor(320);
    // Banco vertical (visão frontal)
    ctx.fillStyle = PAL.equip;
    roundRect(280, 140, 40, 105, 6, true);
    roundRect(268, 238, 64, 14, 4, true);
    ctx.strokeStyle = PAL.equipLight; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(300, 252); ctx.lineTo(300, 320); ctx.stroke();

    const hip = pt(300, 228);
    const shoulderC = pt(300, 152);
    const head = pt(300, 122);
    // Pernas abertas na frente
    for (const s of [-1, 1]) {
      const k = pt(300 + s * 28, 252);
      const a = pt(300 + s * 32, 314);
      drawLimb(pt(300 + s * 10, 232), k, 18, 14, PAL.frontLimb);
      drawLimb(k, a, 14, 10, PAL.frontLimb);
      drawShoe(a, s);
    }
    drawTorso(hip, shoulderC, 28, 36, p * 0.35, 0.85);
    drawHead(head, 14, 0);

    for (const s of [-1, 1]) {
      const sh = pt(300 + s * 22, 152);
      const hand = pt(300 + s * lerp(36, 20, p), lerp(136, 86, p));
      const elbow = solveIK(sh, hand, 30, 30, s);
      drawLimb(sh, elbow, 13, 10, PAL.frontLimb, p);
      drawLimb(elbow, hand, 10, 8, PAL.frontLimb, p * 0.5);
      drawDumbbell(hand, 0, 0.95);
      drawJoint(sh); drawJoint(elbow);
    }
    drawArrow(232, 140, 232, 85);
    drawArrow(368, 140, 368, 85);
    return [phase, p];
  },

  'a5-cadeira-extensora': (t) => {
    const p = easeWave(t); // 0 = dobrada, 1 = estendida
    const phase = t < 0.5 ? 'ESTENDA OS JOELHOS TOTALMENTE' : 'RETORNO CONTROLADO';
    drawFloor(320);
    // Estrutura da máquina
    ctx.strokeStyle = PAL.equipLight; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(210, 135); ctx.lineTo(210, 320);
    ctx.moveTo(210, 230); ctx.lineTo(310, 230);
    ctx.moveTo(285, 230); ctx.lineTo(285, 320);
    ctx.stroke();
    ctx.fillStyle = PAL.equip;
    roundRect(202, 145, 16, 80, 4, true); // encosto
    roundRect(218, 222, 92, 14, 4, true); // assento

    const hip = pt(236, 212);
    const shoulder = pt(228, 146);
    const head = pt(228, 118);
    const knee = pt(306, 214);
    const ang = lerp(Math.PI * 0.48, -0.04, p);
    const ankle = pt(knee.x + Math.cos(ang) * 72, knee.y + Math.sin(ang) * 72);

    drawTorso(hip, shoulder, 20, 24);
    drawHead(head, 13, 1);
    drawLimb(hip, knee, 23, 17, PAL.frontLimb, p);
    drawLimb(knee, ankle, 16, 11, PAL.frontLimb);
    drawShoe(ankle, 1);
    // Braço articulado da máquina + rolo
    ctx.strokeStyle = PAL.bar; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(306, 226); ctx.lineTo(ankle.x, ankle.y); ctx.stroke();
    ctx.fillStyle = PAL.plate;
    ctx.beginPath(); ctx.arc(ankle.x + 4, ankle.y - 2, 9, 0, Math.PI * 2); ctx.fill();
    drawJoint(knee);
    drawArrow(335, 275, 378, 215);
    return [phase, p];
  },

  'a6-triceps-corda': (t) => {
    const p = easeWave(t); // 0 = cima (90deg), 1 = estendido embaixo
    const phase = t < 0.5 ? 'ESTENDA E ABRA A CORDA EMBAIXO' : 'CONTROLE A SUBIDA • COTOVELOS FIXOS';
    drawFloor(320);
    drawPulleyTower(390, p * 45);

    const ankle = pt(246, 314);
    const knee = pt(248, 254);
    const hip = pt(242, 196);
    const shoulder = pt(252, 132);
    const head = pt(258, 105);
    const elbow = pt(264, 174); // cotovelo fixo
    const handAng = lerp(-0.35, 1.38, p);
    const hand = pt(elbow.x + Math.cos(handAng) * 44, elbow.y + Math.sin(handAng) * 44);

    // Cabo da polia
    ctx.strokeStyle = PAL.bar; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(335, 65); ctx.lineTo(hand.x, hand.y - 6); ctx.stroke();

    drawShoe(ankle, 1);
    drawLimb(hip, knee, 20, 15, PAL.frontLimb);
    drawLimb(knee, ankle, 14, 10, PAL.frontLimb);
    drawTorso(hip, shoulder, 20, 24);
    drawHead(head, 13, 1);
    drawLimb(shoulder, elbow, 14, 11, PAL.frontLimb, p);
    drawLimb(elbow, hand, 11, 8, PAL.frontLimb, p * 0.4);
    // Corda
    ctx.strokeStyle = PAL.plate; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(hand.x, hand.y - 6); ctx.lineTo(hand.x - 6, hand.y + 8); ctx.stroke();
    drawJoint(elbow);
    drawArrow(322, 170, 322, 222);
    return [phase, p];
  },

  'a7-prancha-abdominal': (t) => {
    const pulse = 0.5 + 0.5 * Math.sin(2 * Math.PI * t * 2);
    drawFloor(320);
    drawMat(110, 318, 380, 8);

    const ankle = pt(158, 306);
    const knee = pt(225, 282);
    const hip = pt(295, 258);
    const shoulder = pt(382, 234);
    const head = pt(414, 224);
    const elbow = pt(382, 304);
    const hand = pt(418, 304);

    // Subtle breathing / tension micro-oscillation
    const breath = Math.sin(2 * Math.PI * t * 2) * 1.5;
    hip.y += breath;

    drawShoe(ankle, -1);
    drawLimb(hip, knee, 20, 15, PAL.frontLimb, pulse * 0.3);
    drawLimb(knee, ankle, 14, 10, PAL.frontLimb);
    drawTorso(hip, shoulder, 20, 24, 0.55 + 0.45 * pulse, 0.38);
    drawHead(head, 13, 1);
    drawLimb(shoulder, elbow, 13, 10, PAL.frontLimb);
    drawLimb(elbow, hand, 10, 8, PAL.frontLimb);
    drawJoint(shoulder); drawJoint(elbow);

    // Core isometric badge
    ctx.fillStyle = \`rgba(249, 115, 22, \${0.7 + 0.3 * pulse})\`;
    ctx.font = '800 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ISOMETRIA • CORE & GLÚTEOS CONTRAÍDOS', 300, 165);
    // Straight alignment guide
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.setLineDash([5, 5]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(158, 306); ctx.lineTo(395, 230); ctx.stroke();
    ctx.setLineDash([]);
    return ['ISOMETRIA • 40s A 60s DE SUSTENTAÇÃO', (t + 0.15) % 1];
  },

  'b1-stiff': (t) => {
    const p = easeWave(t); // 0 = em pé, 1 = inclinado
    const phase = t < 0.5 ? 'QUADRIL PARA TRÁS • COLUNA RETA' : 'SUBIDA CONTRAÍNDO GLÚTEO E POSTERIOR';
    drawFloor(320);

    const ankle = pt(292, 314);
    const hip = pt(lerp(292, 242, p), lerp(200, 212, p));
    const knee = solveIK(hip, ankle, 58, 58, -1);
    const torsoAng = lerp(-Math.PI / 2, -0.05, p);
    const shoulder = pt(hip.x + Math.cos(torsoAng) * 74, hip.y + Math.sin(torsoAng) * 74);
    const head = pt(shoulder.x + Math.cos(torsoAng) * 24, shoulder.y + Math.sin(torsoAng) * 24);
    const hand = pt(shoulder.x + 4, shoulder.y + 68);
    const elbow = solveIK(shoulder, hand, 35, 35, 1);

    drawShoe(ankle, 1);
    drawLimb(hip, knee, 22, 16, PAL.frontLimb, p);
    drawLimb(knee, ankle, 15, 10, PAL.frontLimb);
    drawTorso(hip, shoulder, 20, 24, p * 0.65, 0.15);
    drawHead(head, 13, 1);
    drawLimb(shoulder, elbow, 12, 10, PAL.frontLimb);
    drawLimb(elbow, hand, 10, 8, PAL.frontLimb);
    drawBarbellSide(hand, 20);
    drawJoint(hip); drawJoint(knee);
    drawArrow(220, 200, 185, 205);
    return [phase, p];
  },

  'b2-puxada-frontal': (t) => {
    const p = easeWave(t); // 0 = barra em cima, 1 = barra no peito
    const phase = t < 0.5 ? 'PUXE COTOVELOS PARA BAIXO ATÉ O PEITO' : 'ALONGAMENTO CONTROLADO ACIMA';
    drawFloor(320);
    // Estrutura torre frontal
    ctx.strokeStyle = PAL.equipLight; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(210, 60); ctx.lineTo(210, 320);
    ctx.moveTo(390, 60); ctx.lineTo(390, 320);
    ctx.moveTo(210, 60); ctx.lineTo(390, 60);
    ctx.stroke();
    ctx.fillStyle = PAL.equip;
    roundRect(272, 238, 56, 14, 4, true); // banco
    ctx.beginPath(); ctx.moveTo(300, 252); ctx.lineTo(300, 320); ctx.stroke();

    const hip = pt(300, 230);
    const shoulderC = pt(300, 156);
    const head = pt(300, 126);
    const barY = lerp(88, 152, p);

    // Cabo central
    ctx.strokeStyle = PAL.bar; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(300, 60); ctx.lineTo(300, barY); ctx.stroke();

    for (const s of [-1, 1]) {
      const k = pt(300 + s * 22, 252);
      const a = pt(300 + s * 24, 314);
      drawLimb(pt(300 + s * 10, 232), k, 18, 14, PAL.frontLimb);
      drawLimb(k, a, 14, 10, PAL.frontLimb);
      drawShoe(a, s);
    }
    drawTorso(hip, shoulderC, 26, 38, p, 0.65);
    drawHead(head, 14, 0);

    // Barra aberta
    ctx.strokeStyle = PAL.plate; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(234, barY); ctx.lineTo(366, barY); ctx.stroke();

    for (const s of [-1, 1]) {
      const sh = pt(300 + s * 22, 156);
      const hand = pt(300 + s * 58, barY);
      const elbow = solveIK(sh, hand, 34, 34, -s);
      drawLimb(sh, elbow, 13, 10, PAL.frontLimb, p * 0.45);
      drawLimb(elbow, hand, 10, 8, PAL.frontLimb);
      drawJoint(sh); drawJoint(elbow);
    }
    drawArrow(225, 95, 225, 148);
    return [phase, p];
  },

  'b3-leg-press': (t) => {
    const p = easeWave(t); // 0 = joelhos dobrados, 1 = empurrado
    const phase = t < 0.5 ? 'EMPURRE A PLATAFORMA SEM TRAVAR JOELHO' : 'DESCIDA CONTROLADA ATÉ 90°';
    drawFloor(320);
    // Trilho 45 graus
    ctx.strokeStyle = PAL.equipLight; ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(150, 320); ctx.lineTo(420, 320);
    ctx.moveTo(245, 320); ctx.lineTo(425, 140);
    ctx.stroke();
    // Encosto inclinado
    ctx.fillStyle = PAL.equip;
    ctx.save(); ctx.translate(185, 250); ctx.rotate(-0.65);
    roundRect(-38, -8, 86, 14, 4, true); ctx.restore();

    const hip = pt(222, 266);
    const shoulder = pt(178, 222);
    const head = pt(160, 200);
    const sledOffset = lerp(0, 52, p);
    const foot = pt(322 + sledOffset, 188 - sledOffset);
    const knee = solveIK(hip, foot, 62, 60, -1);

    // Plataforma + anilha
    ctx.save(); ctx.translate(foot.x + 12, foot.y - 6); ctx.rotate(-Math.PI / 4);
    ctx.fillStyle = PAL.equip; roundRect(-6, -34, 12, 68, 3, true);
    ctx.fillStyle = PAL.plate; ctx.beginPath(); ctx.arc(16, 0, 16, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    drawTorso(hip, shoulder, 20, 24);
    drawHead(head, 13, 1);
    drawLimb(hip, knee, 23, 17, PAL.frontLimb, p);
    drawLimb(knee, foot, 16, 11, PAL.frontLimb);
    drawShoe(foot, 1);
    drawJoint(hip); drawJoint(knee);
    drawArrow(335, 165, 385, 115);
    return [phase, p];
  },

  'b4-supino-inclinado': (t) => {
    const p = easeWave(t); // 0 = alto, 1 = peito superior
    const phase = t < 0.5 ? 'DESÇA CONTROLADO AO PEITO SUPERIOR' : 'EMPURRE NA VERTICAL • PEITORAL SUP.';
    drawFloor(320);
    // Banco inclinado ~38°
    ctx.strokeStyle = PAL.equipLight; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(240, 252); ctx.lineTo(240, 320);
    ctx.moveTo(335, 252); ctx.lineTo(335, 320);
    ctx.stroke();
    ctx.fillStyle = PAL.equip;
    roundRect(286, 242, 64, 12, 4, true);
    ctx.save(); ctx.translate(288, 248); ctx.rotate(-0.62);
    roundRect(-84, -10, 84, 12, 4, true); ctx.restore();

    const hip = pt(292, 234);
    const shoulder = pt(238, 192);
    const head = pt(218, 174);
    const knee = pt(354, 240);
    const ankle = pt(366, 314);
    const hand = pt(246, lerp(124, 174, p));
    const elbow = solveIK(shoulder, hand, 35, 35, 1);

    drawShoe(ankle, 1);
    drawLimb(hip, knee, 20, 15, PAL.frontLimb);
    drawLimb(knee, ankle, 14, 10, PAL.frontLimb);
    drawTorso(hip, shoulder, 20, 24, 1 - p * 0.7, 0.85);
    drawHead(head, 13, 1);
    drawLimb(shoulder, elbow, 13, 10, PAL.frontLimb, (1 - p) * 0.4);
    drawLimb(elbow, hand, 10, 8, PAL.frontLimb);
    drawDumbbell(hand, 0, 1.05);
    drawJoint(shoulder); drawJoint(elbow);
    drawArrow(290, 175, 290, 122);
    return [phase, 1 - p];
  },

  'b5-mesa-flexora': (t) => {
    const p = easeWave(t); // 0 = estendida, 1 = flexionada
    const phase = t < 0.5 ? 'FLEXIONE ATÉ PERTO DOS GLÚTEOS' : 'RETORNO CONTROLADO • QUADRIL FIXO';
    drawFloor(320);
    ctx.strokeStyle = PAL.equipLight; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(205, 232); ctx.lineTo(205, 320);
    ctx.moveTo(355, 232); ctx.lineTo(355, 320);
    ctx.stroke();
    ctx.fillStyle = PAL.equip;
    roundRect(185, 222, 190, 13, 4, true);

    const head = pt(192, 204);
    const shoulder = pt(222, 212);
    const hip = pt(296, 214);
    const knee = pt(366, 216);
    const ang = lerp(0.05, -1.65, p);
    const ankle = pt(knee.x + Math.cos(ang) * 68, knee.y + Math.sin(ang) * 68);

    drawTorso(hip, shoulder, 20, 24);
    drawHead(head, 13, -1);
    drawLimb(hip, knee, 23, 17, PAL.frontLimb, p);
    drawLimb(knee, ankle, 16, 11, PAL.frontLimb, p * 0.4);
    drawShoe(ankle, -1);
    ctx.strokeStyle = PAL.bar; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(366, 228); ctx.lineTo(ankle.x, ankle.y); ctx.stroke();
    ctx.fillStyle = PAL.plate;
    ctx.beginPath(); ctx.arc(ankle.x + 4, ankle.y, 9, 0, Math.PI * 2); ctx.fill();
    drawJoint(knee);
    drawArrow(440, 210, 395, 155);
    return [phase, p];
  },

  'b6-rosca-direta': (t) => {
    const p = easeWave(t); // 0 = estendido, 1 = contraído
    const phase = t < 0.5 ? 'SUBA SEM BALANÇAR O TRONCO' : 'DESCIDA CONTROLADA • BÍCEPS';
    drawFloor(320);
    const ankle = pt(290, 314);
    const knee = pt(292, 254);
    const hip = pt(288, 196);
    const shoulder = pt(288, 128);
    const head = pt(292, 100);
    const elbow = pt(290, 172); // fixo
    const ang = lerp(1.38, -0.78, p);
    const hand = pt(elbow.x + Math.cos(ang) * 44, elbow.y + Math.sin(ang) * 44);

    drawShoe(ankle, 1);
    drawLimb(hip, knee, 20, 15, PAL.frontLimb);
    drawLimb(knee, ankle, 14, 10, PAL.frontLimb);
    drawTorso(hip, shoulder, 20, 24);
    drawHead(head, 13, 1);
    drawLimb(shoulder, elbow, 14, 12, PAL.frontLimb, p);
    drawLimb(elbow, hand, 11, 8, PAL.frontLimb, p * 0.3);
    drawBarbellSide(hand, 16);
    drawJoint(shoulder); drawJoint(elbow);
    drawArrow(342, 205, 342, 145);
    return [phase, p];
  },

  'b7-abdominal-infra': (t) => {
    const p = easeWave(t); // 0 = pernas baixas, 1 = pernas a 85°
    const phase = t < 0.5 ? 'ELEVE AS PERNAS • LOMBAR NO SOLO' : 'DESÇA SEM TOCAR OS PÉS NO CHÃO';
    drawFloor(320);
    drawMat(130, 318, 340, 8);

    const head = pt(182, 294);
    const shoulder = pt(214, 298);
    const hip = pt(296, 300);
    const ang = lerp(-0.14, -1.42, p);
    const knee = pt(hip.x + Math.cos(ang) * 58, hip.y + Math.sin(ang) * 58);
    const ankle = pt(knee.x + Math.cos(ang + 0.1) * 58, knee.y + Math.sin(ang + 0.1) * 58);

    drawTorso(hip, shoulder, 20, 22, p, 0.25);
    drawHead(head, 13, 0);
    drawLimb(shoulder, pt(268, 304), 10, 8, PAL.backLimb); // braço apoiado no colchonete
    drawLimb(hip, knee, 20, 15, PAL.frontLimb, p * 0.35);
    drawLimb(knee, ankle, 14, 10, PAL.frontLimb);
    drawShoe(ankle, -1);
    drawJoint(hip);
    drawArrow(405, 275, 345, 195);
    return [phase, p];
  },

  'c1-agachamento-bulgaro': (t) => {
    const p = easeWave(t); // 0 = cima, 1 = descido
    const phase = t < 0.5 ? 'DESÇA NA VERTICAL • FORÇA NA PERNA DA FRENTE' : 'SUBA EMPURRANDO O CALCANHAR';
    drawFloor(320);
    // Banco atrás
    ctx.fillStyle = PAL.equip;
    roundRect(145, 250, 75, 12, 4, true);
    ctx.strokeStyle = PAL.equipLight; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(160, 262); ctx.lineTo(160, 320); ctx.moveTo(205, 262); ctx.lineTo(205, 320); ctx.stroke();

    const hip = pt(lerp(275, 270, p), lerp(192, 244, p));
    const frontFoot = pt(342, 314);
    const frontKnee = solveIK(hip, frontFoot, 62, 62, -1);
    const rearFoot = pt(188, 244);
    const rearKnee = solveIK(hip, rearFoot, 58, 58, -1);

    const shoulder = pt(hip.x + 12, hip.y - 68);
    const head = pt(shoulder.x + 8, shoulder.y - 24);
    const hand = pt(shoulder.x + 4, shoulder.y + 62);

    // Perna traseira (shaded)
    drawLimb(hip, rearKnee, 19, 14, PAL.backLimb);
    drawLimb(rearKnee, rearFoot, 14, 10, PAL.backLimb);
    drawShoe(rearFoot, 1);

    // Perna da frente (ativa)
    drawShoe(frontFoot, 1);
    drawLimb(hip, frontKnee, 22, 16, PAL.frontLimb, p);
    drawLimb(frontKnee, frontFoot, 15, 10, PAL.frontLimb);
    drawTorso(hip, shoulder, 20, 24, p * 0.45, 0.15);
    drawHead(head, 13, 1);
    drawLimb(shoulder, hand, 11, 9, PAL.frontLimb);
    drawDumbbell(hand, 0, 0.95);
    drawJoint(hip); drawJoint(frontKnee);
    drawArrow(392, 185, 392, 245);
    return [phase, p];
  },

  'c2-remada-serrote': (t) => {
    const p = easeWave(t); // 0 = baixo, 1 = puxado ao quadril
    const phase = t < 0.5 ? 'PUXE O HALTER EM DIREÇÃO AO QUADRIL' : 'ALONGUE A ESCÁPULA NA DESCIDA';
    drawFloor(320);
    drawBench(195, 232, 180);

    const hip = pt(246, 192);
    const shoulder = pt(326, 180);
    const head = pt(354, 174);
    // Perna de apoio no chão (esquerda/frente) + joelho no banco (fundo)
    const kneeBench = pt(236, 226);
    const footFloor = pt(210, 314);
    const kneeFloor = solveIK(hip, footFloor, 56, 56, -1);
    const armSupport = pt(334, 228);

    const hand = pt(lerp(318, 282, p), lerp(262, 206, p));
    const elbow = solveIK(shoulder, hand, 36, 36, 1);

    drawLimb(hip, kneeBench, 19, 14, PAL.backLimb);
    drawLimb(kneeBench, pt(196, 228), 14, 10, PAL.backLimb);
    drawLimb(shoulder, armSupport, 11, 8, PAL.backLimb);
    drawShoe(footFloor, 1);
    drawLimb(hip, kneeFloor, 21, 15, PAL.frontLimb);
    drawLimb(kneeFloor, footFloor, 15, 10, PAL.frontLimb);

    drawTorso(hip, shoulder, 20, 25, p, 0.7);
    drawHead(head, 13, 1);
    drawLimb(shoulder, elbow, 13, 10, PAL.frontLimb, p * 0.5);
    drawLimb(elbow, hand, 10, 8, PAL.frontLimb);
    drawDumbbell(hand, 0, 1);
    drawJoint(shoulder); drawJoint(elbow);
    drawArrow(342, 260, 312, 208);
    return [phase, p];
  },

  'c3-crucifixo-peck-deck': (t) => {
    const p = easeWave(t); // 0 = aberto, 1 = fechado (esmagando peito)
    const phase = t < 0.5 ? 'FECHE OS BRAÇOS • CONTRAIA O PEITORAL' : 'ABRA CONTROLADO ATÉ ALONGAR';
    drawFloor(320);
    // Visão frontal da máquina Peck Deck
    ctx.strokeStyle = PAL.equipLight; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(300, 75); ctx.lineTo(300, 320);
    ctx.moveTo(220, 82); ctx.lineTo(380, 82);
    ctx.stroke();
    ctx.fillStyle = PAL.equip;
    roundRect(280, 130, 40, 110, 5, true);
    roundRect(270, 236, 60, 13, 4, true);

    const hip = pt(300, 228);
    const shoulderC = pt(300, 154);
    const head = pt(300, 124);

    for (const s of [-1, 1]) {
      const k = pt(300 + s * 24, 252);
      const a = pt(300 + s * 28, 314);
      drawLimb(pt(300 + s * 10, 230), k, 18, 14, PAL.frontLimb);
      drawLimb(k, a, 14, 10, PAL.frontLimb);
      drawShoe(a, s);
    }
    drawTorso(hip, shoulderC, 28, 38, p, 0.85);
    drawHead(head, 14, 0);

    for (const s of [-1, 1]) {
      const sh = pt(300 + s * 22, 156);
      const elbowX = 300 + s * lerp(76, 30, p);
      const elbow = pt(elbowX, 166);
      const hand = pt(elbowX - s * lerp(6, 12, p), 132);
      // Haste da máquina
      ctx.strokeStyle = PAL.plate; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(300 + s * 48, 82); ctx.lineTo(hand.x, hand.y); ctx.lineTo(elbow.x, elbow.y); ctx.stroke();

      drawLimb(sh, elbow, 13, 10, PAL.frontLimb, p * 0.35);
      drawLimb(elbow, hand, 10, 8, PAL.frontLimb);
      drawJoint(sh); drawJoint(elbow);
    }
    drawArrow(215, 154, 268, 154);
    drawArrow(385, 154, 332, 154);
    return [phase, p];
  },

  'c4-elevacao-lateral': (t) => {
    const p = easeWave(t); // 0 = baixo, 1 = altura dos ombros
    const phase = t < 0.5 ? 'ELEVE ATÉ A ALTURA DOS OMBROS' : 'DESCIDA CONTROLADA • SEM IMPULSO';
    drawFloor(320);

    const hip = pt(300, 198);
    const shoulderC = pt(300, 126);
    const head = pt(300, 96);

    for (const s of [-1, 1]) {
      const k = pt(300 + s * 14, 256);
      const a = pt(300 + s * 16, 314);
      drawLimb(pt(300 + s * 10, 200), k, 20, 15, PAL.frontLimb);
      drawLimb(k, a, 15, 10, PAL.frontLimb);
      drawShoe(a, s);
    }
    drawTorso(hip, shoulderC, 26, 36, p * 0.4, 0.9);
    drawHead(head, 14, 0);

    for (const s of [-1, 1]) {
      const sh = pt(300 + s * 22, 128);
      const ang = lerp(Math.PI / 2 - s * 0.16, s === -1 ? Math.PI + 0.04 : -0.04, p);
      const elbow = pt(sh.x + Math.cos(ang) * 34, sh.y + Math.sin(ang) * 34);
      const hand = pt(elbow.x + Math.cos(ang - s * 0.22) * 32, elbow.y + Math.sin(ang - s * 0.22) * 32);
      drawLimb(sh, elbow, 13, 10, PAL.frontLimb, p);
      drawLimb(elbow, hand, 10, 8, PAL.frontLimb);
      drawDumbbell(hand, ang, 0.9);
      drawJoint(sh);
    }
    drawArrow(222, 182, 212, 128);
    drawArrow(378, 182, 388, 128);
    return [phase, p];
  },

  'c5-cadeira-abdutora': (t) => {
    const p = easeWave(t); // 0 = fechada, 1 = aberta
    const phase = t < 0.5 ? 'ABRA AS PERNAS COM CONTROLE' : 'SEGURE O RETORNO • GLÚTEO MÉDIO';
    drawFloor(320);
    ctx.strokeStyle = PAL.equipLight; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(300, 238); ctx.lineTo(300, 320); ctx.stroke();
    ctx.fillStyle = PAL.equip;
    roundRect(276, 136, 48, 100, 6, true);
    roundRect(268, 228, 64, 14, 4, true);

    const hip = pt(300, 218);
    const shoulderC = pt(300, 148);
    const head = pt(300, 118);

    drawTorso(hip, shoulderC, 28, 34);
    drawHead(head, 14, 0);

    for (const s of [-1, 1]) {
      const hipS = pt(300 + s * 12, 224);
      const spread = lerp(14, 58, p);
      const knee = pt(300 + s * spread, 250);
      const ankle = pt(300 + s * (spread + 4), 314);
      // Apoio lateral na coxa
      ctx.fillStyle = PAL.plate;
      roundRect(knee.x + s * 5 - 4, knee.y - 12, 8, 24, 3, true);
      drawLimb(hipS, knee, 20, 15, PAL.frontLimb, p);
      drawLimb(knee, ankle, 14, 10, PAL.frontLimb);
      drawShoe(ankle, s);
      drawJoint(knee);
    }
    drawArrow(275, 252, 232, 252);
    drawArrow(325, 252, 368, 252);
    return [phase, p];
  },

  'c6-biset-martelo-testa': (t) => {
    const p = easeWave(t);
    const phase = 'BI-SET SEM DESCANSO: 12 MARTELO + 12 TESTA';
    // Divider line between left & right panels
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W / 2, 52); ctx.lineTo(W / 2, H - 42); ctx.stroke();

    // Panel badges
    ctx.fillStyle = PAL.cyan; ctx.font = '800 11px -apple-system, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('1. ROSCA MARTELO (12x)', W * 0.25, 64);
    ctx.fillStyle = PAL.orange;
    ctx.fillText('2. TRÍCEPS TESTA (12x)', W * 0.75, 64);

    // '+' badge in center
    ctx.fillStyle = PAL.orange;
    ctx.beginPath(); ctx.arc(W / 2, 190, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '800 16px sans-serif';
    ctx.fillText('+', W / 2, 191);

    // LEFT PANEL: Martelo standing
    drawFloor(320, 20, 280);
    {
      const ankle = pt(145, 314), knee = pt(146, 256), hip = pt(144, 200), sh = pt(144, 134), hd = pt(148, 108);
      const elbow = pt(146, 176);
      const ang = lerp(1.38, -0.78, p);
      const hand = pt(elbow.x + Math.cos(ang) * 40, elbow.y + Math.sin(ang) * 40);
      drawShoe(ankle, 1);
      drawLimb(hip, knee, 18, 13, PAL.frontLimb);
      drawLimb(knee, ankle, 13, 9, PAL.frontLimb);
      drawTorso(hip, sh, 18, 22);
      drawHead(hd, 11.5, 1);
      drawLimb(sh, elbow, 13, 11, PAL.frontLimb, p);
      drawLimb(elbow, hand, 10, 8, PAL.frontLimb);
      drawDumbbell(hand, ang + Math.PI / 2, 0.85);
      drawJoint(elbow, 3.5);
    }

    // RIGHT PANEL: Triceps Testa lying on bench
    drawFloor(320, 320, 580);
    drawBench(360, 236, 155);
    {
      const hip = pt(462, 228), sh = pt(396, 226), hd = pt(372, 222);
      const knee = pt(508, 234), ankle = pt(522, 314);
      const elbow = pt(394, 190); // braço apontado pro teto
      const ang = lerp(-Math.PI / 2, Math.PI * 0.92, p); // vai do topo até atrás da testa
      const hand = pt(elbow.x + Math.cos(ang) * 34, elbow.y + Math.sin(ang) * 34);

      drawShoe(ankle, 1);
      drawLimb(hip, knee, 18, 13, PAL.frontLimb);
      drawLimb(knee, ankle, 13, 9, PAL.frontLimb);
      drawTorso(hip, sh, 18, 22);
      drawHead(hd, 11.5, 0);
      drawLimb(sh, elbow, 13, 10, PAL.frontLimb, 1 - p * 0.25);
      drawLimb(elbow, hand, 10, 8, PAL.frontLimb, 1 - p * 0.5);
      drawBarbellSide(hand, 13);
      drawJoint(elbow, 3.5);
    }
    return [phase, p];
  },

  'c7-abdominal-supra': (t) => {
    const p = easeWave(t); // 0 = deitado, 1 = subido
    const phase = t < 0.5 ? 'ENROLE A COLUNA SOLTANDO O AR' : 'RETORNO CONTROLADO • ABDÔMEN CONTRAÍDO';
    drawFloor(320);
    drawMat(130, 318, 340, 8);

    const hip = pt(296, 300);
    const knee = pt(346, 250);
    const ankle = pt(386, 314);
    const torsoAng = lerp(-Math.PI + 0.08, -Math.PI + 0.74, p);
    const shoulder = pt(hip.x + Math.cos(torsoAng) * 76, hip.y + Math.sin(torsoAng) * 76);
    const head = pt(shoulder.x + Math.cos(torsoAng) * 24, shoulder.y + Math.sin(torsoAng) * 24);
    const elbow = pt(shoulder.x + 8, shoulder.y - 22);

    drawShoe(ankle, 1);
    drawLimb(hip, knee, 20, 15, PAL.frontLimb);
    drawLimb(knee, ankle, 14, 10, PAL.frontLimb);
    drawTorso(hip, shoulder, 20, 23, p, 0.55);
    drawHead(head, 13, 1);
    drawLimb(shoulder, elbow, 10, 8, PAL.frontLimb);
    drawLimb(elbow, pt(head.x + 2, head.y - 4), 8, 7, PAL.frontLimb);
    drawJoint(hip);
    drawArrow(205, 275, 245, 222);
    return [phase, p];
  },

  /* ================= CALISTENIA EM CASA ================= */
  'cal-a1-agachamento-livre': (t) => {
    const p = easeWave(t);
    const phase = t < 0.5 ? 'DESÇA ATÉ PASSAR 90° • BRAÇOS À FRENTE' : 'SUBA EMPURRANDO PELOS CALCANHARES';
    drawFloor(320);

    const ankle = pt(300, 314);
    const hip = pt(lerp(292, 255, p), lerp(196, 258, p));
    const knee = solveIK(hip, ankle, 62, 62, -1);
    const shoulder = pt(lerp(296, 294, p), lerp(124, 192, p));
    const head = pt(shoulder.x + 6, shoulder.y - 22);
    const hand = pt(shoulder.x + lerp(16, 52, p), shoulder.y + lerp(54, 4, p));
    const elbow = solveIK(shoulder, hand, 30, 28, 1);

    drawShoe(ankle, 1);
    drawLimb(hip, knee, 22, 16, PAL.frontLimb, p);
    drawLimb(knee, ankle, 15, 10, PAL.frontLimb);
    drawTorso(hip, shoulder, 20, 25, p * 0.45, 0.2);
    drawHead(head, 13, 1);
    drawLimb(shoulder, elbow, 11, 9, PAL.frontLimb);
    drawLimb(elbow, hand, 9, 7, PAL.frontLimb);
    drawJoint(hip); drawJoint(knee); drawJoint(shoulder);
    drawArrow(372, 145, 372, 205);
    return [phase, p];
  },

  'cal-a2-flexao-tradicional': (t) => {
    const p = easeWave(t); // 0 = alto, 1 = peito perto do chão
    const phase = t < 0.5 ? 'DESÇA O PEITO CONTROLADO • COTOVELOS A 45°' : 'EMPURRE O CHÃO • PEITORAL E TRÍCEPS';
    drawFloor(320);
    drawMat(100, 318, 400, 8);

    // Dica de variação para iniciantes
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    roundRect(18, 56, 224, 24, 8, true);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1;
    roundRect(18, 56, 224, 24, 8, false, true);
    ctx.fillStyle = PAL.cyan;
    ctx.font = '700 10.5px -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('OPÇÃO INICIANTE: JOELHOS NO CHÃO', 28, 68);

    const ankle = pt(138, 306);
    const shoulder = pt(390, lerp(206, 282, p));
    const hip = pt(lerp(ankle.x, shoulder.x, 0.52), lerp(ankle.y, shoulder.y, 0.52));
    const knee = pt(lerp(ankle.x, shoulder.x, 0.27), lerp(ankle.y, shoulder.y, 0.27));
    const neck = pt(shoulder.x + 12, shoulder.y - 3);
    const head = pt(shoulder.x + 26, shoulder.y - 8);
    const hand = pt(390, 306);
    const elbow = solveIK(shoulder, hand, 42, 42, 1); // Dobra PARA TRÁS (em direção ao quadril)

    // Braço distante (sombreado)
    const farSh = pt(shoulder.x - 10, shoulder.y - 4);
    const farHand = pt(hand.x - 10, hand.y - 2);
    const farElbow = solveIK(farSh, farHand, 42, 42, 1);
    drawLimb(farSh, farElbow, 11, 9, PAL.backLimb);
    drawLimb(farElbow, farHand, 9, 7, PAL.backLimb);

    // Corpo e pernas
    drawShoe(ankle, -1);
    drawLimb(hip, knee, 19, 15, PAL.frontLimb);
    drawLimb(knee, ankle, 14, 10, PAL.frontLimb);
    drawTorso(hip, shoulder, 20, 24, 1 - p * 0.65, 0.8);
    drawLimb(shoulder, neck, 9, 8, PAL.torso);
    drawHead(head, 13, 1);

    // Braço próximo + palma no colchonete
    drawLimb(shoulder, elbow, 13, 10, PAL.frontLimb, (1 - p) * 0.6);
    drawLimb(elbow, hand, 10, 8, PAL.frontLimb);
    ctx.fillStyle = PAL.cyan;
    roundRect(hand.x - 4, hand.y - 2, 18, 5, 2, true);
    drawJoint(shoulder); drawJoint(elbow);
    drawArrow(445, 210, 445, 282);
    return [phase, 1 - p];
  },

  'cal-a3-superman-puxada': (t) => {
    const p = easeWave(t); // 0 = braços estendidos (Y), 1 = puxado atrás (W)
    const phase = t < 0.5 ? 'PUXE OS COTOVELOS PARA TRÁS (Y → W)' : 'ESTENDA OS BRAÇOS À FRENTE • COSTAS FIRMES';
    ctx.fillStyle = PAL.bg;
    ctx.fillRect(0, 44, W, H - 80);

    // Vista de cima: colchonete retangular
    ctx.fillStyle = '#13243e';
    roundRect(105, 92, 390, 204, 12, true);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 2;
    roundRect(105, 92, 390, 204, 12, false, true);

    // Legenda clara vista superior
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    roundRect(18, 54, 272, 24, 8, true);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1;
    roundRect(18, 54, 272, 24, 8, false, true);
    ctx.fillStyle = PAL.cyan;
    ctx.font = '700 10.5px -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('VISTA DE CIMA • DEITADO DE BRUÇOS (Y → W)', 28, 66);

    const cy = 194;
    const hipC = pt(255, cy);
    const shC = pt(364, cy);

    // Pernas estendidas vistas de cima
    for (const s of [-1, 1]) {
      const hipS = pt(255, cy + s * 11);
      const foot = pt(138, cy + s * 16);
      drawLimb(hipS, foot, 19, 12, PAL.frontLimb, p * 0.25);
      ctx.fillStyle = PAL.cyan;
      ctx.beginPath(); ctx.ellipse(foot.x - 5, foot.y, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Tronco (costas para cima, brilho laranja nos dorsais)
    drawTorso(hipC, shC, 26, 38, 0.25 + 0.75 * p, 0.65);

    // Cabeça voltada para baixo (nuca visível)
    ctx.fillStyle = PAL.skin;
    ctx.beginPath(); ctx.arc(398, cy, 13.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PAL.cyan; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(398, cy, 12, -Math.PI * 0.35, Math.PI * 0.35); ctx.stroke();

    // Braços simétricos (Y estendido -> W puxado nas costelas)
    for (const s of [-1, 1]) {
      const sh = pt(360, cy + s * 22);
      const elbow = pt(lerp(412, 320, p), cy + s * lerp(34, 58, p));
      const hand = pt(lerp(458, 376, p), cy + s * lerp(44, 68, p));
      drawLimb(sh, elbow, 13, 10, PAL.frontLimb, p * 0.6);
      drawLimb(elbow, hand, 10, 8, PAL.frontLimb);
      drawJoint(sh); drawJoint(elbow);
      // Setas mostrando puxada dos cotovelos para trás
      drawArrow(415, cy + s * 78, 330, cy + s * 78);
    }
    return [phase, p];
  },

  'cal-a4-flexao-pike': (t) => {
    const p = easeWave(t); // 0 = topo, 1 = cabeça descendo à frente das mãos
    const phase = t < 0.5 ? 'DESÇA A TESTA À FRENTE DAS MÃOS' : 'EMPURRE FORTE • OMBROS E TRÍCEPS';
    drawFloor(320);
    drawMat(105, 318, 390, 8);

    // Legenda clara no topo direito
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    roundRect(384, 56, 198, 24, 8, true);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1;
    roundRect(384, 56, 198, 24, 8, false, true);
    ctx.fillStyle = PAL.cyan;
    ctx.font = '700 10.5px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TESTA À FRENTE DAS MÃOS', 483, 68);

    const ankle = pt(152, 308);
    const hip = pt(254, lerp(124, 146, p));
    const knee = pt(lerp(hip.x, ankle.x, 0.5), lerp(hip.y, ankle.y, 0.5));
    const hand = pt(372, 306);
    const shoulder = pt(lerp(336, 368, p), lerp(224, 276, p));
    const head = pt(shoulder.x + 24, shoulder.y + 15);
    const elbow = solveIK(shoulder, hand, 46, 46, 1); // Dobra PARA TRÁS (em direção ao quadril)

    // Braço distante
    const farSh = pt(shoulder.x - 10, shoulder.y - 4);
    const farHand = pt(hand.x - 10, hand.y - 2);
    const farElbow = solveIK(farSh, farHand, 46, 46, 1);
    drawLimb(farSh, farElbow, 11, 9, PAL.backLimb);
    drawLimb(farElbow, farHand, 9, 7, PAL.backLimb);

    // Marcador sutil onde a cabeça aponta no colchonete
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(410, 308, 6, 0, Math.PI * 2); ctx.stroke();

    drawShoe(ankle, 1);
    drawLimb(hip, knee, 20, 15, PAL.frontLimb);
    drawLimb(knee, ankle, 14, 10, PAL.frontLimb);
    drawTorso(hip, shoulder, 20, 24, p * 0.4, 0.85);
    drawHead(head, 12.5, 1);
    drawLimb(shoulder, elbow, 13, 10, PAL.frontLimb, 0.35 + 0.65 * p);
    drawLimb(elbow, hand, 10, 8, PAL.frontLimb);
    ctx.fillStyle = PAL.cyan;
    roundRect(hand.x - 4, hand.y - 2, 18, 5, 2, true);
    drawJoint(hip); drawJoint(shoulder); drawJoint(elbow);
    drawArrow(392, 224, 418, 286);
    return [phase, 1 - p];
  },

  'cal-a5-cadeira-chinesa': (t) => {
    const pulse = 0.5 + 0.5 * Math.sin(2 * Math.PI * t * 2);
    drawFloor(320);
    // Parede vertical
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(190, 75, 28, 245);
    ctx.strokeStyle = PAL.equipLight;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(218, 75); ctx.lineTo(218, 320); ctx.stroke();

    const shoulder = pt(236, 166);
    const hip = pt(236, 238);
    const knee = pt(302, 238);
    const ankle = pt(302, 314);
    const head = pt(240, 136);

    drawTorso(hip, shoulder, 20, 24);
    drawHead(head, 13, 1);
    drawLimb(shoulder, pt(268, 224), 10, 8, PAL.frontLimb);
    drawLimb(hip, knee, 23, 17, PAL.frontLimb, 0.55 + 0.45 * pulse);
    drawLimb(knee, ankle, 16, 11, PAL.frontLimb);
    drawShoe(ankle, 1);
    drawJoint(hip); drawJoint(knee);

    ctx.fillStyle = 'rgba(249, 115, 22, ' + (0.7 + 0.3 * pulse) + ')';
    ctx.font = '800 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ISOMETRIA 90° • QUADRÍCEPS TRAVADOS', 395, 115);
    return ['ISOMETRIA • 40s A 60s CONTRA A PAREDE', (t + 0.2) % 1];
  },

  'cal-a6-mergulho-cadeira': (t) => {
    const p = easeWave(t); // 0 = cima, 1 = baixo
    const phase = t < 0.5 ? 'DESÇA PRÓXIMO À CADEIRA (90°)' : 'EMPURRE COM O TRÍCEPS';
    drawFloor(320);
    drawChair(155, 228, 82, 'left');

    const hand = pt(230, 228);
    const shoulder = pt(248, lerp(176, 212, p));
    const hip = pt(256, shoulder.y + 62);
    const knee = pt(318, hip.y + 4);
    const ankle = pt(372, 314);
    const head = pt(shoulder.x + 8, shoulder.y - 24);
    const elbow = solveIK(shoulder, hand, 32, 32, 1);

    drawShoe(ankle, 1);
    drawLimb(hip, knee, 20, 15, PAL.frontLimb);
    drawLimb(knee, ankle, 14, 10, PAL.frontLimb);
    drawTorso(hip, shoulder, 20, 24);
    drawHead(head, 13, 1);
    drawLimb(shoulder, elbow, 13, 10, PAL.frontLimb, 1 - p * 0.4);
    drawLimb(elbow, hand, 10, 8, PAL.frontLimb);
    drawJoint(shoulder); drawJoint(elbow);
    drawArrow(292, 180, 292, 232);
    return [phase, 1 - p];
  },

  'cal-a7-prancha-toque-ombro': (t) => {
    const wave = easeWave((t * 2) % 1); // toca e volta 2x por ciclo
    const phase = 'TOQUE ALTERNADO NO OMBRO • QUADRIL FIRME';
    drawFloor(320);
    drawMat(105, 318, 390, 8);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    roundRect(18, 56, 232, 24, 8, true);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1;
    roundRect(18, 56, 232, 24, 8, false, true);
    ctx.fillStyle = PAL.cyan;
    ctx.font = '700 10.5px -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('PRANCHA ALTA • ALTERNE OS BRAÇOS', 28, 68);

    const ankle = pt(145, 306);
    const shoulder = pt(385, 214);
    const hip = pt(lerp(ankle.x, shoulder.x, 0.52), lerp(ankle.y, shoulder.y, 0.52));
    const knee = pt(lerp(ankle.x, shoulder.x, 0.27), lerp(ankle.y, shoulder.y, 0.27));
    const neck = pt(shoulder.x + 12, shoulder.y - 4);
    const head = pt(shoulder.x + 26, shoulder.y - 9);

    // Braço de apoio firme no colchonete
    drawLimb(pt(shoulder.x - 6, shoulder.y), pt(380, 306), 12, 9, PAL.backLimb);

    // Corpo reto de prancha
    drawShoe(ankle, -1);
    drawLimb(hip, knee, 19, 15, PAL.frontLimb);
    drawLimb(knee, ankle, 14, 10, PAL.frontLimb);
    drawTorso(hip, shoulder, 20, 24, 0.45 + 0.55 * wave, 0.4);
    drawLimb(shoulder, neck, 9, 8, PAL.torso);
    drawHead(head, 13, 1);

    // Braço ativo subindo do chão para tocar o ombro oposto
    const handStart = pt(390, 306);
    const handTap = pt(shoulder.x + 2, shoulder.y + 4);
    const hand = pt(lerp(handStart.x, handTap.x, wave), lerp(handStart.y, handTap.y, wave));
    const elbow = solveIK(shoulder, hand, 46, 46, 1);
    drawLimb(shoulder, elbow, 12, 10, PAL.frontLimb);
    drawLimb(elbow, hand, 10, 8, PAL.frontLimb);
    drawJoint(shoulder); drawJoint(elbow);

    if (wave > 0.72) {
      ctx.strokeStyle = 'rgba(56, 189, 248, ' + ((wave - 0.72) * 3.5) + ')';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(handTap.x, handTap.y, 12, 0, Math.PI * 2); ctx.stroke();
    }
    drawArrow(432, 294, 422, 224);
    return [phase, wave];
  },

  'cal-b1-elevacao-pelvica': (t) => {
    const p = easeWave(t); // 0 = no chão, 1 = ponte alta
    const phase = t < 0.5 ? 'ELEVE O QUADRIL APERTANDO GLÚTEOS' : 'DESÇA CONTROLADO SEM RELAXAR';
    drawFloor(320);
    drawMat(125, 318, 350, 8);

    const head = pt(174, 294);
    const shoulder = pt(208, 300);
    const hip = pt(292, lerp(302, 240, p));
    const ankle = pt(384, 310);
    const knee = solveIK(hip, ankle, 60, 60, -1);

    drawTorso(hip, shoulder, 20, 23, p, 0.15);
    drawHead(head, 13, 0);
    drawLimb(shoulder, pt(264, 305), 10, 8, PAL.backLimb);
    drawLimb(hip, knee, 22, 16, PAL.frontLimb, p * 0.7);
    drawLimb(knee, ankle, 15, 10, PAL.frontLimb);
    drawShoe(ankle, 1);
    drawJoint(hip); drawJoint(knee);
    drawArrow(292, 295, 292, 238);
    return [phase, p];
  },

  'cal-b2-remada-invertida': (t) => {
    const p = easeWave(t); // 0 = pendurado, 1 = peito na mesa
    const phase = t < 0.5 ? 'PUXE O PEITO ATÉ A BORDA DA MESA' : 'DESCIDA CONTROLADA • CORPO RÍGIDO';
    drawFloor(320);
    // Mesa firme
    ctx.fillStyle = PAL.equip;
    roundRect(175, 174, 185, 14, 4, true);
    ctx.strokeStyle = PAL.equipLight; ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(192, 188); ctx.lineTo(192, 320);
    ctx.moveTo(342, 188); ctx.lineTo(342, 320);
    ctx.stroke();

    const ankle = pt(412, 314);
    const shoulder = pt(266, lerp(258, 198, p));
    const hip = pt(lerp(ankle.x, shoulder.x, 0.5), lerp(ankle.y, shoulder.y, 0.5));
    const knee = pt(lerp(ankle.x, shoulder.x, 0.25), lerp(ankle.y, shoulder.y, 0.25));
    const head = pt(shoulder.x - 24, shoulder.y + 8);
    const hand = pt(268, 186);
    const elbow = solveIK(shoulder, hand, 36, 36, 1);

    drawShoe(ankle, 1);
    drawLimb(hip, knee, 20, 15, PAL.frontLimb);
    drawLimb(knee, ankle, 14, 10, PAL.frontLimb);
    drawTorso(hip, shoulder, 20, 25, p, 0.72);
    drawHead(head, 13, 0);
    drawLimb(shoulder, elbow, 13, 10, PAL.frontLimb, p * 0.5);
    drawLimb(elbow, hand, 10, 8, PAL.frontLimb);
    drawJoint(shoulder); drawJoint(elbow);
    drawArrow(215, 255, 215, 198);
    return [phase, p];
  },

  'cal-b3-afundo-alternado': (t) => {
    const p = easeWave(t); // 0 = em pé, 1 = joelho de trás perto do chão
    const phase = t < 0.5 ? 'DESÇA O JOELHO DE TRÁS NA VERTICAL' : 'SUBA EMPURRANDO O CALCANHAR DA FRENTE';
    drawFloor(320);

    const frontFoot = pt(346, 314);
    const rearFoot = pt(224, 314);
    const hip = pt(lerp(286, 282, p), lerp(192, 248, p));
    const frontKnee = solveIK(hip, frontFoot, 62, 62, -1);
    const rearKnee = solveIK(hip, rearFoot, 62, 62, -1);
    const shoulder = pt(hip.x + 6, hip.y - 68);
    const head = pt(shoulder.x + 4, shoulder.y - 24);

    // Perna traseira
    drawLimb(hip, rearKnee, 19, 14, PAL.backLimb);
    drawLimb(rearKnee, rearFoot, 14, 10, PAL.backLimb);
    drawShoe(rearFoot, 1);

    // Perna da frente
    drawShoe(frontFoot, 1);
    drawLimb(hip, frontKnee, 22, 16, PAL.frontLimb, p);
    drawLimb(frontKnee, frontFoot, 15, 10, PAL.frontLimb);
    drawTorso(hip, shoulder, 20, 24, p * 0.4, 0.15);
    drawHead(head, 13, 1);
    drawLimb(shoulder, pt(shoulder.x + 20, shoulder.y + 34), 11, 8, PAL.frontLimb);
    drawJoint(hip); drawJoint(frontKnee);
    drawArrow(392, 185, 392, 245);
    return [phase, p];
  },

  'cal-b4-flexao-declinada': (t) => {
    const p = easeWave(t);
    const phase = t < 0.5 ? 'PÉS NO ALTO • DESÇA O PEITO SUPERIOR' : 'EMPURRE FORTE • PEITORAL SUPERIOR';
    drawFloor(320);
    drawChair(130, 246, 76, 'left');
    drawMat(245, 318, 240, 8);

    const ankle = pt(194, 240);
    const shoulder = pt(378, lerp(224, 284, p));
    const hip = pt(lerp(ankle.x, shoulder.x, 0.52), lerp(ankle.y, shoulder.y, 0.52));
    const knee = pt(lerp(ankle.x, shoulder.x, 0.27), lerp(ankle.y, shoulder.y, 0.27));
    const neck = pt(shoulder.x + 12, shoulder.y - 3);
    const head = pt(shoulder.x + 26, shoulder.y - 8);
    const hand = pt(380, 306);
    const elbow = solveIK(shoulder, hand, 40, 40, 1); // Dobra PARA TRÁS

    const farSh = pt(shoulder.x - 10, shoulder.y - 4);
    const farHand = pt(hand.x - 10, hand.y - 2);
    const farElbow = solveIK(farSh, farHand, 40, 40, 1);
    drawLimb(farSh, farElbow, 11, 9, PAL.backLimb);
    drawLimb(farElbow, farHand, 9, 7, PAL.backLimb);

    drawShoe(ankle, -1);
    drawLimb(hip, knee, 19, 15, PAL.frontLimb);
    drawLimb(knee, ankle, 14, 10, PAL.frontLimb);
    drawTorso(hip, shoulder, 20, 24, 1 - p * 0.65, 0.85);
    drawLimb(shoulder, neck, 9, 8, PAL.torso);
    drawHead(head, 13, 1);
    drawLimb(shoulder, elbow, 13, 10, PAL.frontLimb, (1 - p) * 0.5);
    drawLimb(elbow, hand, 10, 8, PAL.frontLimb);
    ctx.fillStyle = PAL.cyan;
    roundRect(hand.x - 4, hand.y - 2, 18, 5, 2, true);
    drawJoint(shoulder); drawJoint(elbow);
    drawArrow(436, 224, 436, 286);
    return [phase, 1 - p];
  },

  'cal-b5-posterior-deslizante': (t) => {
    const p = easeWave(t); // 0 = perna estendida, 1 = calcanhar puxado sob o glúteo
    const phase = t < 0.5 ? 'PUXE OS CALCANHARES COM QUADRIL ALTO' : 'DESLIZE DEVAGAR ESTENDENDO AS PERNAS';
    drawFloor(320);
    // Colchonete apenas para as costas (esquerda)
    drawMat(95, 318, 210, 8);
    // Faixa de piso liso à direita
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.fillRect(314, 314, 190, 6);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    roundRect(272, 56, 308, 24, 8, true);
    ctx.strokeStyle = 'rgba(249, 115, 22, 0.4)';
    ctx.lineWidth = 1;
    roundRect(272, 56, 308, 24, 8, false, true);
    ctx.fillStyle = '#fdba74';
    ctx.font = '700 10.5px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('DESLIZE NO PISO LISO COM PANO OU MEIA', 426, 68);

    const head = pt(154, 294);
    const neck = pt(172, 299);
    const shoulder = pt(192, 301);
    const hip = pt(276, lerp(272, 238, p));
    const ankle = pt(lerp(452, 344, p), 304);
    const knee = solveIK(hip, ankle, 76, 74, -1);

    drawTorso(hip, shoulder, 20, 23, 0.35 + p * 0.45, 0.15);
    drawLimb(shoulder, neck, 10, 8, PAL.torso);
    drawHead(head, 13, 0);
    // Braços apoiados no colchonete
    drawLimb(shoulder, pt(268, 306), 10, 8, PAL.backLimb);

    // Perna ativa deslizando com destaque no posterior
    drawLimb(hip, knee, 22, 16, PAL.frontLimb, 0.25 + 0.75 * p);
    drawLimb(knee, ankle, 15, 10, PAL.frontLimb, p * 0.4);

    // Trilha de deslizamento no chão
    ctx.strokeStyle = 'rgba(249, 115, 22, 0.45)';
    ctx.setLineDash([4, 4]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(ankle.x + 18, 312); ctx.lineTo(474, 312); ctx.stroke();
    ctx.setLineDash([]);

    // Pano / meia dobrada sob o calcanhar
    ctx.fillStyle = PAL.orange;
    roundRect(ankle.x - 10, 308, 26, 8, 3, true);
    ctx.strokeStyle = PAL.plateRim; ctx.lineWidth = 1.5;
    roundRect(ankle.x - 10, 308, 26, 8, 3, false, true);

    drawJoint(hip); drawJoint(knee);
    drawArrow(462, 276, 368, 276);
    return [phase, p];
  },

  'cal-b6-rosca-mochila': (t) => {
    const p = easeWave(t);
    const phase = t < 0.5 ? 'PUXE A MOCHILA SEM BALANÇAR O TRONCO' : 'DESCIDA CONTROLADA • BÍCEPS';
    drawFloor(320);

    const ankle = pt(285, 314), knee = pt(287, 254), hip = pt(283, 196);
    const shoulder = pt(283, 128), head = pt(287, 100);
    const elbow = pt(286, 172);
    const ang = lerp(1.38, -0.78, p);
    const hand = pt(elbow.x + Math.cos(ang) * 44, elbow.y + Math.sin(ang) * 44);

    drawShoe(ankle, 1);
    drawLimb(hip, knee, 20, 15, PAL.frontLimb);
    drawLimb(knee, ankle, 14, 10, PAL.frontLimb);
    drawTorso(hip, shoulder, 20, 24);
    drawHead(head, 13, 1);
    drawLimb(shoulder, elbow, 14, 12, PAL.frontLimb, p);
    drawLimb(elbow, hand, 11, 8, PAL.frontLimb, p * 0.3);
    drawBackpack(hand, 0.95);
    drawJoint(shoulder); drawJoint(elbow);
    drawArrow(348, 208, 348, 145);
    return [phase, p];
  },

  'cal-b7-abdominal-infra-solo': (t) => {
    const p = easeWave(t);
    const phase = t < 0.5 ? 'ELEVE AS PERNAS • LOMBAR NO SOLO' : 'DESÇA SEM TOCAR OS PÉS NO CHÃO';
    drawFloor(320);
    drawMat(130, 318, 340, 8);

    const head = pt(182, 294);
    const shoulder = pt(214, 298);
    const hip = pt(296, 300);
    const ang = lerp(-0.14, -1.42, p);
    const knee = pt(hip.x + Math.cos(ang) * 58, hip.y + Math.sin(ang) * 58);
    const ankle = pt(knee.x + Math.cos(ang + 0.1) * 58, knee.y + Math.sin(ang + 0.1) * 58);

    drawTorso(hip, shoulder, 20, 22, p, 0.25);
    drawHead(head, 13, 0);
    drawLimb(shoulder, pt(268, 304), 10, 8, PAL.backLimb);
    drawLimb(hip, knee, 20, 15, PAL.frontLimb, p * 0.35);
    drawLimb(knee, ankle, 14, 10, PAL.frontLimb);
    drawShoe(ankle, -1);
    drawJoint(hip);
    drawArrow(405, 275, 345, 195);
    return [phase, p];
  },

  'cal-c1-bulgaro-cadeira': (t) => {
    const p = easeWave(t);
    const phase = t < 0.5 ? 'DESÇA NA VERTICAL • PÉ TRASEIRO NA CADEIRA' : 'SUBA PELO CALCANHAR DA FRENTE';
    drawFloor(320);
    drawChair(140, 246, 75, 'left');

    const hip = pt(lerp(276, 272, p), lerp(192, 244, p));
    const frontFoot = pt(342, 314);
    const frontKnee = solveIK(hip, frontFoot, 62, 62, -1);
    const rearFoot = pt(192, 242);
    const rearKnee = solveIK(hip, rearFoot, 58, 58, -1);

    const shoulder = pt(hip.x + 10, hip.y - 68);
    const head = pt(shoulder.x + 8, shoulder.y - 24);
    const hand = pt(shoulder.x + 22, shoulder.y + 30);

    drawLimb(hip, rearKnee, 19, 14, PAL.backLimb);
    drawLimb(rearKnee, rearFoot, 14, 10, PAL.backLimb);
    drawShoe(rearFoot, 1);

    drawShoe(frontFoot, 1);
    drawLimb(hip, frontKnee, 22, 16, PAL.frontLimb, p);
    drawLimb(frontKnee, frontFoot, 15, 10, PAL.frontLimb);
    drawTorso(hip, shoulder, 20, 24, p * 0.45, 0.15);
    drawHead(head, 13, 1);
    drawLimb(shoulder, hand, 11, 8, PAL.frontLimb);
    drawJoint(hip); drawJoint(frontKnee);
    drawArrow(392, 185, 392, 245);
    return [phase, p];
  },

  'cal-c2-remada-mochila': (t) => {
    const p = easeWave(t);
    const phase = t < 0.5 ? 'PUXE A MOCHILA EM DIREÇÃO AO QUADRIL' : 'ALONGUE AS COSTAS NA DESCIDA';
    drawFloor(320);
    drawChair(325, 228, 75, 'right');

    const ankle = pt(222, 314);
    const hip = pt(246, 196);
    const knee = solveIK(hip, ankle, 58, 58, -1);
    const shoulder = pt(318, 178);
    const head = pt(344, 168);
    const armSupport = pt(348, 226);

    const hand = pt(lerp(312, 276, p), lerp(258, 204, p));
    const elbow = solveIK(shoulder, hand, 36, 36, 1);

    drawLimb(shoulder, armSupport, 11, 8, PAL.backLimb);
    drawShoe(ankle, 1);
    drawLimb(hip, knee, 21, 15, PAL.frontLimb);
    drawLimb(knee, ankle, 15, 10, PAL.frontLimb);
    drawTorso(hip, shoulder, 20, 25, p, 0.7);
    drawHead(head, 13, 1);
    drawLimb(shoulder, elbow, 13, 10, PAL.frontLimb, p * 0.5);
    drawLimb(elbow, hand, 10, 8, PAL.frontLimb);
    drawBackpack(hand, 0.85);
    drawJoint(shoulder); drawJoint(elbow);
    drawArrow(270, 260, 245, 208);
    return [phase, p];
  },

  'cal-c3-flexao-aberta': (t) => {
    // Onda com pausa explícita de ~1s embaixo
    let p = 0;
    let phase = '';
    if (t < 0.30) {
      p = 0.5 - 0.5 * Math.cos(Math.PI * (t / 0.30));
      phase = 'DESCIDA LENTA • MÃOS BEM ABERTAS';
    } else if (t < 0.58) {
      p = 1;
      phase = 'PAUSA 1s EMBAIXO • ALONGANDO O PEITORAL';
    } else if (t < 0.88) {
      p = 0.5 + 0.5 * Math.cos(Math.PI * ((t - 0.58) / 0.30));
      phase = 'EMPURRE FORTE • FECHANDO O PEITO';
    } else {
      p = 0;
      phase = 'EXTENSÃO NO TOPO • PRÓXIMA REP';
    }

    drawFloor(320);
    drawMat(100, 318, 400, 8);

    // Quadro-guia no canto superior esquerdo mostrando abertura das mãos (1,5x ombros)
    ctx.fillStyle = 'rgba(17, 28, 51, 0.92)';
    roundRect(18, 54, 196, 82, 10, true);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1.5;
    roundRect(18, 54, 196, 82, 10, false, true);
    ctx.fillStyle = PAL.cyan;
    ctx.font = '800 10.5px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MÃOS ABERTAS (1,5x OMBROS)', 116, 70);
    // Mini diagrama superior: ombros no centro + mãos largas para fora
    ctx.strokeStyle = PAL.torso; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(92, 106); ctx.lineTo(140, 106); ctx.stroke();
    ctx.fillStyle = PAL.orange;
    ctx.beginPath(); ctx.arc(54, 106, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(178, 106, 8, 0, Math.PI * 2); ctx.fill();
    drawArrow(84, 106, 65, 106);
    drawArrow(148, 106, 167, 106);
    ctx.fillStyle = PAL.muted; ctx.font = '700 9.5px sans-serif';
    ctx.fillText('OMBROS', 116, 124);

    // Pausa embaixo badge pulsante
    if (t >= 0.30 && t < 0.58) {
      ctx.fillStyle = 'rgba(249, 115, 22, 0.2)';
      roundRect(305, 168, 162, 26, 8, true);
      ctx.strokeStyle = PAL.orange; ctx.lineWidth = 1.5;
      roundRect(305, 168, 162, 26, 8, false, true);
      ctx.fillStyle = '#fdba74';
      ctx.font = '800 11px -apple-system, sans-serif';
      ctx.fillText('⏸ PAUSA 1s EMBAIXO', 386, 181);
    }

    const ankle = pt(138, 306);
    const shoulder = pt(390, lerp(212, 286, p));
    const hip = pt(lerp(ankle.x, shoulder.x, 0.52), lerp(ankle.y, shoulder.y, 0.52));
    const knee = pt(lerp(ankle.x, shoulder.x, 0.27), lerp(ankle.y, shoulder.y, 0.27));
    const neck = pt(shoulder.x + 12, shoulder.y - 3);
    const head = pt(shoulder.x + 26, shoulder.y - 8);
    const hand = pt(390, 306);
    const elbow = solveIK(shoulder, hand, 42, 42, 1); // Dobra PARA TRÁS

    const farSh = pt(shoulder.x - 10, shoulder.y - 4);
    const farHand = pt(hand.x - 10, hand.y - 2);
    const farElbow = solveIK(farSh, farHand, 42, 42, 1);
    drawLimb(farSh, farElbow, 11, 9, PAL.backLimb);
    drawLimb(farElbow, farHand, 9, 7, PAL.backLimb);

    drawShoe(ankle, -1);
    drawLimb(hip, knee, 19, 15, PAL.frontLimb);
    drawLimb(knee, ankle, 14, 10, PAL.frontLimb);
    drawTorso(hip, shoulder, 20, 24, 0.2 + 0.8 * p, 0.82);
    drawLimb(shoulder, neck, 9, 8, PAL.torso);
    drawHead(head, 13, 1);
    drawLimb(shoulder, elbow, 13, 10, PAL.frontLimb, 0.25 + 0.65 * p);
    drawLimb(elbow, hand, 10, 8, PAL.frontLimb);
    ctx.fillStyle = PAL.cyan;
    roundRect(hand.x - 4, hand.y - 2, 18, 5, 2, true);
    drawJoint(shoulder); drawJoint(elbow);
    drawArrow(445, 214, 445, 286);
    return [phase, 1 - p];
  },

  'cal-c4-elevacao-lateral-garrafas': (t) => {
    const p = easeWave(t);
    const phase = t < 0.5 ? 'ELEVE AS GARRAFAS ATÉ OS OMBROS' : 'DESÇA DEVAGAR • SEM IMPULSO';
    drawFloor(320);

    const hip = pt(300, 198);
    const shoulderC = pt(300, 126);
    const head = pt(300, 96);

    for (const s of [-1, 1]) {
      const k = pt(300 + s * 14, 256);
      const a = pt(300 + s * 16, 314);
      drawLimb(pt(300 + s * 10, 200), k, 20, 15, PAL.frontLimb);
      drawLimb(k, a, 15, 10, PAL.frontLimb);
      drawShoe(a, s);
    }
    drawTorso(hip, shoulderC, 26, 36, p * 0.4, 0.9);
    drawHead(head, 14, 0);

    for (const s of [-1, 1]) {
      const sh = pt(300 + s * 22, 128);
      const ang = lerp(Math.PI / 2 - s * 0.16, s === -1 ? Math.PI + 0.04 : -0.04, p);
      const elbow = pt(sh.x + Math.cos(ang) * 34, sh.y + Math.sin(ang) * 34);
      const hand = pt(elbow.x + Math.cos(ang - s * 0.22) * 32, elbow.y + Math.sin(ang - s * 0.22) * 32);
      drawLimb(sh, elbow, 13, 10, PAL.frontLimb, p);
      drawLimb(elbow, hand, 10, 8, PAL.frontLimb);
      drawBottle(hand, ang, 0.9);
      drawJoint(sh);
    }
    drawArrow(222, 182, 212, 128);
    drawArrow(378, 182, 388, 128);
    return [phase, p];
  },

  'cal-c5-abducao-lateral': (t) => {
    const p = easeWave(t); // 0 = junta, 1 = aberta 45°
    const phase = t < 0.5 ? 'ELEVE A PERNA DE CIMA ATÉ 45°' : 'DESÇA CONTROLADO • GLÚTEO MÉDIO';
    drawFloor(320);
    drawMat(110, 318, 380, 8);

    const elbow = pt(186, 304);
    const shoulder = pt(202, 264);
    const head = pt(186, 238);
    const hip = pt(286, 292);
    // Perna de baixo apoiada
    drawLimb(hip, pt(346, 304), 19, 14, PAL.backLimb);
    drawLimb(pt(346, 304), pt(406, 306), 14, 10, PAL.backLimb);

    // Perna de cima fazendo abdução
    const legAng = lerp(0.02, -0.68, p);
    const kneeTop = pt(hip.x + Math.cos(legAng) * 62, hip.y + Math.sin(legAng) * 62);
    const ankleTop = pt(kneeTop.x + Math.cos(legAng) * 58, kneeTop.y + Math.sin(legAng) * 58);

    drawTorso(hip, shoulder, 20, 22, p * 0.35, 0.15);
    drawHead(head, 13, 1);
    drawLimb(shoulder, elbow, 11, 9, PAL.frontLimb);
    drawLimb(elbow, pt(216, 304), 9, 8, PAL.frontLimb);
    drawLimb(hip, kneeTop, 21, 15, PAL.frontLimb, p);
    drawLimb(kneeTop, ankleTop, 15, 10, PAL.frontLimb);
    drawShoe(ankleTop, 1);
    drawJoint(hip);
    drawArrow(415, 285, 398, 215);
    return [phase, p];
  },

  'cal-c6-biset-diamante-escalador': (t) => {
    const p = easeWave(t);
    const climber = 0.5 + 0.5 * Math.sin(2 * Math.PI * t * 2);
    const phase = 'BI-SET SEM DESCANSO: 10 DIAMANTE + 30s ESCALADOR';

    ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W / 2, 52); ctx.lineTo(W / 2, H - 42); ctx.stroke();

    ctx.fillStyle = PAL.cyan; ctx.font = '800 11px -apple-system, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('1. FLEXÃO DIAMANTE (10x)', W * 0.25, 64);
    ctx.fillStyle = PAL.orange;
    ctx.fillText('2. ESCALADOR (30s)', W * 0.75, 64);

    ctx.fillStyle = PAL.orange;
    ctx.beginPath(); ctx.arc(W / 2, 190, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '800 16px sans-serif';
    ctx.fillText('+', W / 2, 191);

    // LEFT: Flexão diamante
    drawFloor(320, 18, 282);
    drawMat(30, 318, 240, 7);
    ctx.fillStyle = PAL.muted; ctx.font = '700 10px -apple-system, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('◇ MÃOS JUNTAS SOB O PEITO', W * 0.25, 82);
    {
      const ankle = pt(56, 306);
      const sh = pt(222, lerp(224, 284, p));
      const hip = pt(lerp(ankle.x, sh.x, 0.52), lerp(ankle.y, sh.y, 0.52));
      const knee = pt(lerp(ankle.x, sh.x, 0.27), lerp(ankle.y, sh.y, 0.27));
      const hd = pt(sh.x + 22, sh.y - 8);
      const hand = pt(224, 306);
      const elbow = solveIK(sh, hand, 36, 36, 1); // Dobra PARA TRÁS

      drawShoe(ankle, -1);
      drawLimb(hip, knee, 17, 13, PAL.frontLimb);
      drawLimb(knee, ankle, 13, 9, PAL.frontLimb);
      drawTorso(hip, sh, 17, 21, 1 - p * 0.4, 0.8);
      drawHead(hd, 11.5, 1);
      drawLimb(sh, elbow, 12, 9, PAL.frontLimb, 1 - p * 0.25);
      drawLimb(elbow, hand, 9, 7, PAL.frontLimb);
      drawJoint(elbow, 3.5);
    }

    // RIGHT: Escalador (Mountain Climber)
    drawFloor(320, 318, 582);
    drawMat(330, 318, 240, 7);
    {
      const sh = pt(516, 232);
      const hip = pt(430, 260);
      const hd = pt(540, 224);
      const hand = pt(522, 306);
      const elbow = pt(518, 270);

      // Perna A alternando joelho ao peito
      const kneeA = pt(lerp(395, 482, climber), lerp(285, 266, climber));
      const footA = pt(lerp(354, 466, climber), lerp(306, 294, climber));
      // Perna B oposta
      const kneeB = pt(lerp(482, 395, climber), lerp(266, 285, climber));
      const footB = pt(lerp(466, 354, climber), lerp(294, 306, climber));

      drawLimb(hip, kneeB, 17, 13, PAL.backLimb);
      drawLimb(kneeB, footB, 13, 9, PAL.backLimb);
      drawTorso(hip, sh, 17, 21, 0.75, 0.4);
      drawHead(hd, 11.5, 1);
      drawLimb(sh, elbow, 11, 9, PAL.frontLimb);
      drawLimb(elbow, hand, 9, 7, PAL.frontLimb);
      drawLimb(hip, kneeA, 18, 13, PAL.frontLimb, 0.6);
      drawLimb(kneeA, footA, 13, 9, PAL.frontLimb);
      drawShoe(footA, -1);
    }
    return [phase, p];
  },

  'cal-c7-abdominal-bicicleta': (t) => {
    const wave = 0.5 + 0.5 * Math.sin(2 * Math.PI * t);
    const phase = 'ALTERNE JOELHO E COTOVELO OPOSTO';
    drawFloor(320);
    drawMat(125, 318, 350, 8);

    const hip = pt(292, 300);
    const shoulder = pt(226, 266);
    const head = pt(204, 248);

    // Perna A e Perna B alternando extensão x flexão
    const kneeA = pt(lerp(348, 308, wave), lerp(290, 248, wave));
    const footA = pt(lerp(408, 356, wave), lerp(280, 254, wave));
    const kneeB = pt(lerp(308, 348, wave), lerp(248, 290, wave));
    const footB = pt(lerp(356, 408, wave), lerp(254, 280, wave));

    drawLimb(hip, kneeB, 19, 14, PAL.backLimb);
    drawLimb(kneeB, footB, 14, 10, PAL.backLimb);
    drawShoe(footB, 1);

    drawTorso(hip, shoulder, 20, 23, 0.65 + 0.35 * Math.abs(wave - 0.5) * 2, 0.5);
    drawHead(head, 13, 1);
    // Braço flexionado atrás da cabeça girando levemente
    const elbow = pt(lerp(246, 272, wave), lerp(238, 244, wave));
    drawLimb(shoulder, elbow, 11, 8, PAL.frontLimb);
    drawLimb(elbow, pt(head.x + 6, head.y - 4), 8, 7, PAL.frontLimb);

    drawLimb(hip, kneeA, 20, 15, PAL.frontLimb, wave * 0.4);
    drawLimb(kneeA, footA, 14, 10, PAL.frontLimb);
    drawShoe(footA, 1);
    drawJoint(hip);
    return [phase, wave];
  }
};

window.renderExerciseFrame = (id, frameIndex, totalFrames) => {
  const ex = window.EXERCISES_MAP[id];
  const t = frameIndex / totalFrames;
  // Clear first, draw scene after computing phase
  ctx.clearRect(0, 0, W, H);
  // First pass to compute phase info
  const p = easeWave(t);
  drawBackground(ex, t, '', p);
  const [phaseText, phaseVal] = SCENES[id](t);
  // Redraw top/bottom HUD cleanly over any edge strokes
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.fillRect(0, H - 36, W, 36);
  ctx.strokeStyle = '#1e293b';
  ctx.beginPath(); ctx.moveTo(0, H - 36); ctx.lineTo(W, H - 36); ctx.stroke();

  const barX = 16, barY = H - 20, barW = 210, barH = 6;
  ctx.fillStyle = '#1e293b';
  roundRect(barX, barY, barW, barH, 3, true);
  ctx.fillStyle = phaseVal > 0.55 ? PAL.orange : PAL.cyan;
  roundRect(barX, barY, Math.max(8, barW * phaseVal), barH, 3, true);

  ctx.fillStyle = PAL.muted;
  ctx.font = '700 10.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(phaseText, W - 16, H - 17);

  return canvas.toDataURL('image/png').split(',')[1];
};
</script>
</body>
</html>`;

/** Pequeno cliente CDP via WebSocket nativo do Node 26 */
class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
  }
  async connect() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (evt) => {
      const msg = JSON.parse(evt.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    });
  }
  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() {
    this.ws.close();
  }
}

async function launchChrome(userDataDir) {
  const proc = spawn(
    CHROME_BIN,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--remote-debugging-port=0',
      `--user-data-dir=${userDataDir}`,
      'about:blank'
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] }
  );

  const browserWsUrl = await new Promise((resolve, reject) => {
    let stderr = '';
    const timer = setTimeout(() => reject(new Error('Timeout esperando Chrome CDP')), 15000);
    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
      const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome encerrou cedo (código ${code}): ${stderr}`));
    });
  });

  // Descobrir o target da aba (page) via HTTP endpoint
  const urlObj = new URL(browserWsUrl);
  const targetsRes = await fetch(`http://${urlObj.host}/json/list`);
  const targets = await targetsRes.json();
  let pageTarget = targets.find((t) => t.type === 'page');
  if (!pageTarget) {
    const newRes = await fetch(`http://${urlObj.host}/json/new?about:blank`, { method: 'PUT' });
    pageTarget = await newRes.json();
  }

  return { proc, pageWsUrl: pageTarget.webSocketDebuggerUrl };
}

function encodeGif(framesBase64, outPath) {
  return new Promise((resolve, reject) => {
    const ff = spawn(
      'ffmpeg',
      [
        '-y',
        '-f', 'image2pipe',
        '-vcodec', 'png',
        '-framerate', String(FPS),
        '-i', '-',
        '-vf', 'split[s0][s1];[s0]palettegen=max_colors=80:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3',
        '-loop', '0',
        outPath
      ],
      { stdio: ['pipe', 'ignore', 'pipe'] }
    );

    let errLog = '';
    ff.stderr.on('data', (d) => { errLog += d.toString(); });
    ff.on('error', reject);
    ff.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg saiu com código ${code}: ${errLog.slice(-400)}`));
    });

    for (const b64 of framesBase64) {
      ff.stdin.write(Buffer.from(b64, 'base64'));
    }
    ff.stdin.end();
  });
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'secabarriga-chrome-'));
  let chromeProc = null;
  let cdp = null;

  try {
    console.log('Iniciando Chrome headless...');
    const launched = await launchChrome(tempDir);
    chromeProc = launched.proc;

    cdp = new CdpClient(launched.pageWsUrl);
    await cdp.connect();
    await cdp.send('Page.enable');
    const { frameTree } = await cdp.send('Page.getFrameTree');
    await cdp.send('Page.setDocumentContent', {
      frameId: frameTree.frame.id,
      html: RENDERER_HTML
    });

    // Injetar mapa de exercícios
    const exMapJson = JSON.stringify(Object.fromEntries(EXERCISES.map((e) => [e.id, e])));
    await cdp.send('Runtime.evaluate', {
      expression: `window.EXERCISES_MAP = ${exMapJson};`
    });

    const filterIds = process.argv.slice(2);
    const list = filterIds.length
      ? EXERCISES.filter((e) => filterIds.includes(e.id))
      : EXERCISES;

    let totalBytes = 0;
    for (let idx = 0; idx < list.length; idx++) {
      const ex = list[idx];
      const frames = [];
      for (let f = 0; f < ex.frames; f++) {
        const res = await cdp.send('Runtime.evaluate', {
          expression: `window.renderExerciseFrame(${JSON.stringify(ex.id)}, ${f}, ${ex.frames})`,
          returnByValue: true
        });
        if (res.exceptionDetails) {
          throw new Error(`Erro renderizando ${ex.id}: ${JSON.stringify(res.exceptionDetails)}`);
        }
        frames.push(res.result.value);
      }
      const outPath = path.join(OUT_DIR, `${ex.id}.gif`);
      await encodeGif(frames, outPath);
      const stat = await fs.stat(outPath);
      totalBytes += stat.size;
      console.log(`[${idx + 1}/${list.length}] ${ex.id}.gif (${(stat.size / 1024).toFixed(1)} KB)`);
    }
    console.log(`\nConcluído! ${list.length} GIF(s) gerados em ${OUT_DIR} (Total: ${(totalBytes / (1024 * 1024)).toFixed(2)} MB)`);
  } finally {
    if (cdp) cdp.close();
    if (chromeProc) {
      await new Promise((resolve) => {
        chromeProc.once('exit', resolve);
        chromeProc.kill('SIGKILL');
        setTimeout(resolve, 1000);
      });
    }
    await fs.rm(tempDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }).catch(() => {});
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
