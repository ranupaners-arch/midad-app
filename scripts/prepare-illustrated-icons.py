# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow==13.0.0", "vtracer==1.0.0"]
# ///
"""Build transparent SVGs from the original ZIP using --source-zip."""
from pathlib import Path
from collections import deque
from copy import deepcopy
import argparse
from io import BytesIO
import zipfile
import hashlib
import json
import xml.etree.ElementTree as ET
from PIL import Image, ImageFilter, ImageOps
import vtracer

ROOT = Path(__file__).resolve().parent.parent / 'design-system/assets/ikon/illustrated'
SIZE = 1024
PADDING = 64
NS = 'http://www.w3.org/2000/svg'
ET.register_namespace('', NS)


def prepare(asset, archive):
    source = ROOT / asset['sourceFile']
    data = archive.read(asset['source'])
    if hashlib.sha256(data).hexdigest() != asset['sha256']:
        raise ValueError(f'Original asset changed: {source}')
    image = Image.open(BytesIO(data)).convert('RGBA')
    image.thumbnail((SIZE, SIZE), Image.Resampling.LANCZOS)
    # Remove only white connected to the exterior, plus the actual enclosed
    # background holes of the compass loop, trophy handles, and hanger.
    # White highlights/pages/sails remain opaque even when exactly white.
    pixels = list(image.get_flattened_data())
    candidates = bytearray(1 if min(r, g, b) >= 235 and max(r, g, b) - min(r, g, b) <= 22 else 0
                           for r, g, b, _ in pixels)
    width, height = image.size
    alpha = bytearray([255]) * (width * height)
    visited = bytearray(len(alpha))
    for seed, value in enumerate(candidates):
        if not value or visited[seed]:
            continue
        queue = deque([seed])
        visited[seed] = 1
        component = []
        edge = False
        left, top, right, bottom = width, height, 0, 0
        while queue:
            at = queue.popleft()
            component.append(at)
            x, y = at % width, at // width
            left, top, right, bottom = min(left, x), min(top, y), max(right, x), max(bottom, y)
            edge |= x == 0 or x == width - 1 or y == 0 or y == height - 1
            for other in ((at - 1 if x else -1), (at + 1 if x + 1 < width else -1),
                          (at - width if y else -1), (at + width if y + 1 < height else -1)):
                if other >= 0 and candidates[other] and not visited[other]:
                    visited[other] = 1
                    queue.append(other)
        hole = (source.stem == 'compass' and len(component) > 2000 and top < 180 and bottom < 200
                or source.stem == 'trophy' and len(component) > 8000 and top > 250 and bottom < 520
                or source.stem == 'wardrobe' and len(component) > 30000 and top > 350 and bottom < 650)
        if edge or hole:
            for at in component:
                alpha[at] = 0
    image.putalpha(Image.frombytes('L', image.size, bytes(alpha)))
    bounds = image.getbbox()
    if not bounds:
        raise ValueError(f'Empty foreground: {source}')
    image = image.crop(bounds)
    image.thumbnail((SIZE - 2 * PADDING, SIZE - 2 * PADDING), Image.Resampling.LANCZOS)
    canvas = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
    canvas.paste(image, ((SIZE - image.width) // 2, (SIZE - image.height) // 2))
    config = vtracer.Config(max_colors=20, color_precision=5, layer_difference=32,
                            filter_speckle=10, path_precision=1)
    svg = ET.fromstring(vtracer.convert_pixels(canvas.tobytes(), SIZE, SIZE, config))
    # Clip colored paths to a clean silhouette and backfill subpixel tracing gaps.
    # This avoids pale JPEG fringes and pinholes against dark UI surfaces.
    mask = canvas.getchannel('A').point(lambda alpha: 255 if alpha >= 128 else 0)
    mask = mask.filter(ImageFilter.MinFilter(3))
    silhouette = ImageOps.invert(mask).convert('RGBA')
    mask_config = vtracer.Config.bw()
    mask_config.path_precision = 1
    mask_svg = ET.fromstring(vtracer.convert_pixels(silhouette.tobytes(), SIZE, SIZE, mask_config))
    clip_id = f'midad-{source.stem}-cutout'
    color_paths = list(svg)
    for child in color_paths:
        svg.remove(child)
    defs = ET.SubElement(svg, f'{{{NS}}}defs')
    clip = ET.SubElement(defs, f'{{{NS}}}clipPath', {'id': clip_id})
    for child in mask_svg:
        clip.append(deepcopy(child))
        base = deepcopy(child)
        base.set('fill', '#3b2114')
        svg.append(base)
    colors = ET.SubElement(svg, f'{{{NS}}}g', {'clip-path': f'url(#{clip_id})'})
    colors.extend(color_paths)
    svg.set('viewBox', f'0 0 {SIZE} {SIZE}')
    svg.set('width', '512')
    svg.set('height', '512')
    ET.SubElement(svg, f'{{{NS}}}title').text = asset['name']
    target = source.with_suffix('.svg')
    target.write_text(ET.tostring(svg, encoding='unicode') + '\n')
    data = target.read_bytes()
    asset['vector'] = {'file': target.name, 'width': 512, 'height': 512,
                       'viewBox': f'0 0 {SIZE} {SIZE}', 'transparent': True,
                       'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()}
    print(f'{target.name}: {len(data):,} bytes ({100 * (1 - len(data) / asset["bytes"]):.1f}% smaller)')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source-zip', required=True, type=Path, help='Original New Icons of Midad.zip archive')
    args = parser.parse_args()
    manifest_path = ROOT / 'manifest.json'
    manifest = json.loads(manifest_path.read_text())
    with zipfile.ZipFile(args.source_zip) as archive:
        for asset in manifest['assets']:
            prepare(asset, archive)
    manifest['vectorPreparation'] = {
        'method': 'VTracer color spline tracing; no embedded raster',
        'background': 'connected exterior white and identified enclosed gaps removed; white highlights preserved',
        'palette': 'up to 20 colors; fine raster texture simplified',
        'padding': '64 units on the longest side in a 1024-square viewBox',
        'rebuild': 'uv run scripts/prepare-illustrated-icons.py --source-zip "/path/to/New Icons of Midad.zip"',
    }
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    main()
