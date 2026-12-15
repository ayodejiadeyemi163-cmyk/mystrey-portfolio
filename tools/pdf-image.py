"""
Pull the largest photo out of a PDF and save it as public/hero/plate.png.

    python3 tools/pdf-image.py path/to/file.pdf

If the PDF holds one photo, that photo is used. If it holds several, the
largest one wins and the rest are listed so you can pick another page.
"""
import sys
import os
import pymupdf

if len(sys.argv) < 2:
    print("usage: python3 tools/pdf-image.py file.pdf")
    raise SystemExit(1)

src = sys.argv[1]
doc = pymupdf.open(src)
found = []

for page_index in range(len(doc)):
    for image_index, info in enumerate(doc[page_index].get_images(full=True)):
        xref = info[0]
        pix = pymupdf.Pixmap(doc, xref)
        if pix.n - pix.alpha >= 4:  # CMYK
            pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
        found.append((pix.width * pix.height, page_index, xref, pix))

if not found:
    print("No photos found. The page may only hold vector art.")
    raise SystemExit(1)

found.sort(key=lambda item: item[0], reverse=True)
print("images found:")
for area, page_index, xref, pix in found:
    print(f"  page {page_index + 1}, xref {xref}, {pix.width}x{pix.height}")

area, page_index, xref, pix = found[0]
os.makedirs("public/hero", exist_ok=True)
pix.save("public/hero/plate.png")
print(f"wrote public/hero/plate.png from page {page_index + 1} ({pix.width}x{pix.height})")
