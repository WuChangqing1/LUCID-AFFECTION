"""Small generated fixtures exercise the public tools without private assets."""
import json
from pathlib import Path
import sys
import tempfile
import unittest

import numpy as np
import soundfile as sf
from mido import MidiFile

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / 'tools'))

from build import build, validate
from demo import make
from render import save
from session import Session, ROLES, RATE
from verify import compare


class PipelineTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)

    def test_conductor_and_overlapping_notes(self):
        notes = {s: [] for s in ROLES}
        notes['Piano'] = [[0, 60, 1.2, 40], [1, 60, .5, 50]]
        (self.root / 'notes.json').write_text(json.dumps(notes), encoding='utf-8')
        plan = dict(bpm=[60, 120], controls={'Piano': [[0, 64, 0]]})
        (self.root / 'session.json').write_text(json.dumps(plan), encoding='utf-8')
        song = Session(self.root)
        self.assertEqual(song.bar(3), 6)
        path = self.root / 'out.mid'
        save(song, path, ['Piano'])
        midi = MidiFile(path)
        self.assertEqual(midi.length, 6)
        self.assertEqual([m.type for m in midi.tracks[1] if m.type.startswith('note')],
                         ['note_on', 'note_off', 'note_on', 'note_off'])

    def test_stem_sum(self):
        a, b, master = [self.root / s for s in ['a.wav', 'b.wav', 'master.wav']]
        signal = np.zeros((66000, 2))
        signal[-2, 0] = .125
        for path, gain in [(a, 1), (b, 2), (master, 3)]:
            sf.write(path, signal * gain, RATE, subtype='PCM_24')
        self.assertEqual(compare(master, [a, b]), 0)
        with self.assertRaisesRegex(ValueError, 'sum'):
            compare(master, [b, b])

    def test_both_web_editions(self):
        bundle = self.root / 'bundle'
        make(bundle)
        page = self.root / 'single.html'
        site = self.root / 'site'
        manifest = build(bundle, site, single=page)
        data = json.loads((bundle / 'data.json').read_text('utf-8'))
        count = len(data['tracks'])
        self.assertEqual(len(manifest.splitlines()), count + 1)
        self.assertEqual(page.read_bytes().count(b'id="mp3-'), count)
        self.assertNotIn(b'id="mp3-', (site / 'index.html').read_bytes())
        data['tracks'][0]['url'] = 'media/../example.mp3'
        with self.assertRaises(ValueError):
            validate(data, bundle / 'media')


if __name__ == '__main__':
    unittest.main()
