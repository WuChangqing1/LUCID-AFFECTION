"""Generate synthetic UI fixtures for a local checkout. Requires ffmpeg on PATH."""
import base64
import json
import math
from pathlib import Path
import subprocess
import sys

BASE = Path(__file__).resolve().parents[1]
SECONDS = 24
GROUPS = [
    [('seed', 'seed'), ('v01', 'replay v01A v01B v01C')],
    [('v02', 'v02'), ('v03', 'v03'), ('v09', 'v09band'), ('v1', 'v1back')],
    [('v2', 'v2back'), ('v3', 'v3back')],
    [('v4', 'v4A v4B v4C v4Fusion'), ('v41', 'v41Fusion v41B'),
     ('v42', 'v42main v42old v42new')],
    [('v5', 'v5A v5B'), ('phrase', 'phrase phraseAB')],
    [('new', 'n1 n2 n3 n4 n5'), ('r02', 'r4g r4b r5g r5b'), ('r03', 'r3a r3p')]
]


def test_pdf():
    """Tiny locally generated download target, not a score."""
    text = b'BT /F1 16 Tf 30 350 Td (Download test) Tj ET'
    bodies = [
        b'<< /Type /Catalog /Pages 2 0 R >>',
        b'<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
        b'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 320 400] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> >>',
        b'<< /Length %d >>\nstream\n'%len(text)+text+b'\nendstream',
        b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>']
    doc = bytearray(b'%PDF-1.4\n')
    refs = [b'0000000000 65535 f \n']
    for num, body in enumerate(bodies, 1):
        refs.append(b'%010d 00000 n \n' % len(doc))
        doc.extend(b'%d 0 obj\n' % num + body + b'\nendobj\n')
    end = len(doc)
    doc.extend(b'xref\n0 6\n'+b''.join(refs)+b'trailer\n<< /Size 6 /Root 1 0 R >>\n')
    doc.extend(b'startxref\n%d\n' % end + b'%%EOF\n')
    return base64.b64encode(doc).decode('ascii')


def study(num, extended=False):
    lines = ['测试甲', '测试乙', '比较段', '测试丙']
    if extended:
        lines = ['开头甲', '开头乙'] + lines
    events = []
    for i, text in enumerate(lines):
        for j, ch in enumerate(text):
            t = (i * 3 + j) * SECONDS / (len(lines) * 3)
            events.append(dict(line=i, index=j, ch=ch, start=t, end=t+.65,
                               midi=55+j, motif=i==0, hook=ch=='测', slur=False))
    return dict(id=str(num), name='校验 '+str(num), bpm=60, key='TEST', lines=lines,
                tag='测试信号', where='开头', memo='点击文字，试听时间轴定位。',
                events=events, breaths=[], chords=[dict(at=0, symbol='TEST')] if extended else ['TEST']*6,
                form=[dict(start_bar=1, name='定位测试')])


def make(destination):
    out = Path(destination)
    out.mkdir(parents=True, exist_ok=False)
    (out/'media').mkdir()
    samples = []
    for hz in (330, 440):
        samples.append(subprocess.check_output([
            'ffmpeg', '-v', 'error', '-f', 'lavfi', '-i',
            f'sine=frequency={hz}:sample_rate=22050:duration={SECONDS}',
            '-af', "volume=0.28,tremolo=f=1:d=1", '-b:a', '48k', '-f', 'mp3', '-']))
    chapters, tracks = [], []
    for g, group in enumerate(GROUPS):
        for cid, names in group:
            ids = names.split()
            chapters.append(dict(id=cid, day=1, v=cid.upper(), group=g, main=ids,
                                 title='组件测试 '+cid, lead='故事' if cid=='seed' else '试听',
                                 body='下方播放的是合成的校验信号。', thought='在几个版本间切换。',
                                 quote='', change='检验播放与拖动。', lyrics='初稿'))
            for key in ids:
                url = 'media/'+key+'.mp3'
                (out/url).write_bytes(samples[len(tracks) % 2])
                tracks.append(dict(id=key, title='校验信号 '+key, c=cid, kind='伴奏', bpm=60, guide='',
                                   hint='演示数据', url=url, duration=SECONDS, gain=0,
                                   wave=[int(55+38*math.sin(i/5)) for i in range(210)], marks=[[0,'开始'],[12,'中点']]))
    studies = {'n'+str(n):study(n) for n in range(1,6)}
    parts = [dict(time=i*3,title='区段 '+str(i+1),note='测试区段跳转和双版本切换。') for i in range(8)]
    line = [[i*.25, 64+(i%6), .19, int(i%24==0)] for i in range(96)]
    data = dict(chapters=chapters, tracks=tracks, groups=['阶段 '+str(n)for n in range(1,7)],
                studies=studies, scores={s:test_pdf() for s in [*studies,'r4g','r5g','r3a']},
                round2={str(n):study(n,True) for n in (4,5)}, lyrics={'初稿':'排版测试'},
                journal=[[1,'seed','开始','试听测试','生成校验音']],
                piece=dict(parts=parts,line=line,hooks=[6,12,18,22],curve=[i/100 for i in range(100)],
                           piano=['第二条测试信号。']*8,chords=[[0,'TEST']]))
    labels=dict(title='LUCID AFFECTION',piece='播放器演示',take_a='信号 A',take_b='信号 B')
    data['labels']=dict(**labels,notation0='校验',notation1='测试',motif='标记',hook='测试',
                        hookChar='测',positions=[0,1,2,3,4],rangeA='A',rangeB='B')
    copy=dict(**labels,intro='本地功能演示<br>低音量合成测试信号',contour='<div></div>',
              prologue='<div class="lines">测试时间轴</div>',study_intro='<h2>五个测试版本</h2>',
              transition='<p>查看下一个阶段。</p>',duet_intro='<h2>同位置切换</h2>',
              duet_help='<p>比较两个合成信号。</p>',tab='测试位置',outro='演示结束',
              credits='<h3>演示数据</h3><p>测试音与空白样张均由本地生成。</p>',
              take4='<strong>信号 A<i></i></strong>',take5='<strong>信号 B<i></i></strong>',
              scene='区段 1',time='0:24',key='TEST')
    for name,n in [('tour',4),('cue',3)]:
        copy.update({name+str(i):'位置 '+str(i+1) for i in range(n)})
    for name,obj in [('data',data),('copy',copy)]:
        (out/(name+'.json')).write_text(json.dumps(obj, ensure_ascii=False, indent=2),encoding='utf8')


if __name__ == '__main__':
    make(sys.argv[1] if len(sys.argv)>1 else BASE/'local'/'demo')
