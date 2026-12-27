import os
import shutil
import subprocess
import numpy as np
from PIL import Image


def inpaint_steam(img_pil):
    arr = np.array(img_pil.convert('RGB'), dtype=np.float32)
    H, W, _ = arr.shape
    x0, x1 = int(round(0.502 * W)), int(round(0.597 * W))
    y0, y1 = int(round(0.364 * H)), int(round(0.609 * H))
    pw, ph = x1 - x0, y1 - y0
    strip_w = max(8, int(round(0.014 * W)))
    left_strip = arr[y0:y1, x0 - strip_w:x0, :]
    right_strip = arr[y0:y1, x1:x1 + strip_w, :]
    left_col = np.median(left_strip, axis=1, keepdims=True)
    right_col = np.median(right_strip, axis=1, keepdims=True)
    t = np.linspace(0.0, 1.0, pw, dtype=np.float32)[None, :, None]
    wall_fill = left_col * (1.0 - t) + right_col * t
    rng = np.random.default_rng(42)
    grain_std = float(np.std(left_strip - left_col)) * 0.65
    wall_fill = np.clip(wall_fill + rng.normal(0.0, grain_std, wall_fill.shape), 0, 255)
    yy, xx = np.mgrid[0:ph, 0:pw].astype(np.float32)
    nx = (xx / max(pw - 1, 1)) * 2.0 - 1.0
    ny = (yy / max(ph - 1, 1)) * 2.0 - 1.0
    patch = arr[y0:y1, x0:x1, :]
    luma_diff = np.mean(patch - wall_fill, axis=2)
    steam_mask = np.clip((luma_diff - 2.0) / 16.0, 0.0, 1.0)
    fx = np.clip(1.0 - np.abs(nx), 0.0, 0.25) / 0.25
    fy = np.clip(1.0 - np.abs(ny), 0.0, 0.22) / 0.22
    mask = (steam_mask * fx * fy)[:, :, None]
    arr[y0:y1, x0:x1, :] = patch * (1.0 - mask) + wall_fill * mask
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))


def main():
    subprocess.run([
        'ffmpeg', '-y', '-i', 'assets/videos/4k/world1_desk.mp4',
        '-frames:v', '1', '-q:v', '1', '/tmp/w1_4k_a.png'
    ], check=True)

    img_a_4k = inpaint_steam(Image.open('/tmp/w1_4k_a.png'))
    img_b_4k = inpaint_steam(Image.open('assets/worlds/4k/world1_desk_b.webp'))

    tiers = [
        ('4k',    (3840, 2160), 86),
        ('1080p', (1920, 1080), 88),
        ('720p',  (1280,  720), 86),
        ('480p',  ( 854,  480), 84),
        ('320p',  ( 568,  320), 82),
        ('240p',  ( 426,  240), 80),
        ('144p',  ( 256,  144), 78),
    ]
    for tier, (tw, th), q in tiers:
        d = f'assets/worlds/{tier}'
        os.makedirs(d, exist_ok=True)
        ra = img_a_4k if (tw, th) == img_a_4k.size else img_a_4k.resize((tw, th), Image.Resampling.LANCZOS)
        rb = img_b_4k if (tw, th) == img_b_4k.size else img_b_4k.resize((tw, th), Image.Resampling.LANCZOS)
        ra.save(f'{d}/world1_desk.webp', 'WEBP', quality=q, method=6)
        rb.save(f'{d}/world1_desk_b.webp', 'WEBP', quality=q, method=6)

    W, H, FPS, N = 256, 384, 24, 288
    y = np.linspace(1.0, 0.0, H, dtype=np.float32)[:, None]
    x = np.linspace(-1.0, 1.0, W, dtype=np.float32)[None, :]
    v_env = np.clip((y - 0.04) / 0.14, 0.0, 1.0) * np.clip((0.96 - y) / 0.34, 0.0, 1.0)
    h_env = np.exp(-((x / (0.34 + 0.38 * y)) ** 2) * 1.45)

    proc = subprocess.Popen([
        'ffmpeg', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
        '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '16',
        '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
        'assets/videos/world1_idle.mp4'
    ], stdin=subprocess.PIPE)

    two_pi = 2.0 * np.pi
    for f in range(N):
        ph = two_pi * (f / N)
        drift1 = 0.22 * np.sin(y * 5.2 - ph * 3.0) + 0.10 * np.cos(y * 9.0 - ph * 5.0 + 1.1)
        drift2 = -0.20 * np.sin(y * 4.4 - ph * 2.0 + 2.0) + 0.12 * np.sin(y * 8.1 - ph * 4.0)
        drift3 = 0.16 * np.cos(y * 6.3 - ph * 4.0 + 0.7) - 0.09 * np.sin(y * 11.0 - ph * 6.0)
        w1 = 0.18 + 0.24 * y
        w2 = 0.22 + 0.28 * y
        w3 = 0.15 + 0.22 * y
        p1 = np.exp(-(((x - drift1) / w1) ** 2))
        p2 = np.exp(-(((x - 0.12 - drift2) / w2) ** 2))
        p3 = np.exp(-(((x + 0.14 - drift3) / w3) ** 2))
        b1 = 0.55 + 0.45 * np.sin(y * 8.5 - ph * 5.0 + x * 2.2)
        b2 = 0.55 + 0.45 * np.cos(y * 6.8 - ph * 4.0 - x * 2.6 + 1.4)
        b3 = 0.50 + 0.50 * np.sin(y * 12.0 - ph * 7.0 + x * 3.1 + 0.5)
        fine = 0.65 + 0.35 * np.sin(y * 17.0 - ph * 9.0 + x * 5.0) * np.cos(y * 13.0 - ph * 6.0 - x * 4.0)
        density = (0.46 * p1 * b1 + 0.36 * p2 * b2 + 0.28 * p3 * b3) * fine * v_env * h_env
        density = np.clip(density * 1.15, 0.0, 1.0)
        val = (density * 235.0).astype(np.uint8)
        frame = np.stack([val, val, val], axis=-1)
        proc.stdin.write(frame.tobytes())

    proc.stdin.close()
    if proc.wait() != 0:
        raise RuntimeError('ffmpeg failed')

    if os.path.exists('assets/videos/1080p/world1_desk.mp4'):
        shutil.copy2('assets/videos/1080p/world1_desk.mp4', 'assets/videos/world1_desk.mp4')

    print('All 16 binary assets built successfully!')


if __name__ == '__main__':
    main()
