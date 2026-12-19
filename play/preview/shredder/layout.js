/* THE SHREDDER — pure stage geometry (2026-11-29, Jeeves's render-bug
   plan, Bryan: "the shredder graphic malfunctions. Paper goes over
   it."). Every box the page stages by — the machine cabinet, its slot
   and bin, the document's resting place and the feed scale — is
   computed here, in page coordinates, from the same cover-fit
   transform layoutMachine applies to the backdrop painting. The page
   (index.html) consumes window.GHLayout; the vitest suite requires
   the same module and pins the geometry at real viewport sizes, so
   the staging can never drift back over the cabinet.

   Paintings (2026-12-15 — Bryan: "we're in a basement office. why
   can i see the skyline in a different art style"): bg-wide/bg-tall
   are now his picked basement records-room painting (wide is the
   full 3:2 frame at 1280x853; tall is a 720x1280 portrait crop).
   The room has no shredder in it, so the machine is a painted
   cabinet sprite (art/cabinet.webp, same impasto style) that the
   .machine element carries as its background, parked by this
   geometry in the room's left foreground. Cabinet boxes are where
   the sprite stands in each painting (px); slot/bin are fractions
   of the cabinet box, measured off the sprite (the slot lives in
   .head, whose height is 20% of the cabinet). #bg is cover-fit into
   a box 40px larger than the viewport on every side (inset:-20px in
   the page CSS). */
const CABW = { w: 1280, h: 853, x0: 40, y0: 438, x1: 420, y1: 838 };
const CABT = { w: 720, h: 1280, x0: 30, y0: 893, x1: 360, y1: 1240 };
const HEAD_H = { wide: 0.20, tall: 0.20 };
const SLOT_F = {
  wide: { x: 0.15, w: 0.51, y: 0.33 * HEAD_H.wide, h: 0.51 * HEAD_H.wide },
  tall: { x: 0.15, w: 0.51, y: 0.33 * HEAD_H.tall, h: 0.51 * HEAD_H.tall },
};
const BIN_F = {
  wide: { x: 0.165, w: 0.48, y: 0.37, h: 0.40 },
  tall: { x: 0.165, w: 0.48, y: 0.37, h: 0.40 },
};
const DOC_ASPECT = 3.6 / 3; // #doc aspect-ratio: 3/3.6 → h = w * 1.2
const MARGIN = 12; // the document never comes within 12px of the cabinet

function overlap(a, b, pad) {
  return a.x < b.x + b.w + pad && a.x + a.w + pad > b.x &&
         a.y < b.y + b.h + pad && a.y + a.h + pad > b.y;
}

function computeLayout(vw, vh, docW) {
  const tall = vw <= vh;
  const P = tall ? CABT : CABW;
  const bw = vw + 40, bh = vh + 40;
  const sc = Math.max(bw / P.w, bh / P.h);
  const ox = -20 + (bw - P.w * sc) / 2, oy = -20 + (bh - P.h * sc) / 2;
  const machine = { x: ox + P.x0 * sc, y: oy + P.y0 * sc, w: (P.x1 - P.x0) * sc, h: (P.y1 - P.y0) * sc };
  const kind = tall ? "tall" : "wide";
  const sub = (f) => ({ x: machine.x + f.x * machine.w, y: machine.y + f.y * machine.h, w: f.w * machine.w, h: f.h * machine.h });
  const slot = sub(SLOT_F[kind]);
  const bin = sub(BIN_F[kind]);
  const w = docW || (tall ? Math.min(0.52 * vw, 300) : Math.min(0.62 * vw, 300));
  const h = w * DOC_ASPECT;
  let docRest;
  if (tall) {
    // anchor right/upper: right edge 3vw off the frame, bottom edge
    // MARGIN above the cabinet top — the resting sheet can no longer
    // sit on the painted cabinet the way top:52%/47% centre did
    docRest = { x: vw - 0.03 * vw - w, y: machine.y - MARGIN - h, w, h };
    if (docRest.y < 72) docRest.y = 72; // keep it below the HUD
    if (overlap(docRest, machine, MARGIN)) docRest.x = machine.x + machine.w + MARGIN;
  } else {
    // wide staging is unchanged (desk side, centre frame) unless a
    // narrow window would push the sheet onto the cabinet
    docRest = { x: vw / 2 - w / 2, y: (vw <= 640 ? 0.47 : 0.52) * vh - h / 2, w, h };
    if (overlap(docRest, machine, MARGIN)) docRest.x = machine.x + machine.w + MARGIN;
  }
  // the sheet feeds at 92% of the slot's width — never wider than the slot
  const feedScale = (slot.w * 0.92) / w;
  return { machine, slot, bin, docRest, feedScale, particleClip: bin, tall };
}

const GHLayout = { CABW, CABT, SLOT_F, BIN_F, computeLayout };
if (typeof window !== "undefined") window.GHLayout = GHLayout;
if (typeof module !== "undefined" && module.exports) module.exports = GHLayout;
