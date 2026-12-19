"""Check exported MIDI counts, loudness, alignment and lossless stem reconstruction."""
import argparse
from contextlib import ExitStack
import json
from pathlib import Path
import subprocess

from mido import MidiFile
import numpy as np
import soundfile as sf

from session import BAND, SOLO, RATE, Session


def analyze(path):
    cmd = ['ffmpeg', '-nostdin', '-hide_banner', '-i', str(path),
           '-af', 'loudnorm=print_format=json', '-f', 'null', '-']
    log = subprocess.run(cmd, check=True, capture_output=True).stderr.decode('utf8', 'replace')
    stats = json.loads(log[log.rindex('{'):log.rindex('}') + 1])
    lufs, peak = float(stats['input_i']), float(stats['input_tp'])
    if not np.isfinite([lufs, peak]).all() or peak >= 0:
        raise ValueError(f'{path.name}: check loudness or true peak ({lufs}, {peak})')
    return dict(lufs=lufs, true_peak_dbtp=peak)


def compare(master, stems):
    with ExitStack() as stack:
        files = [stack.enter_context(sf.SoundFile(p)) for p in [master, *stems]]
        for f in files:
            if (f.samplerate, f.channels, len(f), f.subtype) != (RATE, 2, len(files[0]), 'PCM_24'):
                raise ValueError(f'Format or length mismatch in {f.name}')
        error = 0.
        for block in files[0].blocks(blocksize=65536):
            residual = block - sum(s.read(len(block)) for s in files[1:])
            error = max(error, float(np.abs(residual).max()))
        # Each output has its own 24-bit quantization error.
        if error > len(files) * 2 ** -23 + 1e-6:
            raise ValueError(f'Stems do not sum to master: {error:.9f}')
        return error


def verify(song):
    report = {}
    for name, roles in [('Instrumental', BAND), ('Piano', SOLO)]:
        midi = MidiFile(song.studio / (name + '.mid'), charset='utf8')
        counts = {t.name: sum(1 for m in t if m.type == 'note_on' and m.velocity)
                  for t in midi.tracks[1:]}
        if counts != {s: len(song.notes[s]) for s in roles}:
            raise ValueError(f'{name}: MIDI note counts differ')
        audio = song.studio / (name + '.wav')
        info = sf.info(audio)
        if (info.samplerate, info.channels, info.frames) != (RATE, 2, round((song.times[-1] + 2.9) * RATE)):
            raise ValueError(f'{name}: incorrect PCM size')
        report[name] = dict(notes=sum(counts.values()), seconds=info.duration, **analyze(audio))
    files = [song.studio / 'Stems' / (s + '.wav') for s in BAND]
    report['max_stem_error'] = compare(song.studio / 'Instrumental.wav', files)
    return report


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('project', type=Path)
    args = parser.parse_args()
    print(json.dumps(verify(Session(args.project)), indent=2))
