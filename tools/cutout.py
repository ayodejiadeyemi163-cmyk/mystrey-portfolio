"""
Build public/hero/cutout.png from public/hero/plate.png.

The plate is a photo of a man on a plain studio wall. This script removes the
wall and the wall shadow so the cutout stays pixel aligned with the plate. Use
it again after you drop the real photos in place:

    python3 tools/cutout.py
"""
from PIL import Image, ImageFilter
import numpy as np

SRC = "public/hero/plate.png"
DST = "public/hero/cutout.png"

im = Image.open(SRC).convert("RGB")
a = np.asarray(im).astype(np.float32) / 255.0
h, w, _ = a.shape

mx = a.max(axis=2)
mn = a.min(axis=2)
sat = mx - mn
luma = a @ np.array([0.299, 0.587, 0.114], dtype=np.float32)

# Wall and shadow: bright and almost neutral.
candidate = (luma > 0.55) & (sat < 0.12)

# Keep only the part of the candidate that touches the border (flood fill).
# Seed from the top and the two sides only. The bottom edge runs through the
# white tee and the silver laptop, and a bottom seed would eat both of them.
reach = np.zeros((h, w), dtype=bool)
reach[0, :] = candidate[0, :]
reach[:, 0] = candidate[:, 0]
reach[:, -1] = candidate[:, -1]

for _ in range(2000):
    grown = reach.copy()
    grown[1:, :] |= reach[:-1, :]
    grown[:-1, :] |= reach[1:, :]
    grown[:, 1:] |= reach[:, :-1]
    grown[:, :-1] |= reach[:, 1:]
    grown &= candidate
    if grown.sum() == reach.sum():
        break
    reach = grown

# Alpha with a soft 1px edge so the hair does not look cut with scissors.
mask = Image.fromarray((reach * 255).astype(np.uint8))
mask = mask.filter(ImageFilter.GaussianBlur(1.1))
alpha = np.asarray(mask).astype(np.float32)
alpha = np.clip(255.0 - alpha * 1.15, 0, 255)

out = np.dstack([np.asarray(im).astype(np.float32), alpha]).astype(np.uint8)
Image.fromarray(out, "RGBA").save(DST)
print("wrote", DST, out.shape)
