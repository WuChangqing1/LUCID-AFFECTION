"""4/4 project clock. No score, samples or DAW paths are stored in the tools."""
from pathlib import Path
import json

import numpy as np

# Role -> (zero-based General MIDI channel, program). Piano is an alternate lead.
ROLES = {
    'Melody': (0, 0), 'Left': (1, 0), 'Guitar': (2, 26), 'Nylon': (3, 24),
    'Cello': (4, 42), 'Strings': (5, 48), 'Bass': (6, 33), 'Pulse': (9, 0),
    'Piano': (0, 0),
}
BAND = tuple(role for role in ROLES if role != 'Piano')
SOLO = ('Piano', 'Left')
RATE = 44100


class Session:
    def __init__(self, root):
        self.root = Path(root).resolve()
        self.work = self.root / 'work'
        self.studio = self.root / 'Studio'
        plan = json.loads((self.root / 'session.json').read_text('utf-8'))
        self.notes = json.loads((self.root / 'notes.json').read_text('utf-8'))
        self.bpm = plan['bpm']
        if not self.bpm or any(not 10 <= b <= 400 for b in self.bpm):
            raise ValueError('Provide a tempo from 10 to 400 BPM for each bar')
        self.times = np.r_[0, np.cumsum(240 / np.asarray(self.bpm))]
        self.key = plan.get('key')
        self.sections = plan.get('sections', [])
        self.chords = plan.get('chords', [])
        self.controls = plan.get('controls', {})
        self.automation = plan.get('automation', {})
        if set(self.notes) != set(ROLES):
            raise ValueError(f'Expected these roles: {list(ROLES)}')
        end = 4 * len(self.bpm)
        for role, events in self.notes.items():
            for t, pitch, length, velocity in events:
                if not (0 <= t < end and 0 <= pitch <= 127 and length > 0 and 1 <= velocity <= 127):
                    raise ValueError(f'Invalid note in {role} at {t}')
            for t, control, value in self.controls.get(role, []):
                if not (0 <= t <= end and 0 <= control <= 127 and 0 <= value <= 127):
                    raise ValueError(f'Invalid controller event in {role}')
        for line in self.automation.values():
            if not line or line[0][0] != 1 or line[-1][0] > len(self.bpm) + 1:
                raise ValueError('Gain envelopes must start at bar 1 and fit the timeline')
            if any(a[0] >= b[0] for a, b in zip(line, line[1:])):
                raise ValueError('Gain envelope times must increase')
        for section in self.sections:
            if section['start_bar'] < 1 or section['bars'] < 1 or section['start_bar'] + section['bars'] - 1 > len(self.bpm):
                raise ValueError('Section outside timeline')
        if any(not 0 <= c['t'] <= end for c in self.chords):
            raise ValueError('Chord outside timeline')

    def prepare(self):
        self.work.mkdir(exist_ok=True)
        (self.studio / 'Stems').mkdir(parents=True, exist_ok=True)

    def sec(self, beat):
        """Convert a fractional quarter-note offset to wall-clock seconds."""
        idx = max(0, min(len(self.bpm) - 1, int(beat // 4)))
        return float(self.times[idx] + 60 / self.bpm[idx] * (beat - idx * 4))

    def bar(self, n):
        return self.sec(4 * (n - 1))
