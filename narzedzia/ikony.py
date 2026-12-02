# Ikony aplikacji Opus: dwie ósemki połączone belką (kremowe) na bordowym tle.
import os
from PIL import Image, ImageDraw
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'icons')
BG, FG = (138, 47, 63, 255), (246, 241, 234, 255)

def icon(size, pad, rounded=True):
    S = size * 4  # rysuję w 4x i zmniejszam – gładkie krawędzie
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if rounded: d.rounded_rectangle([0, 0, S - 1, S - 1], radius=S // 5, fill=BG)
    else: d.rectangle([0, 0, S, S], fill=BG)
    s = (S - 2 * pad * 4) / 24; o = pad * 4
    P = lambda x, y: (o + x * s, o + y * s)
    # główki nut (pochylone owale)
    for cx, cy in [(7.2, 18.2), (16.6, 16.2)]:
        head = Image.new('RGBA', (int(7 * s), int(5 * s)), (0, 0, 0, 0))
        ImageDraw.Draw(head).ellipse([0, 0, head.width - 1, head.height - 1], fill=FG)
        head = head.rotate(22, expand=True, resample=Image.BICUBIC)
        im.alpha_composite(head, (int(P(cx, cy)[0] - head.width / 2), int(P(cx, cy)[1] - head.height / 2)))
    # laski
    w = 1.5
    d.rectangle([*P(9.6 - w, 4.6), *P(9.6, 17.6)], fill=FG)
    d.rectangle([*P(19.0 - w, 3.4), *P(19.0, 15.6)], fill=FG)
    # belka (lekko wznosząca się)
    d.polygon([P(8.1, 4.6), P(19.0, 2.6), P(19.0, 5.8), P(8.1, 7.8)], fill=FG)
    return im.resize((size, size), Image.LANCZOS)

icon(192, 26).save(os.path.join(D, 'icon-192.png'))
icon(512, 68).save(os.path.join(D, 'icon-512.png'))
icon(512, 120, rounded=False).save(os.path.join(D, 'icon-maskable-512.png'))
icon(180, 24, rounded=False).convert('RGB').save(os.path.join(D, 'apple-touch-icon.png'))
print('ok')
