"""Export conductor, performance and isolated MIDI files. Render with local SoundFonts."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import subprocess

from mido import MidiFile, Message, MetaMessage, bpm2tempo

from session import BAND, SOLO, ROLES, RATE, Session

PPQ = 960


def write_events(track, events):
    prev = 0
    for t, priority, msg in sorted(events, key=lambda e: (round(e[0] * PPQ), e[1])):
        tick = round(t * PPQ)
        track.append(msg.copy(time=tick - prev))
        prev = tick
    return prev


def save(song, file, tracks):
    mf = MidiFile(type=1, ticks_per_beat=PPQ, charset='utf8')
    conductor = mf.add_track('Conductor')
    events = []
    if song.key:
        events.append((0, 0, MetaMessage('key_signature', key=song.key)))
    events.append((0, 0, MetaMessage('time_signature', numerator=4, denominator=4)))
    for n, tempo in enumerate(song.bpm):
        if not n or tempo != song.bpm[n - 1]:
            events.append((4 * n, 0, MetaMessage('set_tempo', tempo=bpm2tempo(tempo))))
    for section in song.sections:
        title = (section.get('id', '') + ' ' + section.get('title', '')).strip()
        events.append((4 * (section['start_bar'] - 1), 0, MetaMessage('marker', text=title)))
    for chord in song.chords:
        events.append((chord['t'], 0, MetaMessage('text', text=chord['sym'])))
    last_tick = write_events(conductor, events)
    conductor.append(MetaMessage('end_of_track', time=len(song.bpm) * 4 * PPQ - last_tick))

    for role in tracks:
        channel, program = ROLES[role]
        track = mf.add_track(role)
        track.append(Message('program_change', program=program, channel=channel))
        events = [(t, 1, Message('control_change', control=c, value=v, channel=channel))
                  for t, c, v in song.controls.get(role, [])]
        last = {}
        for start, pitch, length, velocity in sorted(song.notes[role]):
            # Leave room for a new attack on the same key, even under the pedal.
            if pitch in last and last[pitch][1][0] >= start - .012:
                prev, off = last[pitch]
                if round((start - prev) * PPQ) < 2:
                    raise ValueError(f'Duplicate onset in {role} at {start}')
                off[0] = max(prev + 1 / PPQ, start - .012)
            off = [start + length, 0, Message('note_off', note=pitch, channel=channel, velocity=0)]
            last[pitch] = (start, off)
            events.extend([(start, 2, Message('note_on', note=pitch, channel=channel, velocity=velocity)), off])
        write_events(track, events)
    mf.save(file)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('project', type=Path)
    parser.add_argument('--font', type=Path, help='General MIDI SoundFont. Omit for MIDI export only.')
    parser.add_argument('--piano-font', type=Path, help='Alternate SoundFont for keyboard roles')
    parser.add_argument('--fluidsynth', default='fluidsynth')
    args = parser.parse_args()
    song = Session(args.project)
    song.prepare()
    for role in ROLES:
        save(song, song.work / (role + '.mid'), [role])
    save(song, song.studio / 'Instrumental.mid', BAND)
    save(song, song.studio / 'Piano.mid', SOLO)
    if not args.font:
        print('MIDI only:', song.studio)
        return

    def render(role):
        font = args.piano_font if args.piano_font and role in ('Melody', *SOLO) else args.font
        subprocess.run([args.fluidsynth, '-ni', '-R', '0', '-C', '0', '-g', '.65',
                        '-O', 'float', '-r', str(RATE), '-T', 'wav', '-F',
                        song.work / (role + '.wav'), font, song.work / (role + '.mid')],
                       stdout=subprocess.DEVNULL, check=True)

    with ThreadPoolExecutor(5) as pool:
        list(pool.map(render, ROLES))
    print('MIDI and isolated WAV files:', song.root)


if __name__ == '__main__':
    main()
