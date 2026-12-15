# Usage: python qa/compare.py <page> <iter> <refFile> <tile> <anchorRefY> <myPageY>
# Writes qa/<page>/cmp-<iter>-<tile>.png: reference tile (left) and our 1440 light shot (right), same scale.
# anchorRefY = y inside the reference tile of a landmark (hairline), myPageY = that landmark's y in our page (qa/tops.mjs).
# Tile 1 uses anchor 0/0. Reference tiles are 1440-px frames scaled to 916 px.
import sys
from PIL import Image
page, it, ref, tile, ay, my = sys.argv[1:7]
tile, ay, my = int(tile), float(ay), float(my)
R = 'C:/inherit-hq/inherit-handoff/inherit-handoff/reference-screenshots/'
s = 916 / 1440
boxes = {1: (12, 24, 928, 1040), 2: (940, 24, 1856, 1040)}
box = boxes[1 if tile % 2 else 2]
im = Image.open(R + ref).convert('RGB')
H = im.height
bot = int(sys.argv[7]) if len(sys.argv) > 7 else (min(box[3], H - 10) if H < 1100 else 1151)
box = (box[0], box[1], box[2], bot)
r = im.crop(box)
ours = Image.open(f'qa/{page}/iter-{it}-1440-light.png').convert('RGB')
y0 = max(0, int(my - ay / s))
t = ours.crop((0, y0, 1440, min(y0 + int(r.height / s), ours.height)))
t = t.resize((916, int(t.height * s)))
out = Image.new('RGB', (916 * 2 + 10, max(r.height, t.height)), 'red')
out.paste(r, (0, 0)); out.paste(t, (926, 0))
out.save(f'qa/{page}/cmp-{it}-{tile}.png')
print('y0', y0)
