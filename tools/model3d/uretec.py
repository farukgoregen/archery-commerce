"""Koddan üretilen 3D parçalar (ADR-0014): kilim motifi kabartma plaketleri ve parçalı ok.
Çıktı: üçgen listesi [(p0, p1, p2), ...], mm cinsinden; stl2glb.py bunları STL üçgenleri gibi işler.
Motif tanımları wwwroot/js/motifler.js dosyasından okunur: 2B çizimle 3B kabartma aynı kaynaktan gelir.
"""
import math
import re

# ---------------------------------------------------------------- temel geometri

def _alan2(poly):
    return sum(poly[i][0] * poly[(i + 1) % len(poly)][1] - poly[(i + 1) % len(poly)][0] * poly[i][1] for i in range(len(poly))) / 2


def _icinde(p, a, b, c):
    def s(p1, p2, p3):
        return (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1])
    d1, d2, d3 = s(p, a, b), s(p, b, c), s(p, c, a)
    return not ((d1 < 0 or d2 < 0 or d3 < 0) and (d1 > 0 or d2 > 0 or d3 > 0))


def ucgenle(poly):
    """Basit çokgeni kulak kırpma ile üçgenler (saat yönünün tersine döner)."""
    pts = [tuple(p) for p in poly]
    # ardışık tekrarları ve kapanış tekrarını at
    temiz = []
    for p in pts:
        if not temiz or abs(p[0] - temiz[-1][0]) + abs(p[1] - temiz[-1][1]) > 1e-9:
            temiz.append(p)
    if len(temiz) > 1 and abs(temiz[0][0] - temiz[-1][0]) + abs(temiz[0][1] - temiz[-1][1]) < 1e-9:
        temiz.pop()
    pts = temiz
    if _alan2(pts) < 0:
        pts = pts[::-1]
    idx = list(range(len(pts)))
    out, guard = [], 0
    while len(idx) > 3 and guard < 10000:
        guard += 1
        kesildi = False
        for k in range(len(idx)):
            i0, i1, i2 = idx[k - 1], idx[k], idx[(k + 1) % len(idx)]
            a, b, c = pts[i0], pts[i1], pts[i2]
            if (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) <= 1e-12:
                continue
            if any(_icinde(pts[j], a, b, c) for j in idx if j not in (i0, i1, i2)):
                continue
            out.append((a, b, c)); idx.pop(k); kesildi = True
            break
        if not kesildi:
            break
    if len(idx) == 3:
        out.append(tuple(pts[i] for i in idx))
    return out, pts


def yukselt(poly, z0, z1):
    """2B çokgeni z0..z1 arasında prizmaya çevirir."""
    tris, pts = ucgenle(poly)
    out = []
    for a, b, c in tris:
        out.append(((a[0], a[1], z1), (b[0], b[1], z1), (c[0], c[1], z1)))
        out.append(((a[0], a[1], z0), (c[0], c[1], z0), (b[0], b[1], z0)))
    for i in range(len(pts)):
        a, b = pts[i], pts[(i + 1) % len(pts)]
        out.append(((a[0], a[1], z0), (b[0], b[1], z0), (b[0], b[1], z1)))
        out.append(((a[0], a[1], z0), (b[0], b[1], z1), (a[0], a[1], z1)))
    return out


def serit(a, b, w, z0, z1):
    """a-b doğru parçası boyunca, uçları w/2 uzatılmış dikdörtgen prizma (birleşimler kapalı kalır)."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    l = math.hypot(dx, dy) or 1
    ux, uy = dx / l * w / 2, dy / l * w / 2
    nx, ny = -uy, ux
    poly = [(a[0] - ux + nx, a[1] - uy + ny), (a[0] - ux - nx, a[1] - uy - ny), (b[0] + ux - nx, b[1] + uy - ny), (b[0] + ux + nx, b[1] + uy + ny)]
    return yukselt(poly, z0, z1)


def torna(profil, n=24, z_ekseni=True):
    """(r, z) profilini z ekseni etrafında döndürür. Profil uçlarında r=0 ise kapak kendiliğinden oluşur."""
    out = []
    for i in range(n):
        a0, a1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
        c0, s0, c1, s1 = math.cos(a0), math.sin(a0), math.cos(a1), math.sin(a1)
        for (r0, z0), (r1, z1) in zip(profil, profil[1:]):
            p00, p01 = (r0 * c0, r0 * s0, z0), (r0 * c1, r0 * s1, z0)
            p10, p11 = (r1 * c0, r1 * s0, z1), (r1 * c1, r1 * s1, z1)
            if r0 > 1e-9:
                out.append((p00, p01, p11))
            if r1 > 1e-9:
                out.append((p00, p11, p10))
    return out


def donustur(tris, f):
    return [tuple(f(p) for p in t) for t in tris]


def incelt(tris, maks):
    """Uzun kenarlı üçgenleri böler (kıvırmadan önce)."""
    out, yigin = [], list(tris)
    while yigin:
        a, b, c = yigin.pop()
        kenar = [(math.dist(a, b), 0), (math.dist(b, c), 1), (math.dist(c, a), 2)]
        l, k = max(kenar)
        if l <= maks:
            out.append((a, b, c)); continue
        if k == 0:
            m = tuple((a[i] + b[i]) / 2 for i in range(3)); yigin += [(a, m, c), (m, b, c)]
        elif k == 1:
            m = tuple((b[i] + c[i]) / 2 for i in range(3)); yigin += [(a, b, m), (a, m, c)]
        else:
            m = tuple((c[i] + a[i]) / 2 for i in range(3)); yigin += [(a, b, m), (m, b, c)]
    return out


# ---------------------------------------------------------------- motifler (motifler.js ile aynı kaynak)

def motif_tanimlari(js_yolu):
    s = open(js_yolu, encoding="utf-8").read()
    govde = s[s.index("const M = {"):s.index("const mirX")]
    tanim = {}
    for m in re.finditer(r"^\s{4}(\w+): \{ ad: \"([^\"]+)\".*?parts: \[(.*?\}) \] \},?\s*$", govde, re.S | re.M):
        parcalar = []
        for p in re.finditer(r"\{ t: \"(\w+)\"((?:, m[xy]: 1)*), (p|d): (\[.*?\]) \}", m.group(3)):
            parcalar.append({"t": p.group(1), "mx": "mx: 1" in p.group(2), "my": "my: 1" in p.group(2), p.group(3): eval(p.group(4), {}, {})})
        tanim[m.group(1)] = {"ad": m.group(2), "parcalar": parcalar}
    return tanim


def _varyant(pts, mx, my):
    out = [pts]
    if mx:
        out.append([(48 - x, y) for x, y in pts])
    if my:
        out += [[(x, 48 - y) for x, y in v] for v in list(out)]
    return out


def motif_katmanlari(tanim):
    """48'lik ızgarada dolgu çokgenleri, çizgiler ve göz noktaları (motifler.js motif() ile aynı mantık)."""
    dolgu, cizgi, goz = [], [], []
    for p in tanim["parcalar"]:
        if p["t"] == "half":
            h = [tuple(q) for q in p["p"]]; o = [(48 - x, y) for x, y in h]
            dolgu.append(h + o[::-1][1:]); cizgi += [h, o]
        elif p["t"] == "poly":
            for v in _varyant([tuple(q) for q in p["p"]], p["mx"], p["my"]):
                dolgu.append(v); cizgi.append(v + [v[0]])
        elif p["t"] == "line":
            for v in _varyant([tuple(q) for q in p["p"]], p["mx"], p["my"]):
                cizgi.append(v)
        elif p["t"] == "dot":
            x, y, r = p["d"]
            for v in _varyant([(x, y)], p["mx"], p["my"]):
                cx, cy = v[0]; goz.append([(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)])
    return dolgu, cizgi, goz


def motif_plaket(tanim, katman, boy=36.0, kenar=42.0, kalinlik=2.0):
    """Düz plaket (yerel XY, +Z dışarı). katman: 'madalyon' | 'zemin' | 'isleme'."""
    s = boy / 48.0
    to = lambda p: ((p[0] - 24) * s, (24 - p[1]) * s)  # ızgara y aşağı → plaket y yukarı
    if katman == "madalyon":
        h, c = kenar / 2, kenar / 2 * 0.3
        sekiz = [(h - c, -h), (h, -h + c), (h, h - c), (h - c, h), (-h + c, h), (-h, h - c), (-h, -h + c), (-h + c, -h)]
        tris = yukselt(sekiz, 0, kalinlik)
        # kenar çerçevesi: madalyonun dış hattında ince kabarık şerit
        ic = [(x * 0.9, y * 0.9) for x, y in sekiz]
        for i in range(len(ic)):
            tris += serit(ic[i], ic[(i + 1) % len(ic)], 1.2, kalinlik, kalinlik + 0.8)
        return tris
    dolgu, cizgi, goz = motif_katmanlari(tanim)
    tris = []
    if katman == "zemin":
        for poly in dolgu:
            tris += yukselt([to(p) for p in poly], kalinlik, kalinlik + 1.0)
    else:
        w = 2.0 * s
        for hat in cizgi:
            q = [to(p) for p in hat]
            for a, b in zip(q, q[1:]):
                tris += serit(a, b, w, kalinlik, kalinlik + 2.0)
        for d in goz:
            tris += yukselt([to(p) for p in d], kalinlik, kalinlik + 2.4)
    return tris


def kivir(tris, merkez, yaricap, z0, yon=-1):
    """Düz plaketi gövde diliminin (dikey silindir) dış yüzüne sarar.
    Yerel x → yay boyunca, y → yukarı (z), z → yüzeyden dışarı. yon=-1: -x tarafı."""
    tris = incelt(tris, 3.0)
    cx, cy = merkez
    def f(p):
        a = p[0] / yaricap; r = yaricap + p[2]
        return (cx + yon * r * math.cos(a), cy + yon * r * math.sin(a), z0 + p[1])
    return donustur(tris, f)


# ---------------------------------------------------------------- ok (uç z=0'da, aşağı bakar; gez yukarıda)

OK = {"boy": 760.0, "r": 4.0}


def ok_parcasi(ad, temren_tanim=None):
    L, r = OK["boy"], OK["r"]
    if ad == "uc":
        # bıçak: temren motifinin yarım hattından (ızgara y=3 sivri uç, y=30 taban), iki bıçak çapraz
        half = [(24, 3), (37, 21), (30, 22), (28, 30), (24, 30)]
        if temren_tanim:
            for p in temren_tanim["parcalar"]:
                if p["t"] == "half":
                    half = [tuple(q) for q in p["p"]]; break
        sx, sy, y0 = 0.62, 1.25, min(y for _, y in half)
        prof = [((x - 24) * sx, (y - y0) * sy) for x, y in half]
        prof = prof + [(-x, z) for x, z in prof[::-1][1:-1]]
        tris = []
        for aci in (0, math.pi / 2):
            blade = yukselt(prof, -0.8, 0.8)  # yerel XY düzleminde; y = ok ekseni
            ca, sa = math.cos(aci), math.sin(aci)
            tris += donustur(blade, lambda p: (p[0] * ca - p[2] * sa, p[0] * sa + p[2] * ca, p[1]))
        boy = (max(y for _, y in half) - y0) * sy
        tris += torna([(0, boy - 6), (r + 0.9, boy - 3), (r + 0.9, boy + 22), (r + 0.4, boy + 26), (0, boy + 26)], 20)
        return tris
    if ad == "govde":
        return torna([(0, 52), (r, 52), (r, L - 16), (0, L - 16)], 20)
    if ad in ("tuyler", "horoz"):
        kanat = [(r - 0.5, L - 128), (r + 4, L - 124), (r + 13, L - 92), (r + 16, L - 58), (r + 14, L - 34), (r - 0.5, L - 26)]
        acilar = [math.radians(120), math.radians(240)] if ad == "tuyler" else [math.radians(0)]
        tris = []
        for aci in acilar:
            k = yukselt(kanat, -0.55, 0.55)  # yerel: x = yarıçap yönü, y = ok ekseni, z = kalınlık
            ca, sa = math.cos(aci), math.sin(aci)
            tris += donustur(k, lambda p: (p[0] * ca - p[2] * sa, p[0] * sa + p[2] * ca, p[1]))
        # tüy dibi sargısı (yalnız tüylerde)
        if ad == "tuyler":
            tris += torna([(0, L - 134), (r + 0.5, L - 134), (r + 0.5, L - 128), (0, L - 128)], 20)
            tris += torna([(0, L - 26), (r + 0.5, L - 26), (r + 0.5, L - 20), (0, L - 20)], 20)
        return tris
    if ad == "gez":
        tris = torna([(0, L - 18), (r + 0.6, L - 18), (r + 0.6, L - 9), (0, L - 9)], 20)
        for y0 in (-r - 0.6, 1.5):
            tris += yukselt([(-r - 0.6, y0), (r + 0.6, y0), (r + 0.6, y0 + (r + 0.6 - 1.5)), (-r - 0.6, y0 + (r + 0.6 - 1.5))], L - 9, L)
        return tris
    raise SystemExit(f"bilinmeyen ok parçası: {ad}")
