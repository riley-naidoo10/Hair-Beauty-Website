"""Prepare client-supplied AHABA photographs without altering the originals.

Run with the bundled Python/Pillow runtime; production has no Python dependency.
Only EXIF orientation correction, resizing and format compression are performed.
"""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageOps, ImageDraw, ImageFont
import argparse
import json
import re

ROOT = Path(__file__).resolve().parents[1]
IMAGES = ROOT / 'public/assets/images'
ORIGINALS = ROOT / 'assets/client-originals'
REVIEW = ROOT / 'docs/client-media-review'
MANIFEST = ROOT / 'public/data/client-media.json'


def sources():
    source_dir = ORIGINALS if (ORIGINALS / 'AHABA_LOGO.jpg').exists() else IMAGES
    numbered = sorted(source_dir.glob('Afrika Hair And Beauty Awards *.jpg'), key=lambda p: int(re.search(r'(\d+)\.jpg$', p.name).group(1)))
    return numbered + [p for p in (source_dir / 'OD1.jpg', source_dir / 'OD2.jpg') if p.exists()]


def identifier(path):
    match = re.search(r'(\d+)\.jpg$', path.name)
    return 'client-' + (path.stem.lower() if path.stem.startswith('OD') else match.group(1).zfill(3))


def contact_sheets(paths):
    REVIEW.mkdir(parents=True, exist_ok=True)
    inventory = []
    for offset in range(0, len(paths), 25):
        group = paths[offset:offset + 25]
        sheet = Image.new('RGB', (1250, 1100), '#eeeae3')
        draw = ImageDraw.Draw(sheet)
        for index, path in enumerate(group):
            with Image.open(path) as original:
                size = original.size
                orientation = original.getexif().get(274, 1)
                display_size = size[::-1] if orientation in (5, 6, 7, 8) else size
                original.draft('RGB', (500, 400))
                thumb = ImageOps.exif_transpose(original).convert('RGB')
                thumb.thumbnail((238, 180))
                x, y = (index % 5) * 250, (index // 5) * 220
                sheet.paste(thumb, (x + (250-thumb.width)//2, y + (180-thumb.height)//2))
                draw.text((x+8, y+184), f'{identifier(path)} | {display_size[0]}x{display_size[1]}', fill='#111111')
                inventory.append({'id': identifier(path), 'original': path.name, 'sourcePath': str(path.relative_to(ROOT)).replace('\\', '/'), 'width': display_size[0], 'height': display_size[1], 'bytes': path.stat().st_size, 'curated': descriptions(identifier(path))['recommended']})
        sheet.save(REVIEW / f'contact-sheet-{offset//25+1}.jpg', quality=90)
    (REVIEW / 'inventory.json').write_text(json.dumps(inventory, indent=2), encoding='utf-8')
    return inventory


def descriptions(item_id):
    """Conservative visual descriptions; never infer identities, dates or winners."""
    number = item_id.replace('client-', '')
    craft = {
        '022': 'A hairstylist working on a seated model’s hair',
        '027': 'A makeup artist applying eye makeup to a seated model',
        '063': 'A makeup artist working beside a table of beauty products',
        '067': 'A makeup artist applying a finishing touch to a model’s face',
        '077': 'Beauty professionals working together around a preparation table',
        '142': 'Beauty professionals preparing a model at a work table',
        '214': 'A model with completed makeup wearing a salon cape',
    }
    showcase = {
        '271': 'A model wearing sculptural braided hair and a bright green feathered collar',
        '297': 'Models presenting creative fashion in an exhibition space',
        '299': 'A model in a floral dress presenting creative fashion',
        '301': 'A model wearing a colourful floral dress and sculptural updo',
        '306': 'A model wearing a sculptural braided updo and bright green collar',
        '309': 'Models presenting creative hair and fashion beside an audience',
        '313': 'A creative fashion presentation with models and an audience',
        '328': 'Models in creative hair and fashion walking through an event space',
    }
    community = {
        '147': 'A group of guests standing together at the AHABA photo backdrop',
        '171': 'Three guests posing together at the AHABA photo backdrop',
        '198': 'Three guests sharing a moment at the AHABA photo backdrop',
        '256': 'A woman speaking into a microphone beside a lectern',
        '258': 'A speaker addressing guests from a lectern',
        '259': 'An audience seated together for a presentation',
        '264': 'A man speaking into a microphone during an event',
        '283': 'A woman speaking into a microphone during an event',
        '288': 'Guests taking part in a seated discussion',
        '289': 'A speaker standing with a microphone before an audience',
        '293': 'Two guests seated beside flowers at an event',
        'od1': 'A group of guests posing together in front of the AHABA backdrop',
    }
    ceremony = {
        '004': 'A man examining sculptural trophies arranged on a table',
        '338': 'Guests holding sculptural trophies alongside models at an event',
    }
    hospitality = {
        '188': 'A host behind an Irish whiskey display table',
        'od2': 'A whiskey display with glasses and flowers at an event',
    }
    if number in craft:
        return {'category': 'craft', 'alt': craft[number], 'caption': 'Artistry in practice', 'recommended': True}
    if number in showcase:
        return {'category': 'showcase', 'alt': showcase[number], 'caption': 'Creative hair and fashion', 'recommended': True}
    if number in community:
        return {'category': 'community', 'alt': community[number], 'caption': 'People and conversations', 'recommended': True}
    if number in ceremony:
        return {'category': 'ceremony', 'alt': ceremony[number], 'caption': 'Ceremony moments', 'recommended': True}
    if number in hospitality:
        return {'category': 'hospitality', 'alt': hospitality[number], 'caption': 'Event details', 'recommended': False}
    if number == '280':
        return {'category': 'community', 'alt': 'An event guest standing in an exhibition space', 'caption': 'Around the event', 'recommended': True}
    groups = {'010', '037', '079', '083', '111', '118', '124', '174', '182', '222'}
    alt = 'Guests posing together at the AHABA photo backdrop' if number in groups else 'A guest posing for a portrait at an AHABA event'
    if number in {'201', '217', '221', '224', '226', '228', '242', '245', '248', '250', '251'}:
        alt = 'A guest arriving at an AHABA event'
    return {'category': 'portraits', 'alt': alt, 'caption': 'Portraits and arrivals', 'recommended': True}


def prepare(path):
    item_id = identifier(path)
    with Image.open(path) as original:
        image = ImageOps.exif_transpose(original).convert('RGB')
        original_size = image.size
        image.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
        target = IMAGES / f'{item_id}.webp'
        image.save(target, 'WEBP', quality=82, method=4)
        small = image.copy()
        small.thumbnail((640, 640), Image.Resampling.LANCZOS)
        small_target = IMAGES / f'{item_id}-640.webp'
        small.save(small_target, 'WEBP', quality=80, method=4)
        return {'id': item_id, 'original': path.name, 'src': f'assets/images/{item_id}.webp', 'srcSmall': f'assets/images/{item_id}-640.webp', 'width': image.width, 'height': image.height, 'smallWidth': small.width, 'smallHeight': small.height, 'originalWidth': original_size[0], 'originalHeight': original_size[1], 'bytes': target.stat().st_size, 'smallBytes': small_target.stat().st_size, **descriptions(item_id)}


def existing_record(path):
    item_id = identifier(path)
    target = IMAGES / f'{item_id}.webp'
    small_target = IMAGES / f'{item_id}-640.webp'
    with Image.open(path) as original, Image.open(target) as image, Image.open(small_target) as small:
        original_size = original.size[::-1] if original.getexif().get(274, 1) in (5, 6, 7, 8) else original.size
        return {'id': item_id, 'original': path.name, 'src': f'assets/images/{item_id}.webp', 'srcSmall': f'assets/images/{item_id}-640.webp', 'width': image.width, 'height': image.height, 'smallWidth': small.width, 'smallHeight': small.height, 'originalWidth': original_size[0], 'originalHeight': original_size[1], 'bytes': target.stat().st_size, 'smallBytes': small_target.stat().st_size, **descriptions(item_id)}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--contact-sheets-only', action='store_true')
    parser.add_argument('--refresh-manifest-only', action='store_true')
    args = parser.parse_args()
    paths = sources()
    inventory = contact_sheets(paths)
    print(f'Contact sheets and inventory prepared: {len(paths)} photographs.', flush=True)
    if args.contact_sheets_only:
        return
    curated_paths = [path for path in paths if descriptions(identifier(path))['recommended']]
    with ThreadPoolExecutor(max_workers=3) as executor:
        items = list(executor.map(existing_record if args.refresh_manifest_only else prepare, curated_paths))
    logo_source = ORIGINALS / 'AHABA_LOGO.jpg' if (ORIGINALS / 'AHABA_LOGO.jpg').exists() else IMAGES / 'AHABA_LOGO.jpg'
    with Image.open(logo_source) as source:
        logo = ImageOps.exif_transpose(source).convert('RGB')
        logo.save(IMAGES / 'ahaba-logo.png', 'PNG', optimize=True)
        logo.save(IMAGES / 'ahaba-logo.webp', 'WEBP', lossless=True, method=6)
        logo_data = {'src': 'assets/images/ahaba-logo.webp', 'png': 'assets/images/ahaba-logo.png', 'width': logo.width, 'height': logo.height, 'alt': 'AHABA — Afrika Hair and Beauty Awards'}
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    categories = [{'id': key, 'label': label} for key, label in [('showcase', 'Creative showcase'), ('craft', 'Artistry in practice'), ('community', 'People and conversations'), ('portraits', 'Portraits and arrivals'), ('ceremony', 'Ceremony moments'), ('hospitality', 'Event details')]]
    MANIFEST.write_text(json.dumps({'brand': 'AHABA Awards', 'logo': logo_data, 'categories': categories, 'items': items}, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    print(f'Manifest written: {len(items)} photographs. Full: {sum(x["bytes"] for x in items):,} bytes; small: {sum(x["smallBytes"] for x in items):,} bytes.', flush=True)


if __name__ == '__main__':
    main()
