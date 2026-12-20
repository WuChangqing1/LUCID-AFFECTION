"""Build the journal from a trusted local content bundle. No network dependency."""
import argparse
import base64
import hashlib
import json
from pathlib import Path
import re
import shutil

WEB = Path(__file__).resolve().parent / 'web'
SLOT = re.compile(r'@@([a-z0-9_]+)@@')
MEDIA = re.compile(r'media/[A-Za-z0-9_-]+\.mp3')


def digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def validate(data, media):
    chapters = {c['id'] for c in data['chapters']}
    ids = set()
    for t in data['tracks']:
        name, url = t['id'], t['url']
        if name in ids or not MEDIA.fullmatch(url) or Path(url).stem != name:
            raise ValueError(f'Invalid or duplicate track {name!r}')
        src = media / Path(url).name
        if not src.is_file() or src.is_symlink() or not src.stat().st_size:
            raise ValueError(f'Missing or symbolic media file for {name!r}')
        if t['c'] not in chapters or t['duration'] <= 0:
            raise ValueError(f'Missing chapter or duration for {name!r}')
        ids.add(name)
    required = {'seed', 'r3a', 'r3p', 'r4g', 'r5g', 'r4b', 'r5b', *data['studies']}
    for chapter in data['chapters']:
        required.update(chapter['main'])
    if required - ids:
        raise ValueError(f'Missing recordings: {sorted(required - ids)}')
    if [c['id'] for c in data['chapters'][-3:]] != ['new', 'r02', 'r03']:
        raise ValueError('Expected the three studio chapters at the end')


def build(content, out, *, media=None, single=None):
    """Content is trusted author input. Editorial slots may contain HTML."""
    content = Path(content).resolve()
    out = Path(out).resolve()
    media = Path(media or content / 'media').resolve()
    if out == content or out == media or out in media.parents:
        raise ValueError('Use a separate output directory')
    data = json.loads((content / 'data.json').read_text('utf-8'))
    fields = json.loads((content / 'copy.json').read_text('utf-8'))
    # Older bundles store drafts in chronological order. Package only the
    # final text, including in the embedded edition, without writing to source.
    if isinstance(data['lyrics'], dict):
        data['lyrics'] = next(reversed(data['lyrics'].values()), '')
    if not isinstance(data['lyrics'], str) or not data['lyrics'].strip():
        raise ValueError('Supply the final lyric text for the reading panel')
    for chapter in data['chapters']:
        chapter.pop('lyrics', None)
    validate(data, media)
    fields.update(
        database=json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'),
        css='\n'.join((WEB / f).read_text('utf-8') for f in ('theme.css', 'skins.css')),
        player=(WEB / 'journal.js').read_text('utf-8'),
        cover='\n'.join((WEB / f).read_text('utf-8') for f in
                        ('winter.js', 'fireworks.js', 'midnight.js', 'seasons.js', 'moonlight.js', 'night.js')),
        num=str(len(data['tracks'])), inline='false', audio='',
    )
    template = (WEB / 'index.html.in').read_text('utf-8')
    def render():
        return SLOT.sub(lambda m: fields[m[1]], template).encode()
    page = render()
    output_media = out / 'media'
    output_media.mkdir(parents=True, exist_ok=True)
    if output_media.is_symlink() or output_media.resolve() == media:
        raise ValueError('Output media must be separate from the input')
    files = ['index.html']
    for t in data['tracks']:
        target = out / t['url']
        src = media / target.name
        if target.is_symlink():
            raise ValueError('Refusing to write through a symbolic link')
        if not target.exists() or digest(target) != digest(src):
            shutil.copyfile(src, target)
        files.append(t['url'])
    (out / 'index.html').write_bytes(page)
    if single:
        single = Path(single).resolve()
        if single == out / 'index.html' or single.suffix.lower() != '.html':
            raise ValueError('Choose a different HTML filename for the standalone page')
        single.parent.mkdir(parents=True, exist_ok=True)
        fields.update(inline='true', audio='<!--EMBED_AUDIO-->')
        start, tail = render().split(b'<!--EMBED_AUDIO-->')
        with single.open('wb') as stream:
            stream.write(start)
            for t in data['tracks']:
                stream.write(f'<script type="application/octet-stream" id="mp3-{t["id"]}">'.encode())
                stream.write(base64.b64encode((out / t['url']).read_bytes()))
                stream.write(b'</script>\n')
            stream.write(tail)
    return ''.join(f'{digest(out / name)}  {name}\n' for name in files)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('content', type=Path)
    parser.add_argument('out', type=Path)
    parser.add_argument('--media', type=Path, help='Optional separate input media folder')
    parser.add_argument('--single', type=Path, help='Also produce an offline HTML with embedded tracks')
    parser.add_argument('--manifest', type=Path, help='Optional SHA-256 inventory outside the web root')
    options = parser.parse_args()
    inventory = build(options.content, options.out, media=options.media, single=options.single)
    if options.manifest:
        options.manifest.write_bytes(inventory.encode())
    print(f'Built {len(inventory.splitlines())-1} tracks in {options.out}')
