import {
  Skia,
  PaintStyle,
  StrokeCap,
  StrokeJoin,
  ClipOp,
  TileMode,
  type SkShader,
  type SkPath,
  type SkPicture,
  type SkColor,
} from "@shopify/react-native-skia";
import type { Palette } from "@/theme/palette";
import type { SceneFonts } from "../SceneFonts";
import { cubePose, frame, type Frame, type Plan } from "../measurements";
import type { LiquidId } from "../types";

type Artwork = {
  palette: Palette;
  paths: Record<string, SkPath>;
  shaders: Record<string, SkShader>;
  colors: Record<string, SkColor>;
  background?: SkPicture;
  bed?: SkPicture;
};
type Color = string | SkShader;
type Contents = () => void;
type Labels = Record<LiquidId, string>;
type Mode = "background" | "grounds" | "prepare" | "draw";

// Record a reusable set and a textured coffee bed. Discover the paths and shaders
// for each tool pose on JS before sharing the immutable drawing resources with the UI.
export function artwork(palette: Palette, plan: Plan, names: Labels, font: SceneFonts["label"]) {
  const resources: Artwork = { palette, paths: {}, shaders: {}, colors: {} };
  const record = (mode: Mode, t: number) => draw(resources, frame(plan, t), names, font, t, 0, mode);
  resources.background = record("background", 0);
  resources.bed = record("grounds", 0);
  record("prepare", 0.2);
  if (plan.v === "machine" && plan.a === "press") record("prepare", 0.47);
  record("prepare", 0.6);
  record("prepare", 1);
  return resources;
}

export function draw(
  resources: Artwork,
  m: Frame,
  names: Labels,
  font: SceneFonts["label"],
  t: number,
  idle: number,
  mode: Mode = "draw",
) {
  "worklet";
  const { palette, paths, shaders, colors } = resources;
  const sceneColors = palette.scene;
  const P = {
    ...sceneColors,
    bg: palette.bg,
    ink: palette.text,
    num: palette.number,
    wall: sceneColors.vessel,
    coffee: sceneColors.espresso,
    gold: sceneColors.syrup,
    wood: sceneColors.chocolate,
    brew: sceneColors.brewedCoffee,
    dust: sceneColors.grounds,
  };
  const dark = palette.text !== sceneColors.espresso;
  const building = mode !== "draw";
  const rec = Skia.PictureRecorder();
  const g = rec.beginRecording(mode === "grounds" ? Skia.XYWHRect(-2, -2, 4, 4) : Skia.XYWHRect(0, 0, 320, 240));
  const pen = Skia.Paint();
  pen.setAntiAlias(true);
  pen.setStrokeCap(StrokeCap.Round);
  pen.setStrokeJoin(StrokeJoin.Round);
  const { PI, sin, cos, sqrt, min, max, abs } = Math;
  const mix = (x: number, y: number, u: number) => x + (y - x) * u,
    clamp = (x: number) => min(1, max(0, x)),
    smooth = (x: number) => x * x * (3 - 2 * x);
  const ramp = (t: number, a: number, b: number) => smooth(clamp((t - a) / (b - a)));
  function rand(i: number) {
    let f = sin(45.272 * i + 5.29) * 56477;
    return f - Math.floor(f);
  }
  const stack: number[] = [];
  let opacity = 1;
  function save(x = 0, y = 0, angle = 0, s = 1, sy = s) {
    g.save();
    stack.push(opacity);
    if (x || y) g.translate(x, y);
    if (angle) g.rotate((angle * 180) / PI, 0, 0);
    if (s !== 1 || sy !== 1) g.scale(s, sy);
  }
  function end() {
    g.restore();
    opacity = stack.pop()!;
  }
  function alpha(k: number) {
    opacity *= clamp(k);
  }
  function color(c: string) {
    if (building && !colors[c]) colors[c] = Skia.Color(c);
    return colors[c];
  }
  if (building) Object.values(P).forEach(color);
  function grad(x: number, y: number, a: number, b: number, ...cs: string[]) {
    const id = [x, y, a, b, ...cs].join("/");
    if (building && !shaders[id])
      shaders[id] = Skia.Shader.MakeLinearGradient({ x, y }, { x: a, y: b }, cs.map(color), null, TileMode.Clamp);
    return shaders[id];
  }
  const X = (a: number, b: number, ...cs: string[]) => grad(a, 0, b, 0, ...cs),
    Y = (a: number, b: number, ...cs: string[]) => grad(0, a, 0, b, ...cs);
  function svg(d: string) {
    if (building && !paths[d]) paths[d] = Skia.Path.MakeFromSVGString(d)!;
    return paths[d];
  }
  function brush(c: Color, width = 0) {
    pen.setStyle(width ? PaintStyle.Stroke : PaintStyle.Fill);
    if (width) pen.setStrokeWidth(width);
    if (typeof c === "string") {
      const rgba = color(c);
      pen.setShader(null);
      pen.setColor(rgba);
      pen.setAlphaf(opacity * rgba[3]);
    } else {
      pen.setShader(c);
      pen.setAlphaf(opacity);
    }
    return pen;
  }
  function path(d: string, f: Color | null, c?: Color, w = 1) {
    const p = svg(d);
    if (f) g.drawPath(p, brush(f));
    if (c) g.drawPath(p, brush(c, w));
  }
  function line(d: string, c: Color, w = 1) {
    path(d, null, c, w);
  }
  function stroke(x: number, y: number, a: number, b: number, c: Color, w = 1) {
    g.drawLine(x, y, a, b, brush(c, w));
  }
  function box(x: number, y: number, width: number, height: number, r: number, f: Color | null, c?: Color, w = 1) {
    if (width <= 0 || height <= 0) return;
    const rect = Skia.RRectXY(Skia.XYWHRect(x, y, width, height), r, r);
    if (f) g.drawRRect(rect, brush(f));
    if (c) g.drawRRect(rect, brush(c, w));
  }
  function oval(x: number, y: number, rx: number, ry: number, f: Color | null, c?: Color, w = 1) {
    if (rx <= 0 || ry <= 0) return;
    const rect = Skia.XYWHRect(x - rx, y - ry, 2 * rx, 2 * ry);
    if (f) g.drawOval(rect, brush(f));
    if (c) g.drawOval(rect, brush(c, w));
  }
  function label(id: LiquidId, y: number, edge: number, anchor = y) {
    if (!font) return;
    const str = names[id],
      s = 10 / font.getSize(),
      w = font.getTextWidth(str) * s;
    save();
    alpha(0.87);
    box(6, y - 7, w + 10, 14, 6, P.bg);
    end();
    save(11, y + 3.4, 0, s);
    g.drawText(str, 0, 0, brush(P.ink), font);
    end();
    save();
    alpha(0.65);
    stroke(w + 16, y, edge - 14, y, P.num, 0.9);
    stroke(edge - 14, y, edge, anchor, P.num, 0.9);
    end();
    oval(edge, anchor, 2.3, 2.3, ink(id), P.ink, 0.55);
  }
  function shadow(x: number, y: number, w: number, h: number, k = 0.32) {
    if (building && !shaders.shadow)
      shaders.shadow = Skia.Shader.MakeRadialGradient(
        { x: 0, y: 0 },
        1,
        [color(shadowInk()), color(shadowInk() + "00")],
        null,
        TileMode.Clamp,
      );
    save(x, y, 0, w, h);
    alpha(k);
    oval(0, 0, 1, 1, shaders.shadow);
    end();
  }
  function ink(l: LiquidId) {
    return sceneColors[l];
  }
  function steel(a: number, b: number) {
    return X(a, b, P.brew, P.water, P.ice, P.foam, P.water, P.wall, P.water, P.ice, P.brew);
  }
  function brass(a: number, b: number) {
    return X(a, b, P.brew, P.gold, P.milk, P.crema, P.gold, P.wood);
  }
  function porcelain(r: number) {
    return X(-r, r, P.crema, P.milk, P.foam, P.milk, dark ? P.wood : P.wall, P.milk);
  }
  const shadowInk = () => (dark ? P.bg : P.coffee);
  function bean(x: number, y: number, a: number, s: number) {
    save(x, y, a, s);
    shadow(3, 4, 11, 6, 0.65);
    oval(0, 0, 7, 4.7, Y(-5, 5, P.crema, P.brew, shadowInk()));
    line("M-6 1C-2 -3 2 3 6 -1", shadowInk(), 1.35);
    line("M-5 1.7C-1 -2 2 3.7 6 0", P.crema, 0.6);
    line("M-4 -2Q-2 -3.6 0 -3.5", P.milk, 0.55);
    end();
  }
  function set() {
    box(0, 0, 320, 240, 0, Y(0, 240, P.bg, P.bg, P.wall));
    save();
    alpha(dark ? 0.46 : 0.34);
    path("M66 183V105A94 94 0 0 1 254 105V183Z", grad(90, 22, 246, 187, P.wall, P.bg, P.crema));
    end();
    save();
    alpha(0.3);
    line("M58 181V105A102 102 0 0 1 262 105V181", P.wall, 1.1);
    end();
    box(0, 182, 320, 58, 0, Y(182, 240, P.wall, P.bg));
    for (let i = 0; i < 55; i++) {
      save();
      alpha(0.09);
      oval(320 * rand(i), 183 + rand(i + 33) * 57, rand(i + 75) * 75, 0.4, i % 2 ? P.wood : P.milk);
      end();
    }
    save();
    alpha(dark ? 0.04 : 0.23);
    path("M0 231L62 182H117L48 240H0ZM63 240L133 182H151L82 240Z", P.milk);
    end();
    shadow(169, 211, 118, 22, 0.39);
    bean(43, 208, 0.45, 0.93);
    bean(32, 217, -0.58, 0.78);
    bean(54, 219, 1, 0.64);
    bean(275, 203, -0.32, 0.82);
    for (let j = 0; j < 15; j++) oval(39 + rand(j) * 35, 201 + rand(j + 22) * 16, 0.55, 0.4, P.dust);
  }
  function scale(x: number, a: number, b: number) {
    for (let i = 0; i <= 8; i++) {
      let y = mix(b, a, i / 8);
      save();
      alpha(i % 2 ? 0.52 : 0.94);
      line("M" + (x - (i % 2 ? 4 : 8)) + " " + y + "H" + x, P.ink, i % 2 ? 0.9 : 1.3);
      end();
    }
  }
  function steam(x: number, y: number, t: number, k = 1) {
    for (let i = 0; i < 3; i++) {
      let u = (t * 0.46 + i / 3) % 1;
      save(x + (i - 1) * 15 + 2 * sin(6 * u), y - 18 * u, 0, 0.8, 1 + u * 0.47);
      alpha(0.54 * k * sin(PI * u));
      line("M0 0 C-14 -15 14 -21 0 -38", dark ? P.milk : P.brew, 2.1);
      end();
    }
  }
  function drip(x: number, y: number, b: number, r: number, c: Color) {
    if (r < 0.02 || b <= y) return;
    save(x, y);
    let h = b - y;
    save(0, 0, 0, r, h);
    path("M-1 0Q-.58 .5 -.72 1H.72Q.58 .5 1 0Z", c);
    end();
    save();
    alpha(0.48);
    box(-r * 0.48, 0, r * 0.27, h, 1, P.foam);
    end();
    oval(0, h, 1.64 * r, 0.58 * r, c);
    end();
  }
  function cup(x: number, y: number, s: number, content: Contents) {
    save(x, y, 0, s);
    oval(54, 24, 19, 16, null, porcelain(72), 9);
    line("M57 6Q75 4 76 23", P.milk, 1.2);
    box(-27, 60, 54, 7, 3, porcelain(27));
    path("M-55 0Q-52 56 -27 62Q0 69 27 62Q52 56 55 0Z", porcelain(55), P.crema, 1);
    oval(0, 0, 55, 10, porcelain(55), P.milk, 1.4);
    let inner = svg("M-49 0C-49 -10 49 -10 49 0Q46 48 24 56Q0 64 -24 56Q-46 48 -49 0");
    g.drawPath(inner, brush(Y(-7, 60, P.wall, P.milk, P.wall)));
    save();
    g.clipPath(inner, ClipOp.Intersect, true);
    content();
    save();
    alpha(0.19);
    box(-50, -9, 100, 72, 0, X(-50, 50, shadowInk(), P.foam, P.milk + "00", P.milk + "00", shadowInk()));
    end();
    end();
    line("M-55 1Q0 20 55 1", P.milk, 2);
    line("M-54 5Q0 24 54 5", brass(-54, 54), 1.8);
    save();
    alpha(0.7);
    line("M-44 12Q-42 32 -33 41", P.foam, 2.5);
    end();
    end();
  }
  function saucer() {
    shadow(162, 212, 92, 13, 0.67);
    oval(160, 207, 76, 11, X(84, 236, P.crema, P.foam, P.wall, P.crema));
    oval(160, 204, 76, 11, P.milk, P.crema, 1);
    oval(160, 204, 66, 8, null, P.gold, 0.7);
    shadow(161, 204, 58, 9, 0.6);
  }
  function handle(x: number, y: number) {
    save(x, y);
    box(0, -8, 39, 16, 4, Y(-8, 8, P.water, P.milk, P.brew));
    box(27, -12, 76, 24, 10, Y(-12, 12, P.wood, P.crema, P.wood, shadowInk()));
    box(27, -12, 7, 24, 1, brass(27, 34));
    save();
    alpha(0.65);
    line("M40 -5q23 3 54 0M41 4q34 -2 51 0", P.wood, 0.75);
    end();
    end();
  }
  function basket(x: number, y: number, s: number, fill: number) {
    save(x, y, 0, s);
    handle(43, 10);
    path("M-29 24L-19 47Q0 55 19 47L29 24Z", steel(-29, 29));
    path("M-57 0L-49 28Q0 48 49 28L57 0Z", steel(-57, 57));
    box(-60, -2, 120, 9, 3, steel(-60, 60));
    oval(0, 0, 60, 12, steel(-60, 60), P.milk, 0.9);
    oval(0, 0, 53, 9, shadowInk());
    if (fill) bed(0, 0, 51 * sqrt(fill), 7);
    end();
  }
  function pitcher() {
    line("M39 10Q77 -1 65 46Q61 68 48 69", steel(39, 70), 10);
    path("M-62 -8L-38 0H40L53 94Q54 108 0 109Q-54 108 -53 94L-41 11Z", steel(-52, 52), P.water, 0.85);
    oval(0, 0, 40, 8, steel(-40, 40), P.milk, 1.4);
    oval(0, 0, 36, 5, shadowInk());
  }

  function clip(d: string, fn: Contents) {
    save();
    g.clipPath(svg(d), ClipOp.Intersect, true);
    fn();
    end();
  }
  function bed(x: number, y: number, w: number, h: number) {
    save(x, y, 0, w, h);
    if (resources.bed) {
      g.drawPicture(resources.bed);
      end();
      return;
    }
    oval(0, 0, 1, 1, Y(-1, 1, P.crema, P.dust, shadowInk()));
    for (let i = 0; i < 100; i++) {
      let a = i * 2.4,
        r = sqrt(rand(i));
      oval(cos(a) * r, sin(a) * r, 0.023, 0.13, [P.crema, P.wood, P.coffee][i % 3]);
    }
    end();
  }
  function screw(x: number, y: number) {
    oval(x, y, 4, 4, steel(x - 4, x + 4), P.wood, 0.75);
    line("M" + (x - 2) + " " + (y + 2) + "l4 -4", P.wood, 1);
  }
  function wood(a: number, b: number) {
    return X(a, b, P.wood, P.crema, P.gold, P.brew, P.wood, shadowInk(), P.crema);
  }
  function grip(d: string, w = 10) {
    line(d, shadowInk(), w + 3);
    line(d, Y(78, 183, P.crema, P.wood, shadowInk(), P.wood), w);
    save();
    alpha(0.48);
    g.translate(-1, -2);
    line(d, P.crema, 1.3);
    end();
  }
  function glassShell(d: string, x: number, w: number, y: number, b: number, content: Contents) {
    save();
    alpha(0.5);
    path(d, X(x - w, x + w, P.water, P.foam, P.ice, P.water + "55", P.milk, P.water));
    end();
    clip(d, content);
    save();
    alpha(0.32);
    path(d, X(x - w, x + w, P.water, P.foam, P.ice + "00", P.ice + "00", P.water, P.foam), P.foam, 3);
    end();
    line(d, P.water, 1.1);
    clip(d, () => {
      save();
      alpha(0.55);
      path("M" + (x - w + 7) + " " + y + "h8l5 " + (b - y - 8) + "h-4Z", P.foam);
      line("M" + (x + w - 8) + " " + (y + 8) + "l-4 " + (b - y - 22), P.ice, 1.7);
      end();
    });
  }
  function lip(x: number, y: number, w: number) {
    oval(x, y, w, 6, null, P.water, 2.5);
    oval(x, y - 1, w, 6, null, P.foam, 1.3);
    line("M" + (x - w + 4) + " " + (y + 2) + "q12 4 31 3", P.foam, 2);
  }
  function tumbler(C: Contents) {
    shadow(160, 207, 54, 8, 0.6);
    oval(160, 205, 38, 6, steel(122, 198));
    glassShell("M111 79Q160 68 209 79L198 201Q197 211 160 211Q123 211 122 201Z", 160, 49, 79, 205, C);
    for (let i = -3; i <= 3; i++) {
      save(160 + 10 * i, 203 - i * i * 0.34, i * 0.035);
      alpha(0.4);
      box(-3, -42, 6, 46, 3, X(-3, 3, P.foam, P.ice + "00", P.water));
      end();
    }
    oval(160, 201, 36, 5, null, P.ice, 2);
    lip(160, 79, 49);
  }
  function carafe(C: Contents) {
    grip("M194 146Q246 134 224 177L205 187", 7);
    glassShell("M123 140L113 134L131 138H193Q220 179 201 195Q160 207 119 195Q100 179 123 140Z", 160, 49, 140, 195, C);
    lip(160, 140, 36);
    box(118, 193, 84, 7, 3, steel(118, 202));
    box(121, 200, 78, 4, 2, P.wood);
  }
  function cone(chem: boolean, C: Contents) {
    const d = chem ? "M94 65L141 126H179L226 65Z" : "M95 65L143 122H177L225 65Z";
    if (!chem) {
      line("M209 79Q263 71 212 105L192 111", porcelain(235), 8);
    }
    path(d, chem ? steel(95, 225) : X(95, 225, P.crema, P.milk, P.foam, P.wall, P.crema), P.water);
    for (let i = -5; i <= 5; i++) {
      save();
      alpha(0.55);
      line("M" + (160 + i * 12) + " 66Q" + (148 + 8 * i) + " 99 " + (160 + i * 3) + " 121", i % 2 ? P.wall : P.foam, 2);
      end();
    }
    oval(160, 65, 65, 8, P.milk, P.crema, 1.3);
    path("M102 64L122 55L211 61L218 64L171 115H149Z", Y(55, 116, P.foam, P.wall, P.milk), P.wall);
    clip("M104 63H216L172 115H148Z", C);
    line("M95 65Q160 81 225 65", P.foam, 2);
    if (!chem) {
      box(109, 120, 102, 7, 3, porcelain(215));
      oval(160, 126, 50, 3, P.wall);
      box(147, 126, 26, 5, 2, steel(147, 173));
    }
  }
  function chemex(C: Contents, F: Contents) {
    glassShell(
      "M143 113H177C176 147 229 161 218 194Q216 208 160 208Q104 208 102 194C91 161 144 147 143 113Z",
      160,
      58,
      110,
      201,
      C,
    );
    line("M112 194Q160 210 208 194", P.ice, 2);
    cone(true, F);
    path("M125 108Q160 116 195 108Q178 126 195 142Q160 150 125 142Q142 126 125 108", wood(125, 195), P.wood);
    for (let j = 0; j < 7; j++) line("M" + (130 + 9 * j) + " 113q" + (6 - j * 2) + " 14 0 28", P.wood + "66", 0.8);
    for (let j = 0; j < 3; j++) line("M134 " + (121 + j * 3) + "q26 6 52 0", j === 1 ? P.crema : P.coffee, 2.8);
    line("M180 126Q200 120 203 151L197 161M181 126L193 164", P.brew, 2);
    oval(183, 126, 6, 6, brass(177, 189));
    oval(196, 158, 6, 9, wood(190, 202));
  }
  function french(C: Contents, lid: number, press: number) {
    grip("M202 92Q256 74 227 167L205 179", 11);
    glassShell("M112 77L98 70L119 77H208V192Q208 204 160 204Q112 204 112 192Z", 160, 48, 77, 198, C);
    lip(160, 77, 48);
    for (let y of [88, 179]) {
      box(109, y, 102, 10, 2, brass(109, 211));
      screw(205, y + 5);
    }
    for (let x of [112, 201]) box(x, 89, 6, 108, 2, brass(x, x + 6));
    box(106, 194, 108, 11, 4, steel(106, 214));
    for (let x of [112, 194]) box(x, 204, 14, 5, 2, P.wood);
    if (lid > 0) {
      save(160, 76 - 14 * (1 - lid));
      alpha(lid);
      path("M-53 0Q-43 -32 0 -25Q43 -32 53 0Z", steel(-53, 53));
      box(-54, -3, 108, 7, 3, brass(-54, 54));
      end();
      let y = 95 + 93 * press;
      box(157, 28 + 21 * press, 6, y - 28 - 21 * press, 2, steel(157, 163));
      oval(160, 24 + 21 * press, 14, 10, wood(146, 174));
      oval(160, y, 41, 6, steel(119, 201), P.wood);
      for (let j = -8; j <= 8; j++) box(159 + j * 4.5, y - 2, 2, 5, 1, P.wood);
    }
  }
  function aero(C: Contents, t: number) {
    save(160, 150, 0, 0.84);
    cup(0, 0, 1, () => {
      if (t > 0) {
        box(-50, 60 - 43 * t, 100, 43 * t, 0, P.brew);
        oval(0, 60 - 43 * t, 46, 6, P.crema);
      }
    });
    end();
    glassShell("M126 68H194V149H126Z", 160, 34, 68, 149, C);
    for (let x of [124, 189]) box(x, 66, 7, 83, 2, steel(x, x + 7));
    box(116, 64, 88, 7, 3, steel(116, 204));
    box(110, 145, 100, 6, 2, P.coffee);
    box(126, 151, 68, 8, 2, steel(126, 194));
    for (let i = 0; i < 13; i++) box(129 + i * 4.8, 152, 2, 6, 1, P.wood);
    for (let i = 0; i < 4; i++) {
      oval(181, 80 + 17 * i, 6, 6, P.wood, P.crema);
      line("M178 " + (80 + 17 * i) + "h6", P.milk, 1);
    }
    if (t >= 0) {
      let y = 80 + 59 * t;
      box(135, y - 65, 50, 65, 2, X(135, 185, P.wood, P.water, P.ice, P.water, P.coffee));
      box(132, y - 6, 56, 9, 3, P.coffee);
      box(122, y - 70, 76, 8, 3, brass(122, 198));
      if (t > 0 && t < 1) drip(160, 159, 200 - 35 * t, 2 * sin(PI * t), P.brew);
    }
  }

  function stove(t: number) {
    shadow(160, 210, 84, 10, 0.65);
    box(85, 199, 150, 17, 7, steel(85, 235));
    oval(160, 199, 70, 8, P.coffee);
    for (let i = -7; i <= 7; i++) {
      save(160 + 8 * i, 202, 0, 1, 0.6 + 0.4 * sin(t * 9 + i) ** 2);
      path("M-5 0Q-8 -7 1 -19Q0 -11 5 -8Q9 1 -5 0", Y(-18, 0, P.gold, P.ice, P.water));
      end();
    }
  }
  function pot(C: Contents) {
    for (let side of [-1, 1]) {
      save(160, 128, 0, side, 1);
      grip("M67 0Q112 -22 99 1L67 19", 8);
      end();
    }
    path("M84 116H236V178Q236 203 209 203H111Q84 203 84 178Z", steel(84, 236), P.wood);
    oval(160, 116, 76, 10, steel(84, 236), P.ice, 2);
    let d = "M92 116C92 107 228 107 228 116V177Q228 192 210 192H110Q92 192 92 177Z";
    path(d, X(92, 228, P.wood, P.wall, P.water, P.brew));
    clip(d, C);
    line("M84 116Q160 136 236 116M95 190Q160 204 225 190", P.ice, 2);
    for (let x of [91, 229]) screw(x, 139);
  }
  function copper(a: number, b: number) {
    return X(a, b, P.wood, P.crema, P.gold, P.milk, P.crema, P.brew, P.wood, P.crema);
  }
  function cezve(C: Contents) {
    save(188, 122, -0.42);
    box(0, -5, 110, 10, 4, brass(0, 110));
    box(35, -8, 86, 16, 8, Y(-8, 8, P.wood, P.crema, P.wood, P.coffee));
    box(34, -9, 8, 18, 2, brass(34, 42));
    oval(110, 0, 4, 4, P.coffee, P.gold);
    end();
    let d = "M100 98L127 104H198Q181 123 211 180Q223 204 160 204Q97 204 109 180Q135 119 100 98";
    path(d, copper(108, 212), P.wood);
    oval(160, 104, 38, 6, P.brew, P.gold, 2);
    clip(d, () => {
      for (let i = 0; i < 15; i++)
        for (let j = 0; j < 6; j++) {
          save();
          alpha(0.22);
          oval(110 + 7 * i, 151 + j * 8 + (i % 2) * 4, 3, 4, Y(150 + j * 8, 158 + j * 8, P.wood, P.milk));
          end();
        }
    });
    let a = "M130 104H190Q179 121 202 179Q213 194 160 194Q107 194 118 179Q141 121 130 104";
    path(a, X(120, 202, P.wood, P.wall, P.brew));
    clip(a, C);
    line("M120 107Q160 115 198 105M111 190Q160 204 209 190", P.gold, 2);
    screw(195, 119);
  }
  function facets(y: number, h: number, top: number, bottom: number, twist = 0) {
    save(160, y);
    let stops = [-1, -0.7, -0.18, 0.39, 0.82, 1];
    for (let i = 0; i < 5; i++) {
      let a = stops[i],
        b = stops[i + 1],
        l = a * top,
        r = b * top;
      path(
        "M" + l + " 0H" + r + "L" + b * bottom + " " + h + "H" + a * bottom + "Z",
        grad(
          l,
          0,
          r + twist,
          h,
          ...[
            [P.brew, P.water],
            [P.ice, P.foam],
            [P.water, P.ice],
            [P.wood, P.water],
            [P.ice, P.water],
          ][i],
        ),
        P.ice,
        0.65,
      );
    }
    end();
  }
  function moka(C: Contents, top: boolean, t: number) {
    facets(131, 69, 40, 58);
    box(102, 197, 116, 6, 2, steel(102, 218));
    let d = "M126 135H194L207 192Q160 202 113 192Z";
    path(d, P.wall);
    clip(d, C);
    screw(199, 149);
    box(117, 127, 86, 8, 2, steel(117, 203));
    if (top) {
      save(160, 0, 0, 0.88 + 0.12 * t, 1);
      g.translate(-160, -29 * (1 - t));
      save(160, 0, 0, 0.46 + 0.54 * t, 1);
      grip("M49 56Q107 42 83 84L70 111", 11);
      end();
      path("M112 61L79 43L120 111", steel(79, 114));
      facets(54, 73, 57, 39, 9);
      box(118, 123, 84, 5, 2, P.wood);
      path("M99 54L160 35L221 54Z", steel(99, 221), P.water);
      box(149, 31, 22, 12, 4, wood(149, 171));
      box(99, 52, 122, 4, 2, brass(99, 221));
      end();
    }
  }
  function blender(C: Contents, t: number, closed: boolean) {
    box(103, 164, 114, 45, 12, steel(103, 217));
    box(109, 170, 102, 33, 10, Y(170, 203, P.wood, shadowInk()));
    oval(160, 186, 14, 14, brass(146, 174));
    oval(160, 186, 10, 10, steel(150, 170));
    save(160, 186, -1 + 2 * t);
    box(-1, -10, 2, 7, 1, P.coffee);
    end();
    for (let i = 0; i < 6; i++) oval(119 + i * 6 + (i > 2 ? 52 : 0), 186, 2, 2, i < 6 * t ? P.ice : P.water);
    grip("M204 79Q263 61 216 137L198 147", 9);
    glassShell("M106 68L93 59L120 66H215L199 159Q197 169 160 169Q123 169 121 159Z", 160, 54, 68, 165, C);
    lip(160, 67, 54);
    box(118, 160, 84, 9, 2, steel(118, 202));
    save(160, 154, 0, 1, 0.28);
    g.rotate((t * 42 * 180) / PI, 0, 0);
    for (let i = 0; i < 4; i++) {
      g.rotate(90, 0, 0);
      path("M-3 0L22 -10L32 -6L4 5Z", steel(0, 30), P.water);
    }
    end();
    oval(160, 154, 7, 5, steel(153, 167));
    if (closed) {
      box(101, 54, 118, 17, 6, Y(54, 71, P.water, P.coffee));
      box(138, 45, 44, 10, 3, steel(138, 182));
    }
  }
  function shaker(C: Contents, closed: boolean) {
    let d = "M104 77H216L199 200Q198 211 160 211Q122 211 121 200Z";
    path(d, steel(104, 216), P.water);
    oval(160, 76, 56, 7, P.coffee, P.foam, 2);
    clip("M113 76H207L191 195Q160 206 129 195Z", C);
    line("M107 82Q160 93 213 82M123 197Q160 211 197 197", P.ice, 2);
    if (closed) {
      path("M103 77Q103 56 139 45H181Q217 56 217 77Z", steel(103, 217));
      box(101, 74, 118, 7, 2, brass(101, 219));
      box(136, 28, 48, 21, 5, steel(136, 184));
      oval(160, 29, 23, 4, P.ice);
    }
  }
  function dripper(C: Contents, F: Contents, closed: boolean) {
    box(78, 61, 44, 148, 11, steel(78, 122));
    box(76, 199, 169, 14, 6, steel(76, 245));
    box(86, 87, 19, 72, 8, P.wood);
    for (let i = 0; i < 6; i++) box(90, 95 + i * 10, 11, 3, 1, i < 2 ? P.wall : P.water);
    carafe(C);
    path("M95 67H225L203 123H117Z", steel(95, 225), P.water);
    oval(160, 66, 65, 9, P.milk, P.gold);
    path("M105 67H215L194 116H126Z", Y(67, 116, P.wall, P.foam, P.wall));
    for (let j = -5; j <= 5; j++) line("M" + (160 + j * 10) + " 68L" + (160 + j * 6) + " 114", P.crema, 0.8);
    clip("M105 63H215L194 116H126Z", F);
    box(114, 116, 92, 10, 3, brass(114, 206));
    box(151, 126, 18, 5, 2, steel(151, 169));
    if (closed) {
      box(78, 39, 150, 31, 9, Y(39, 70, P.water, shadowInk()));
      box(88, 45, 37, 17, 4, P.coffee);
      oval(106, 53, 6, 6, P.water);
      oval(106, 53, 3, 3, P.ice);
      oval(206, 54, 7, 7, brass(199, 213));
    }
  }

  function scoop(t: number, y: number, x = 151, small = false) {
    const u = ramp(t, 0, 0.12) - ramp(t, 0.77, 0.97),
      s = small ? 0.68 : 0.96;
    save(x + 14 * (1 - u), small ? 38 : 58, 0.04 - 0.39 * u, s);
    alpha(u);
    box(42, 4, 94, 10, 4, Y(4, 14, P.crema, P.wood, shadowInk()));
    box(58, 4, 6, 10, 2, brass(58, 64));
    path("M0 0Q9 34 56 11L56 0Z", steel(0, 56));
    oval(28, 0, 28, 8, P.dust, P.milk, 1.6);
    if (t < 0.76) bed(28, 0, 26, 6 * (1 - ramp(t, 0.1, 0.76)));
    end();
    for (let i = 0; i < 260; i++) {
      let f = (t - 0.12 - (0.64 * i) / 259) / 0.18;
      if (f < 0 || f >= 1 || t >= 0.94) continue;
      oval(
        x + (rand(i + 4) - 0.5) * (8 + f * 16) + 8 * f,
        mix(small ? 40 : 60, y, f * f),
        0.6 + rand(i + 7),
        0.72 + f,
        [P.dust, P.brew, P.wood][i % 3],
      );
    }
  }
  function tamp(t: number) {
    let fill = clamp((t / 0.43 - 0.3) / 0.64),
      flat = ramp(t, 0.4, 0.55),
      press = ramp(t, 0.55, 0.73),
      lift = ramp(t, 0.8, 1);
    box(80, 183, 161, 28, 9, Y(183, 211, P.brew, shadowInk()));
    box(80, 181, 161, 17, 8, X(80, 241, P.wood, P.brew, P.wood));
    shadow(152, 189, 63, 9, 0.78);
    basket(151, 138, 1, fill);
    if (t < 0.43) scoop(t / 0.43, 136, 142);
    if (t > 0.4 && t < 0.55) {
      save(90 + 120 * flat, 132, -0.15);
      alpha(sin(PI * flat));
      box(-3, -44, 6, 50, 2, steel(-3, 3));
      end();
    }
    if (t > 0.55 && t < 1) {
      // Bring the solid tamper in from the side. The basket stays fixed.
      const reach = ramp(t, 0.55, 0.65) - ramp(t, 0.9, 1);
      const y = 96 + 41 * press - 41 * lift;
      save(151 + 95 * (1 - reach), y, 0, reach);
      path(
        "M-23 -17C-9 -43 -34 -46 -26 -76C-20 -95 20 -95 26 -76C34 -46 9 -43 23 -17Z",
        X(-28, 28, P.wood, P.crema, P.brew, shadowInk(), P.wood),
      );
      line("M-17 -76Q-22 -63 -15 -54", P.crema, 2);
      box(-24, -26, 48, 11, 5, brass(-24, 24));
      box(-50, -16, 100, 16, 4, steel(-50, 50));
      oval(0, -16, 50, 7, steel(-50, 50));
      oval(0, -18, 23, 4, brass(-23, 23));
      end();
    }
    if (fill > 0.12) label("grounds", 126, 110, 138);
    scale(81, 138, 183);
  }
  function machine(t: number, sec: number, C: Contents) {
    let a = ramp(t, 0.02, 0.09) - ramp(t, 0.84, 0.94);
    const green = Y(14, 80, P.ice, P.water, P.water, P.brew);
    box(83, 19, 154, 190, 15, steel(83, 237));
    box(92, 48, 136, 148, 9, Y(48, 196, shadowInk(), P.wood, shadowInk()));
    box(71, 12, 178, 55, 14, green);
    box(76, 58, 168, 5, 2, brass(76, 244));
    line("M80 22Q82 16 94 16H230", P.ice, 1.2);
    oval(160, 35, 18, 18, brass(142, 178));
    oval(160, 35, 15, 15, P.milk);
    for (let i = -4; i <= 4; i++) {
      save(160, 35, 0.51 * i);
      box(-0.6, -13, 1.2, 3, 0.5, P.wood);
      end();
    }
    save(160, 35, -1.7 + 2.64 * a + 0.03 * sin(sec * 8) * a);
    box(-0.95, -11, 1.9, 14, 0.8, P.wood);
    oval(0, 0, 2, 2, P.coffee);
    end();
    for (let x of [107, 213]) {
      oval(x, 35, 10, 10, steel(x - 10, x + 10));
      oval(x, 35, 7, 7, shadowInk());
      oval(x, 35, 3.2, 3.2, x === 107 ? P.crema : P.ice);
    }
    box(78, 188, 164, 25, 7, steel(78, 242));
    box(78, 184, 164, 15, 5, shadowInk());
    for (let i = -9; i <= 9; i++) box(159 + i * 8, 186, 2.3, 10, 1, P.water);
    shadow(160, 193, 62, 7, 0.77);
    basket(160, 66, 0.64, 0);
    box(122, 64, 76, 7, 2, steel(122, 198));
    box(146, 93, 28, 6, 2, steel(146, 174));

    cup(160, 132, 0.9, () => {
      save();
      g.scale(1 / 0.9, 1 / 0.9);
      g.translate(-160, -132);
      C();
      end();
    });
    for (let dx of [-10, 10]) box(156 + dx, 96, 8, 7, 2, brass(156 + dx, 164 + dx));
  }
  function jug(x: number, y: number, t: number, milk: boolean) {
    let a = ramp(t, 0, 0.11) - ramp(t, 0.76, 0.98);
    save(x, y, 0.26 * (1 - a), milk && y < 50 ? 0.54 : 0.65);
    alpha(a);
    if (m.p.liquid === "espresso") {
      save(0, 0, -0.88, 0.76);
      g.translate(34, 0);
      path("M-34 0L-24 48Q0 54 24 48L34 0Z", porcelain(34), P.crema);
      oval(0, 0, 34, 6, P.milk, P.crema, 1);
      oval(0, 0, 30, 4, P.coffee, P.gold);
      line("M32 7Q61 4 48 26Q41 34 28 31", P.milk, 6);
      end();
    } else if (milk) {
      save(0, 0, -0.86, 0.72);
      g.translate(62, 8);
      pitcher();
      end();
    } else {
      grip("M80 -30Q134 -52 117 5L92 9", 8);
      path("M0 0Q11 -9 22 8Q33 24 44 5L57 4Q31 43 14 14Q8 1 0 5Z", steel(0, 50), P.water);
      path("M38 13Q36 -12 59 -31L91 -31Q108 -10 110 16Q90 28 38 13", steel(38, 110), P.water);
      oval(75, -31, 19, 4, brass(56, 94));
      oval(75, -37, 7, 5, wood(68, 82));
      line("M45 11Q78 21 107 15", P.ice, 2);
      oval(3, 2, 5, 2, P.brew);
    }
    end();
  }
  function stream(t: number, x: number, y: number, b: number, r: number, color: Color, delay = 0.12) {
    let head = clamp((t - 0.12) / delay),
      tail = clamp((t - 0.76) / delay);
    if (head <= 0 || tail >= 1 || t >= 0.76 + delay) return;
    let endY = mix(y, b, head * head),
      start = mix(y, b, tail * tail);
    if (color === P.milk) drip(x, start, endY, r + 1, P.crema + "99");
    drip(x, start, endY, r * (0.95 + 0.05 * sin(36 * t)), color);
    if (head === 1) {
      save(x, b);
      alpha(0.6);
      oval(0, 0, 7 + 3 * sin(44 * t), 2, null, color, 1.3);
      end();
    }
  }
  function whisk(x: number, y: number, t: number, wire: boolean) {
    let m = ramp(t, 0, 0.15) - ramp(t, 0.79, 1),
      a = 32 * t;
    save(x + sin(a) * 16 * m, y - 12 * (1 - m) + 4 * cos(a), 0.14 + sin(a) * 0.21, 0.84);
    alpha(m);
    if (wire) {
      for (let i = 0; i < 4; i++) {
        save(0, 0, 0, max(0.13, abs(cos(i * 0.81 + 51 * t))), 1);
        let d = "M0 -48C34 -28 17 0 0 0C-17 0 -34 -28 0 -48";
        line(d, P.wood, 2.4);
        line(d, P.ice, 1.25);
        end();
      }
      box(-4, -73, 8, 27, 3, steel(-4, 4));
      box(-10, -136, 20, 74, 8, wood(-10, 10));
      box(-10, -76, 20, 12, 2, brass(-10, 10));
    } else {
      oval(0, -6, 8, 15, steel(-8, 8), P.wood);
      box(-2, -126, 4, 116, 2, steel(-2, 2));
      box(-5, -138, 10, 48, 4, wood(-5, 5));
      box(-5, -95, 10, 6, 2, brass(-5, 5));
    }
    end();
  }
  function wand(t: number, y: number) {
    let a = ramp(t, 0, 0.22) - ramp(t, 0.78, 1);
    save(177 + 18 * (1 - a), y + 14 - 16 * (1 - a), 0.2 + 0.04 * sin(t * 21));
    alpha(a);
    box(-5, -102, 10, 102, 4, steel(-5, 5));
    box(-7, -8, 14, 12, 4, steel(-7, 7));
    box(-9, -87, 18, 29, 5, shadowInk());
    for (let j = 0; j < 4; j++) box(-9, -82 + 6 * j, 18, 1, 0, P.wood);
    end();
  }
  function squeeze(t: number, y: number) {
    let a = ramp(t, 0, 0.15) - ramp(t, 0.76, 0.96),
      k = sin(PI * clamp((t - 0.12) / 0.64) * 3) ** 2;
    save(160, 53, 0, 1 + 0.14 * k, 1 - 0.38 * k);
    alpha(a);
    path("M-37 0C-34 -47 34 -47 37 0Z", Y(-33, 0, P.milk, P.lemonade, P.gold), P.crema);
    oval(0, 0, 37, 11, P.milk, P.gold, 2);
    for (let i = 0; i < 9; i++) {
      save(0, 0, 0, 1, 0.25);
      g.rotate(i * 40, 0, 0);
      path("M4 0L27 -10Q38 0 27 10Z", Y(-8, 8, P.milk, P.lemonade));
      end();
    }
    for (let i of [-1, 1]) {
      save(0, 0, 0, i, 1);
      box(30 - 5 * k, -24, 9, 23, 4, steel(25, 39));
      box(36 - 5 * k, -15, 46, 6, 3, wood(33, 82));
      end();
    }
    end();
    stream(t, 160, 56, y, 1 + 2 * k, ink("lemonade"));
  }
  function cube(x: number, y: number, r: number, a: number) {
    save(x, y, a, r / 14);
    shadow(1, 11, 17, 6, 0.33);
    let d = "M-13 -9L-5 -15L12 -12L15 7L8 14L-12 11Z";
    path(d, grad(-10, -12, 12, 15, P.foam, P.ice + "DD", P.water, P.ice), P.foam, 1);
    path("M-13 -9L5 -6L12 -12L-5 -15Z", P.foam + "AA");
    path("M5 -6L12 -12L15 7L8 14Z", P.water + "99");
    line("M-12 -9L5 -6L8 13M6 -6L12 -12M-10 6L-11 -5L-3 -4", P.foam, 1.2);
    oval(-4, 2, 2, 2, null, P.foam, 0.9);
    oval(-1, 5, 0.9, 0.9, P.foam);
    end();
  }
  function ice(t: number, surface: number, b: number, wet: boolean) {
    for (let i = 0; i < 6; i++) {
      let { x, y, angle, at, u, bounce } = cubePose(i, t, surface, b);
      if (u < 0) continue;
      cube(x, y, 12.5, angle);
      if (wet && u >= 1 && bounce < 0.64 && at >= surface - 16) {
        let q = bounce / 0.64;
        save(x, surface);
        alpha(1 - q);
        oval(0, 0, 5 + 19 * q, 2 + 4 * q, null, P.foam, 1);
        for (let j = -3; j <= 3; j++)
          oval(j * (3 + 7 * q), -sin(PI * q) * (15 + 19 * rand(j)), 1.5, 2.6, P.ice, P.water, 0.6);
        end();
      }
    }
  }

  function surface(y: number, w: number, t: number, c: Color) {
    save(160, y);
    alpha(0.63);
    for (let j = 0; j < 3; j++) {
      let u = (t * 4 + j / 3) % 1;
      save();
      alpha(1 - u);
      oval(0, 0, w * u, 6 * u, null, c, 1.3);
      end();
    }
    end();
  }
  function brewArt(y: number, t: number) {
    save(160, y, 0, ramp(t, 0.72, 0.97), 0.27 * ramp(t, 0.72, 0.97));
    oval(0, 0, 45, 23, P.foam);
    oval(0, 0, 38, 19, P.crema);
    path("M0 16C-50 -12 -9 -22 0 -9C9 -22 50 -12 0 16", P.foam);
    end();
  }
  function liquid(m: Frame, t: number, sec: number) {
    let { a, v, p, dry, top, b, w, layers, k, y, start } = m,
      h = b - y;
    if (h <= 0 || !layers.length) return;
    let c = ink(layers[0]),
      last = ink(layers[layers.length - 1]),
      mixing = ["stir", "whisk", "blend", "shake"].includes(a);
    let foam = layers.includes("foam") ? min(h * 0.24, 10) * (mixing || a === "froth" ? k : 1) : 0;
    let lower = start ? (b - top) * start : h / layers.length;
    if (a === "froth" || a === "extract" || a === "whisk" || a === "shake") lower = h - (a === "extract" ? h * 0.17 : foam);
    if (p.under && start) lower = (b - top) * start - foam;
    if (a === "pour" && m.filter && !m.coneMode) {
      c = P.brew;
      last = P.crema;
    }
    box(80, y, 160, h + 5, 0, c);
    if (layers.length > 1) {
      const mid = b - lower;
      // Üstteki sıvılar (köpük ayrı çizilir) aradaki yüksekliği eşit bölüşür; tek sıvıda eskisi gibi tek bant.
      const liquids = layers.slice(1).filter((l) => l !== "foam");
      const upper = liquids.length ? liquids : layers.slice(1);
      const second = ink(upper[0]);
      for (let i = 0; i < upper.length; i++) {
        const from = mid - (max(0, mid - y) * i) / upper.length;
        box(80, y, 160, max(0, from - y), 0, ink(upper[i]));
      }
      save(0, mid);
      box(80, -min(7, mid - y), 160, min(7, mid - y) + min(7, lower), 0, Y(-7, 7, second, c));
      end();
      if (a === "drizzle") box(80, y, 160, h, 0, Y(top, b, P.foam, P.coffee, P.milk, P.milk, P.gold));
    }
    if (mixing && m.result) {
      save();
      alpha(ramp(t, 0.14, 0.89));
      box(80, y, 160, h + 5, 0, ink(m.result));
      end();
      last = ink(m.result);
    }
    save();
    alpha(0.22);
    box(
      155 - w,
      y,
      w * 2 + 10,
      h + 5,
      0,
      X(155 - w, 165 + w, shadowInk(), P.foam, P.milk + "00", P.milk + "00", shadowInk()),
    );
    end();
    if (dry) {
      bed(160, y, min(w, 24 + h * 0.7), min(3, h * 0.45));
      return;
    }
    if (a === "extract") w = 27;
    if (v === "cup" && h < 16) w = 30;
    if (a === "steam" && v === "moka") w = 38;
    oval(160, y, w + 4, min(6, h * 0.29), last);
    if (a === "extract") {
      oval(160, y, w - 3, 1.6, P.brew);
      for (let i = 0; i < 14; i++) oval(136 + rand(i) * 48, y + rand(i + 9) * 2, 0.9, 0.55, P.crema);
    }
    if (foam > 0 && !mixing) {
      box(86, y, 148, foam, 0, P.foam);
      oval(160, y, w + 3, 4, P.foam);
      for (let j = 0; j < 44; j++)
        oval(
          160 + (rand(j) - 0.5) * w * 1.8,
          y - 2 + rand(j + 14) * (foam + 2),
          0.45 + rand(j + 4),
          0.72,
          j % 2 ? P.wall : P.milk,
        );
    }
    if ((mixing || a === "froth") && t < 0.96) {
      let u = ramp(t, 0, 0.17) - ramp(t, 0.78, 1);
      save();
      alpha(u * 0.6);
      for (let j = 0; j < 6; j++) {
        let z = y + 5 + (j * h) / 7;
        save(160, z, 0.11 * sin(31 * t + j), w / 40, cos(j + t * 29));
        line("M-40 0q40 12 80 0", j % 2 ? P.milk : P.crema, 1.8);
        end();
      }
      if (a === "blend") {
        save(160, y, 0, 1, (h - 9) / 40);
        path("M-35 0Q-3 0 0 40Q10 0 35 0", P.milk + "AA");
        end();
        for (let i = 0; i < 28; i++) {
          let q = (rand(i) + 2 * t) % 1;
          save(160 + sin(37 * t + i) * w * (0.3 + 0.6 * q), b - h * q, t * 18 + i, 1 - k * 0.9);
          box(-6, -5, 12, 10, 4, i % 2 ? ink(m.result) : P.foam);
          end();
        }
      }
      end();
      if (t < 1) surface(y, w, t, P.foam);
    }
    if (a === "steam") {
      for (let i = 0; i < 19; i++) {
        let u = (rand(i) + sec * 0.54) % 1;
        save();
        alpha(sin(PI * u) * 0.73);
        oval(160 + (rand(i + 33) - 0.5) * w * 1.7, b - u * h, 0.8 + 2 * u, 0.9 + 2 * u, null, P.milk, 1);
        end();
      }
    }
    if (v === "cup" && p.liquid === "milk") brewArt(y, t);
  }
  function overlay(m: Frame, t: number, sec: number) {
    let { a, v, b, y, top, p, layers, k, coneMode } = m;
    if (a === "press" && v === "machine") return;
    let x =
      (
        { machine: 69, pot: 77, dripper: 70, shaker: 87, blender: 87, cezve: 93, chemex: 87, v60: 90 } as Record<
          string,
          number
        >
      )[v] || 96;
    scale(x, top, b);
    if (m.hot && !p.cold && !p.base?.includes("ice") && !layers.includes("ice")) steam(150, y - 3, sec, ramp(t, 0, 0.38));
    let list = layers.slice();
    if (a === "drizzle") list = [...new Set(list)];
    if (a === "ice" || p.base?.includes("ice")) list.push("ice");
    if ((p.amount || a === "pour") && k <= 0) list = [];
    let low = b;
    list.forEach((l, i) => {
      let target = y + (b - y) * (1 - (i + 0.5) / list.length);
      if (a === "pour" && m.start && i === 0) target = b - ((b - top) * m.start) / 2;
      if (l === "foam" || l === "crema") target = y + 1;
      if (l === "ice") target = 143;
      let yy = min(low - 15, max(78, target));
      low = yy;
      label(l, yy, coneMode ? 150 : v === "aeropress" ? 140 : 136, target);
    });
  }
  function scene(sec: number) {
    let { a, v, p, b, y, top, k, dry, filter, coneMode } = m;
    let press = ramp(t, 0.1, 0.94),
      power = ramp(t, 0, 0.15) - ramp(t, 0.78, 0.99),
      spin = sin(31 * t) * power;
    const C = () => {
      if (!coneMode) liquid(m, t, sec);
      if (p.base?.includes("ice") && (a !== "blend" || t < 0.8)) {
        save();
        if (a === "blend") alpha(1 - ramp(t, 0.1, 0.8));
        ice(1, y, b, false);
        end();
      }
    };
    const F = () => {
      if (coneMode) liquid(m, t, sec);
      if (!dry) bed(160, 97 - (a === "bloom" ? 13 * k : 0), 31, 5 + 3 * k);
    };
    if (a === "steam") stove(sec);
    if (a === "press" && v === "machine") {
      tamp(t);
      overlay(m, t, sec);
      return;
    }
    if (v === "cup" && dry) {
      box(83, 182, 154, 33, 10, Y(182, 215, P.wood, shadowInk(), P.wood));
      box(83, 174, 154, 25, 10, Y(174, 199, P.water, P.wood));
      box(95, 171, 130, 19, 8, steel(95, 225));
      shadow(160, 182, 61, 10, 0.8);
      box(132, 194, 56, 18, 4, shadowInk(), P.water, 0.75);
      box(139, 201, 42, 3, 1, P.water);
      for (let x of [108, 212]) {
        oval(x, 202, 5, 5, null, P.ice, 0.7);
        line("M" + (x - 2) + " 202h4", P.ice, 1);
      }
      line("M108 200v4", P.ice, 1);
    } else if (v === "cup" || v === "demitasse") saucer();
    save();
    if (a === "shake") {
      g.translate(160 + spin * 30, 120 + sin(62 * t) * power * 9);
      g.rotate((0.38 * spin * 180) / PI, 0, 0);
      g.translate(-160, -120);
    }
    switch (v) {
      case "cup":
      case "demitasse": {
        let z = v === "cup" ? (dry ? 1 : 1.1) : 0.87;
        cup(160, top, z, () => {
          save();
          g.scale(1 / z, 1 / z);
          g.translate(-160, -top);
          C();
          end();
        });
        break;
      }
      case "machine":
        machine(t, sec, C);
        break;
      case "glass":
        tumbler(C);
        break;
      case "pitcher":
        save(160, 97);
        pitcher();
        end();
        clip("M128 98H192L204 188Q205 198 160 198Q115 198 116 188Z", () => {
          box(110, 97, 100, 105, 0, X(116, 204, P.wood, P.water, P.wall, P.water, P.wood));
          C();
        });
        line("M122 115L114 186Q113 195 132 198M197 114L205 174", P.ice, 1.4);
        break;
      case "pot":
        pot(C);
        break;
      case "cezve":
        cezve(C);
        break;
      case "frenchPress":
        french(C, a === "stir" ? ramp(t, 0.85, 1) : a === "pour" ? 0 : 1, a === "press" ? press : 0);
        break;
      case "aeropress":
        aero(C, a === "press" ? press : -1);
        break;
      case "moka":
        moka(C, a !== "pour", a === "press" ? press : 1);
        break;
      case "chemex":
        chemex(C, F);
        break;
      case "v60":
        carafe(C);
        cone(false, F);
        break;
      case "dripper":
        dripper(C, F, a === "timer");
        break;
      case "blender":
        blender(C, a === "blend" ? t : 0, a === "blend");
        break;
      case "shaker":
        shaker(C, a === "shake");
        break;
    }
    end();
    if (filter && !coneMode) {
      let drop = a === "timer" ? t : clamp((t - 0.24) / 0.64);
      if (drop > 0 && drop < 1) {
        let u = (drop * 12) % 1;
        oval(160, mix(131, y, u * u), 2, 3.4, P.brew);
        surface(y, 24, drop, P.crema);
      }
    }
    if (a === "extract") for (let dx of [-10, 10]) stream(t, 160 + dx, 103, y, 2.3, Y(103, 186, P.brew, P.crema, P.gold));
    if (a === "pour" || a === "bloom") {
      if (dry) scoop(t, y, 151, top < 90);
      else {
        let x = 160 + (filter ? sin(t * 21) * 17 : sin(t * 18) * 4),
          milk = p.liquid === "milk" || p.liquid === "espresso" || p.liquid === "brewedCoffee";
        let from = filter ? 34 : top < 95 ? 45 : 62;
        jug(x, from, t, milk);
        stream(t, x, from, filter && !coneMode ? 96 : y, 3.7, ink(p.liquid || "water"));
        if (p.liquid === "tea") {
          line("M128 82Q160 126 192 82H233", steel(128, 233), 3);
          oval(160, 82, 32, 4, null, P.water, 2);
          for (let j = -2; j <= 2; j++) line("M" + (160 + j * 9) + " 83l" + -j * 6 + " 18", P.water, 0.8);
        }
      }
    }
    if (a === "froth") wand(t, y);
    if (a === "squeeze") squeeze(t, y);
    if (a === "stir" || a === "whisk") whisk(160, min(b - 6, max(144, y + 27)), t, a === "whisk");
    if (a === "ice") ice(t, y, b, m.base.length > 0);
    if (a === "steam" && v === "moka") {
      clip("M111 59H209L193 119H127Z", () => {
        let z = 119 - 34 * press;
        box(110, z, 100, 42, 0, Y(85, 120, P.crema, P.brew));
        oval(160, z, 43, 4, P.crema);
        box(154, 74, 12, 46, 3, steel(154, 166));
        if (t < 1)
          for (let dir of [-1, 1]) {
            save(160, 75, 0, dir, 1);
            stroke(0, 0, 17, z - 75, P.brew, 3);
            end();
          }
      });
    }
    if (a === "drizzle") {
      let fx = (u: number) => 160 + 34 * sin(24 * u),
        fy = (u: number) => y - 4 + 9 * u;
      for (let j = 1; j <= 48 * k; j++) stroke(fx((j - 1) / 48), fy((j - 1) / 48), fx(j / 48), fy(j / 48), P.gold, 2.4);
      let x = fx(k);
      save(x, 73);
      alpha(power);
      box(-12, -57, 24, 46, 7, brass(-12, 12));
      box(-10, -17, 20, 8, 2, P.wood);
      path("M-6 -9H6L1 0H-1Z", P.brew);
      end();
      stream(t, x, 73, fy(k), 1.3, P.gold);
    }
    if (a === "timer" && v === "glass" && !m.layers.length && !m.ice) {
      for (let i = 0; i < 13; i++) {
        save(129 + rand(i) * 60, 103 + rand(i + 13) * 85, t + i, ramp(t, 0, 0.8));
        for (let j = 0; j < 6; j++) {
          g.rotate(60, 0, 0);
          line("M0 0V6M-2 3L0 5L2 3", P.foam, 1);
        }
        end();
      }
    }
    if (a === "timer" && v === "cup" && p.base?.includes("tea")) {
      for (let i = 0; i < 2; i++) {
        save(146 + i * 27, 175 - 68 * ramp(t, 0.65, 1), 0.16 * sin(8 * t + i));
        line("M0 0V-46L29 -52", P.wood, 1);
        box(-9, -10, 18, 22, 2, P.wall, P.brew);
        box(-8, 1, 16, 10, 2, P.brew);
        box(24, -58, 12, 13, 2, P.gold);
        end();
      }
    }
    overlay(m, t, sec);
  }

  if (mode === "background") set();
  else if (mode === "grounds") bed(0, 0, 1, 1);
  else {
    if (resources.background) g.drawPicture(resources.background);
    scene(t * m.duration + idle);
  }
  return rec.finishRecordingAsPicture();
}
