// scene.js — paints the whole lantern room with canvas only: no images,
// no fonts from the network, just gradients and shapes drawn fresh each
// frame. The room is one painted scene with a clear focal point: the dark
// Great Lamp in the middle, the dusk sea behind the arched windows.

import { HOTSPOTS, ITEMS, VIEW } from './state.js';

const GOLD = '#f2c14e';
const BRASS = '#b98a2e';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Dusk sky, moon and sea seen through the three arched windows. The wall is
 * painted first; the sky and sea are clipped inside each window's arch, so
 * the room reads as a room with a view instead of a flat backdrop. */
function drawSky(ctx, t) {
  // The lantern-room wall.
  ctx.fillStyle = '#241a12';
  ctx.fillRect(0, 48, VIEW.width, 512);
  for (const wx of [90, 490, 890]) {
    ctx.save();
    roundRect(ctx, wx + 12, 82, 276, 446, 90);
    ctx.clip();
    const sky = ctx.createLinearGradient(0, 48, 0, 560);
    sky.addColorStop(0, '#1b1e4b');
    sky.addColorStop(0.55, '#5b3a72');
    sky.addColorStop(0.8, '#c65f4e');
    sky.addColorStop(1, '#e8965a');
    ctx.fillStyle = sky;
    ctx.fillRect(wx, 48, 300, 512);
    // Stars, fading in as the eye moves up the sky.
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 14; i += 1) {
      const sx = wx + 24 + ((i * 67) % 252);
      const sy = 96 + ((i * 41) % 150);
      const twinkle = 0.4 + Math.abs(Math.sin(t * 1.4 + i)) * 0.6;
      ctx.globalAlpha = twinkle;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
    // Moon, low over the water (visible through the right window).
    ctx.fillStyle = '#f7ead0';
    ctx.beginPath();
    ctx.arc(1010, 150, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(247, 234, 208, 0.25)';
    ctx.beginPath();
    ctx.arc(1010, 150, 52, 0, Math.PI * 2);
    ctx.fill();
    // Moon path shimmering on the sea.
    ctx.fillStyle = 'rgba(247, 234, 208, 0.35)';
    for (let i = 0; i < 5; i += 1) {
      const w = 90 - i * 14;
      ctx.fillRect(1010 - w / 2, 420 + i * 22, w, 5);
    }
    // Sea.
    const sea = ctx.createLinearGradient(0, 400, 0, 560);
    sea.addColorStop(0, '#274b63');
    sea.addColorStop(1, '#12283a');
    ctx.fillStyle = sea;
    ctx.fillRect(wx, 400, 300, 160);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(wx + 20 + i * 90, 440 + i * 18);
      ctx.quadraticCurveTo(wx + 60 + i * 90, 430 + i * 18, wx + 100 + i * 90, 440 + i * 18);
      ctx.stroke();
    }
    ctx.restore();
    // Window frame and mullions, painted over the clipped view.
    ctx.fillStyle = '#2a1d12';
    ctx.fillRect(wx, 70, 300, 12);
    ctx.fillRect(wx, 70, 12, 458);
    ctx.fillRect(wx + 288, 70, 12, 458);
    ctx.fillRect(wx + 148, 82, 8, 446);
    ctx.fillRect(wx + 12, 300, 276, 8);
  }
}

/** Wooden floorboards and the brass rail of the lantern gallery. */
function drawRoom(ctx) {
  const floor = ctx.createLinearGradient(0, 560, 0, 720);
  floor.addColorStop(0, '#4a3220');
  floor.addColorStop(1, '#241608');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 560, VIEW.width, 160);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW.width; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x - 40, 720);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 620);
  ctx.lineTo(VIEW.width, 620);
  ctx.stroke();
  // Brass rail.
  ctx.fillStyle = BRASS;
  ctx.fillRect(0, 548, VIEW.width, 6);
}

/** The Great Lamp: a brass lantern on its pedestal. Lit only at the win. */
function drawLamp(ctx, state) {
  const cx = 640;
  const allShardsBurn = state.shardsLit === 3;
  const lit = state.flags.won || (state.flags.lampOiled && allShardsBurn);
  // Pedestal.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(cx - 70, 250, 140, 40);
  ctx.fillStyle = BRASS;
  ctx.fillRect(cx - 80, 244, 160, 10);
  ctx.fillRect(cx - 55, 288, 110, 12);
  // Glass housing.
  if (lit) {
    const glow = ctx.createRadialGradient(cx, 190, 10, cx, 190, 190);
    glow.addColorStop(0, 'rgba(255, 214, 110, 0.85)');
    glow.addColorStop(1, 'rgba(255, 214, 110, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 190, 0, 380, 380);
  }
  ctx.fillStyle = lit ? '#ffe9a8' : '#2e3442';
  ctx.beginPath();
  ctx.moveTo(cx - 48, 250);
  ctx.lineTo(cx - 38, 150);
  ctx.lineTo(cx + 38, 150);
  ctx.lineTo(cx + 48, 250);
  ctx.closePath();
  ctx.fill();
  // Brass rim, so the dark lamp still reads as a lamp, not a tower.
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 48, 250);
  ctx.lineTo(cx - 38, 150);
  ctx.moveTo(cx + 48, 250);
  ctx.lineTo(cx + 38, 150);
  ctx.stroke();
  // Flame / dark core.
  ctx.fillStyle = lit ? '#fff3c4' : '#0c0e14';
  ctx.beginPath();
  ctx.ellipse(cx, 205, 20, lit ? 34 : 24, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cap and finial.
  ctx.fillStyle = BRASS;
  ctx.beginPath();
  ctx.moveTo(cx - 46, 150);
  ctx.lineTo(cx + 46, 150);
  ctx.lineTo(cx + 18, 118);
  ctx.lineTo(cx - 18, 118);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, 108, 8, 0, Math.PI * 2);
  ctx.fill();
  // The three light shards orbiting the lamp.
  for (let i = 0; i < 3; i += 1) {
    const a = state.time * 0.6 + (i * Math.PI * 2) / 3;
    const ox = cx + Math.cos(a) * 96;
    const oy = 190 + Math.sin(a) * 26;
    ctx.fillStyle = i < state.shardsLit ? GOLD : 'rgba(120, 120, 140, 0.35)';
    ctx.beginPath();
    ctx.moveTo(ox, oy - 12);
    ctx.lineTo(ox + 8, oy);
    ctx.lineTo(ox, oy + 12);
    ctx.lineTo(ox - 8, oy);
    ctx.closePath();
    ctx.fill();
  }
}

/** Wira, the keeper: teal coat, brass buttons, a lantern in his left hand.
 * Drawn a quarter larger than life so he reads as the game's character,
 * standing on the floor in front of the middle window. */
function drawWira(ctx, state) {
  const x = 640;
  const y = 486;
  const s = 1.25;
  const bob = Math.sin(state.time * 1.6) * 2;
  // Lantern glow in his hand.
  const glow = ctx.createRadialGradient(x - 98, y - 50, 4, x - 98, y - 50, 75);
  glow.addColorStop(0, 'rgba(255, 200, 100, 0.5)');
  glow.addColorStop(1, 'rgba(255, 200, 100, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 175, y - 125, 165, 165);
  // Arm reaching out to the lantern.
  ctx.strokeStyle = '#1f6f6b';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 24 * s, y - 18 * s + bob);
  ctx.lineTo(x - 88, y - 42 + bob);
  ctx.stroke();
  // Coat.
  ctx.fillStyle = '#1f6f6b';
  ctx.beginPath();
  ctx.moveTo(x - 42 * s, y + 74);
  ctx.lineTo(x - 32 * s, y - 38 * s + bob);
  ctx.lineTo(x + 32 * s, y - 38 * s + bob);
  ctx.lineTo(x + 42 * s, y + 74);
  ctx.closePath();
  ctx.fill();
  // Brass buttons.
  ctx.fillStyle = GOLD;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(x, y - 15 * s + i * 27 + bob, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Head and keeper's cap.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x, y - 65 * s + bob, 25 * s, 0, Math.PI * 2);
  ctx.fill();
  // Eyes, looking up at the dark lamp.
  ctx.fillStyle = '#1a1a2e';
  ctx.beginPath();
  ctx.arc(x - 10, y - 68 * s + bob, 3, 0, Math.PI * 2);
  ctx.arc(x + 10, y - 68 * s + bob, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#173f3d';
  ctx.beginPath();
  ctx.arc(x, y - 72 * s + bob, 26 * s, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 30 * s, y - 75 * s + bob, 60 * s, 7);
  // Lantern.
  ctx.fillStyle = BRASS;
  ctx.fillRect(x - 108, y - 62 + bob, 24, 30);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x - 103, y - 55 + bob, 14, 16);
}

/** One ghost: a translucent figure with its own colour and silhouette. */
function drawGhost(ctx, state, id, x, y, scale, colour, kind) {
  const helped = state.flags[`${id}Helped`];
  const float = Math.sin(state.time * 1.2 + x) * 6;
  const yy = y + float;
  ctx.save();
  ctx.globalAlpha = helped ? 0.95 : 0.75;
  // Glow.
  const glow = ctx.createRadialGradient(x, yy, 6, x, yy, 110);
  glow.addColorStop(0, colour);
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = glow;
  ctx.fillRect(x - 110, yy - 110, 220, 220);
  ctx.globalAlpha = helped ? 0.95 : 0.75;
  // Robe.
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x - 34 * scale, yy + 70 * scale);
  ctx.quadraticCurveTo(x - 30 * scale, yy - 20 * scale, x, yy - 52 * scale);
  ctx.quadraticCurveTo(x + 30 * scale, yy - 20 * scale, x + 34 * scale, yy + 70 * scale);
  ctx.quadraticCurveTo(x + 16 * scale, yy + 58 * scale, x, yy + 70 * scale);
  ctx.quadraticCurveTo(x - 16 * scale, yy + 58 * scale, x - 34 * scale, yy + 70 * scale);
  ctx.closePath();
  ctx.fill();
  // Head.
  ctx.fillStyle = '#f4f6ff';
  ctx.beginPath();
  ctx.arc(x, yy - 62 * scale, 22 * scale, 0, Math.PI * 2);
  ctx.fill();
  // Eyes.
  ctx.fillStyle = '#1a1a2e';
  ctx.beginPath();
  ctx.arc(x - 8 * scale, yy - 64 * scale, 3 * scale, 0, Math.PI * 2);
  ctx.arc(x + 8 * scale, yy - 64 * scale, 3 * scale, 0, Math.PI * 2);
  ctx.fill();
  if (kind === 'captain') {
    // Captain's peaked cap and beard.
    ctx.fillStyle = '#24304a';
    ctx.beginPath();
    ctx.arc(x, yy - 70 * scale, 23 * scale, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x - 26 * scale, yy - 72 * scale, 52 * scale, 6 * scale);
    ctx.fillStyle = '#e8e8f0';
    ctx.beginPath();
    ctx.moveTo(x - 12 * scale, yy - 50 * scale);
    ctx.lineTo(x + 12 * scale, yy - 50 * scale);
    ctx.lineTo(x, yy - 28 * scale);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'bram') {
    // Old Bram: long beard and a flat cap.
    ctx.fillStyle = '#e8e8f0';
    ctx.beginPath();
    ctx.moveTo(x - 14 * scale, yy - 50 * scale);
    ctx.lineTo(x + 14 * scale, yy - 50 * scale);
    ctx.lineTo(x + 6 * scale, yy - 16 * scale);
    ctx.lineTo(x - 6 * scale, yy - 16 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4a3a22';
    ctx.beginPath();
    ctx.arc(x, yy - 74 * scale, 22 * scale, Math.PI, 0);
    ctx.fill();
  } else {
    // Little Lila: ribbon and a small flower in her hair.
    ctx.fillStyle = '#e86a8a';
    ctx.beginPath();
    ctx.arc(x, yy - 82 * scale, 6 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.arc(x, yy - 82 * scale, 2.5 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** The sea chest, locked until the brass key opens it. It sits on the
 * floor in front of the right window, clear of the dialogue box. */
function drawChest(ctx, state) {
  const x = 1060;
  const y = 462;
  const open = state.flags.chestOpen;
  // A worn rug under the chest, so it reads as sitting on the floor.
  ctx.fillStyle = 'rgba(90, 40, 30, 0.55)';
  ctx.beginPath();
  ctx.ellipse(x + 75, y + 82, 95, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3d2716';
  roundRect(ctx, x, y, 150, 78, 8);
  ctx.fill();
  ctx.fillStyle = '#5a3a20';
  roundRect(ctx, x, y, 150, 34, 8);
  ctx.fill();
  ctx.fillStyle = BRASS;
  ctx.fillRect(x + 69, y + 26, 12, 22);
  if (open) {
    ctx.fillStyle = '#2a1a0c';
    ctx.fillRect(x + 8, y - 26, 134, 30);
    ctx.fillStyle = '#e86a8a';
    ctx.beginPath();
    ctx.arc(x + 75, y - 12, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.arc(x + 75, y - 12, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = BRASS;
  ctx.fillRect(x - 4, y + 30, 158, 6);
}

/** A pulsing diamond + name tag over every hotspot, so each one reads usable. */
function drawHotspotMarkers(ctx, state) {
  for (const spot of HOTSPOTS) {
    const cx = spot.x + spot.w / 2;
    const cy = spot.y - 6;
    const active = state.hovered === spot.id || state.focused === spot.id;
    const pulse = 0.55 + Math.sin(state.time * 3 + spot.x) * 0.25;
    ctx.save();
    ctx.globalAlpha = active ? 1 : pulse;
    ctx.fillStyle = active ? '#ffe9a8' : '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 9);
    ctx.lineTo(cx + 7, cy);
    ctx.lineTo(cx, cy + 9);
    ctx.lineTo(cx - 7, cy);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    if (active) {
      ctx.font = 'bold 15px Georgia, serif';
      const w = ctx.measureText(spot.name).width + 20;
      ctx.fillStyle = 'rgba(10, 12, 24, 0.9)';
      roundRect(ctx, cx - w / 2, cy - 34, w, 24, 6);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(spot.name, cx, cy - 22);
    }
    if (state.hovered === spot.id || state.focused === spot.id) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 233, 168, 0.9)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      roundRect(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 12);
      ctx.stroke();
      ctx.restore();
    }
  }
}

/** Top bar: title on the left, three shard pips on the right. */
function drawHud(ctx, state) {
  ctx.fillStyle = '#0d0f1c';
  ctx.fillRect(0, 0, VIEW.width, 48);
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('The Last Light of Cape Senja', 20, 25);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#b9bed6';
  ctx.textAlign = 'right';
  ctx.fillText('Click a ghost, then use a memory from your satchel.', 900, 25);
  for (let i = 0; i < 3; i += 1) {
    const x = 1120 + i * 44;
    ctx.fillStyle = i < state.shardsLit ? GOLD : 'rgba(120, 120, 140, 0.4)';
    ctx.beginPath();
    ctx.moveTo(x, 14);
    ctx.lineTo(x + 9, 25);
    ctx.lineTo(x, 36);
    ctx.lineTo(x - 9, 25);
    ctx.closePath();
    ctx.fill();
  }
}

/** The dialogue box: speaker name and one line of story. */
function drawDialogue(ctx, state) {
  ctx.fillStyle = 'rgba(8, 10, 20, 0.92)';
  roundRect(ctx, 24, 566, 1232, 62, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(242, 193, 78, 0.55)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, 24, 566, 1232, 62, 10);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${state.dialogue.speaker}:`, 44, 588);
  ctx.fillStyle = '#f2f0e6';
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, state.dialogue.text, 44, 612, 1190, 20);
}

/** Word-wrap a line inside the dialogue box. */
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, yy);
}

/** The inventory strip: the keeper's satchel, always two objects or more. */
function drawInventory(ctx, state) {
  ctx.fillStyle = '#0d0f1c';
  ctx.fillRect(0, 636, VIEW.width, 84);
  ctx.fillStyle = BRASS;
  ctx.fillRect(0, 636, VIEW.width, 2);
  ctx.fillStyle = '#b9bed6';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SATCHEL', 24, 678);
  let x = 130;
  for (const id of state.inventory) {
    const item = ITEMS[id];
    const selected = state.selectedItem === id;
    ctx.fillStyle = selected ? 'rgba(242, 193, 78, 0.25)' : 'rgba(255, 255, 255, 0.07)';
    roundRect(ctx, x, 648, 150, 60, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? GOLD : 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    roundRect(ctx, x, 648, 150, 60, 8);
    ctx.stroke();
    drawItemIcon(ctx, id, x + 30, 678);
    ctx.fillStyle = '#f2f0e6';
    ctx.font = '14px Georgia, serif';
    ctx.fillText(item.name, x + 52, 670);
    ctx.fillStyle = '#8f96b0';
    ctx.font = '11px Georgia, serif';
    ctx.fillText(selected ? 'Click a ghost to use' : 'Click to hold', x + 52, 690);
    x += 162;
  }
  if (state.inventory.length === 0) {
    ctx.fillStyle = '#8f96b0';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Empty — the memories are all spent.', 130, 678);
  }
  ctx.fillStyle = '#8f96b0';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Tab: hop between ghosts · 1–5: hold a memory · H: hint · R: start over · M: sound', 1256, 678);
}

/** A tiny painted icon for each inventory object. */
function drawItemIcon(ctx, id, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'watch') {
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff8e0';
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1a1a2e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -6);
    ctx.moveTo(0, 0);
    ctx.lineTo(5, 2);
    ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.fillRect(-2, -19, 4, 7);
  } else if (id === 'key') {
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-4, -4, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, 1);
    ctx.lineTo(12, 12);
    ctx.moveTo(8, 8);
    ctx.lineTo(12, 4);
    ctx.moveTo(11, 11);
    ctx.lineTo(15, 7);
    ctx.stroke();
  } else if (id === 'shell') {
    ctx.fillStyle = '#f2a6b8';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(12, -8, 12, 4);
    ctx.quadraticCurveTo(6, 12, 0, 12);
    ctx.quadraticCurveTo(-6, 12, -12, 4);
    ctx.quadraticCurveTo(-12, -8, 0, -10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c65f7e';
    ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 5, -8);
      ctx.lineTo(i * 3, 10);
      ctx.stroke();
    }
  } else if (id === 'flower') {
    ctx.fillStyle = '#b07fd6';
    for (let i = 0; i < 5; i += 1) {
      const a = (i * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 7, Math.sin(a) * 7, 5, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'flask') {
    ctx.fillStyle = '#7fb8a6';
    ctx.beginPath();
    ctx.moveTo(-6, -12);
    ctx.lineTo(6, -12);
    ctx.lineTo(10, 0);
    ctx.lineTo(8, 12);
    ctx.lineTo(-8, 12);
    ctx.lineTo(-10, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = BRASS;
    ctx.fillRect(-5, -16, 10, 5);
  }
  ctx.restore();
}

/** Title screen over the painted room, and the win banner. */
function drawOverlays(ctx, state) {
  if (state.screen === 'title') {
    ctx.fillStyle = 'rgba(8, 10, 20, 0.72)';
    ctx.fillRect(0, 48, VIEW.width, 588);
    ctx.fillStyle = GOLD;
    ctx.font = 'bold 52px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('The Last Light', 640, 220);
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('of Cape Senja', 640, 268);
    ctx.fillStyle = '#f2f0e6';
    ctx.font = '19px Georgia, serif';
    ctx.fillText('Trade your memories to three ghosts — and wake the lamp before dawn.', 640, 330);
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = '#b9bed6';
    ctx.fillText('Click a ghost to talk. Hold a memory in your satchel, then click who it belongs to.', 640, 362);
    ctx.fillStyle = GOLD;
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('— Click anywhere to begin —', 640, 430);
  }
  if (state.screen === 'win') {
    ctx.fillStyle = 'rgba(8, 10, 20, 0.45)';
    ctx.fillRect(0, 48, VIEW.width, 588);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 46px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('THE LIGHT RETURNS', 640, 210);
    ctx.fillStyle = '#f2f0e6';
    ctx.font = '20px Georgia, serif';
    ctx.fillText('Three ghosts rest. The lamp burns again over Cape Senja.', 640, 262);
    ctx.font = '17px Georgia, serif';
    ctx.fillStyle = '#b9bed6';
    ctx.fillText(`You traded ${3} memories and kept the dawn.  Press R to play again.`, 640, 296);
  }
}

/** Paint one frame of the game. */
export function drawScene(ctx, state) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#0d0f1c';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawSky(ctx, state.time);
  drawRoom(ctx);
  drawLamp(ctx, state);
  drawGhost(ctx, state, 'captain', 235, 330, 1, 'rgba(96, 165, 250, 0.85)', 'captain');
  drawGhost(ctx, state, 'bram', 1045, 330, 1, 'rgba(232, 180, 96, 0.85)', 'bram');
  drawGhost(ctx, state, 'lila', 865, 470, 0.72, 'rgba(232, 106, 138, 0.85)', 'lila');
  drawChest(ctx, state);
  drawWira(ctx, state);
  drawHotspotMarkers(ctx, state);
  drawHud(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawOverlays(ctx, state);
  // A soft vignette pulls the eye to the lamp in the middle.
  const shade = ctx.createRadialGradient(640, 360, 320, 640, 360, 760);
  shade.addColorStop(0, 'rgba(0, 0, 0, 0)');
  shade.addColorStop(1, 'rgba(0, 0, 0, 0.35)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}
