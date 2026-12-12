"""Gera texturas estáticas (papel) em public/."""
import os
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def paper(path, w=1920, h=1080, seed=7):
    rng = np.random.default_rng(seed)
    base = np.full((h, w), 236.0)
    # manchas grandes e suaves
    for scale, amp in ((240, 9), (90, 6), (30, 4)):
        small = rng.normal(0, 1, (h // scale + 2, w // scale + 2))
        im = Image.fromarray(((small - small.min()) / (np.ptp(small) + 1e-9) * 255).astype(np.uint8))
        im = im.resize((w, h), Image.BICUBIC).filter(ImageFilter.GaussianBlur(scale / 4))
        base += (np.asarray(im, dtype=np.float64) / 255 - 0.5) * amp * 2
    # grão fino
    base += rng.normal(0, 5, (h, w))
    # fibras
    fib = Image.fromarray(np.clip(rng.normal(128, 40, (h // 2, w // 2)), 0, 255).astype(np.uint8)).resize((w, h)).filter(ImageFilter.GaussianBlur(0.8))
    base += (np.asarray(fib, dtype=np.float64) - 128) * 0.05
    base = np.clip(base + 14, 0, 255).astype(np.uint8)
    Image.fromarray(base, 'L').convert('RGB').save(path, optimize=True)


if __name__ == '__main__':
    out = os.path.join(ROOT, 'public', 'paper.png')
    paper(out)
    print('ok', out, os.path.getsize(out) // 1024, 'KB')
