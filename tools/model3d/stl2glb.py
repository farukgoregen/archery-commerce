"""STL parçalarından montajlı tek GLB üretir (ADR-0014). Yalnızca Python standart kütüphanesi.

Kullanım:
    python tools/model3d/stl2glb.py assets/3d/ok-cantasi src/ArcheryCommerce.Web/wwwroot/3d/ok-cantasi.glb

Klasördeki montaj.json parça listesini, dosyaları, dönüşleri ve konumları verir.
Her parça ayrı adlı düğüm + ayrı malzeme olur; etiket ve ayırma yönü düğümün 'extras' alanına yazılır.
Kök düğüm Z-yukarı montajı glTF'nin Y-yukarı eksenine çevirir.
"""
import json
import math
import os
import struct
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import uretec  # noqa: E402

KIRILMA = math.cos(math.radians(30))  # bundan keskin kenarlar düz gölgelenir


def stl_oku(yol):
    b = open(yol, "rb").read()
    n = struct.unpack("<I", b[80:84])[0]
    if 84 + n * 50 != len(b):
        raise SystemExit(f"{yol}: yalnızca ikili (binary) STL destekleniyor")
    ucgenler = []
    for i in range(n):
        v = struct.unpack("<9f", b[84 + i * 50 + 12:84 + i * 50 + 48])
        ucgenler.append((v[0:3], v[3:6], v[6:9]))
    return ucgenler


def cikar(a, b):
    return (a[0] - b[0], a[1] - b[1], a[2] - b[2])


def capraz(u, v):
    return (u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0])


def birim(v):
    l = math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) or 1.0
    return (v[0] / l, v[1] / l, v[2] / l)


def ag_kur(ucgenler):
    """Noktaları birleştirir, kırılma açısına göre köşe normali hesaplar. (konumlar, normaller, indisler) döner."""
    anahtar = {}
    noktalar = []
    yuzler = []  # (i0, i1, i2, normal, alan)
    for tri in ucgenler:
        idx = []
        for p in tri:
            k = (round(p[0], 4), round(p[1], 4), round(p[2], 4))
            if k not in anahtar:
                anahtar[k] = len(noktalar)
                noktalar.append(k)
            idx.append(anahtar[k])
        if idx[0] == idx[1] or idx[1] == idx[2] or idx[0] == idx[2]:
            continue
        c = capraz(cikar(tri[1], tri[0]), cikar(tri[2], tri[0]))
        alan = math.sqrt(c[0] ** 2 + c[1] ** 2 + c[2] ** 2)
        if alan < 1e-9:
            continue
        yuzler.append((idx[0], idx[1], idx[2], birim(c), alan))

    komsu = [[] for _ in noktalar]
    for fi, f in enumerate(yuzler):
        for i in f[:3]:
            komsu[i].append(fi)

    konum, normal, indis, kopya = [], [], [], {}
    for f in yuzler:
        for i in f[:3]:
            s = [0.0, 0.0, 0.0]
            for gi in komsu[i]:
                g = yuzler[gi]
                if g[3][0] * f[3][0] + g[3][1] * f[3][1] + g[3][2] * f[3][2] >= KIRILMA:
                    s[0] += g[3][0] * g[4]; s[1] += g[3][1] * g[4]; s[2] += g[3][2] * g[4]
            n = birim(s)
            nk = (i, round(n[0] * 127), round(n[1] * 127), round(n[2] * 127))
            if nk not in kopya:
                kopya[nk] = len(konum)
                konum.append(noktalar[i])
                normal.append(nk[1:])
            indis.append(kopya[nk])
    return konum, normal, indis


def donus_matrisi(adimlar):
    m = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
    for eksen, derece in adimlar:
        a = math.radians(derece); c, s = math.cos(a), math.sin(a)
        r = {"x": [[1, 0, 0], [0, c, -s], [0, s, c]],
             "y": [[c, 0, s], [0, 1, 0], [-s, 0, c]],
             "z": [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[eksen]
        m = [[sum(r[i][k] * m[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
    return [[round(v, 10) for v in satir] for satir in m]


def hizala(b, n=4):
    return b + b"\x00" * ((n - len(b) % n) % n)


def main():
    klasor, cikti = sys.argv[1], sys.argv[2]
    montaj = json.load(open(os.path.join(klasor, "montaj.json"), encoding="utf-8"))
    ikili = bytearray()
    gorunumler, erisimciler, aglar, dugumler, malzemeler = [], [], [], [], []

    def gorunum(veri, hedef):
        ofs = len(ikili)
        ikili.extend(hizala(veri))
        gorunumler.append({"buffer": 0, "byteOffset": ofs, "byteLength": len(veri), "target": hedef})
        return len(gorunumler) - 1

    js = montaj.get("motif_kaynagi")
    motifler = uretec.motif_tanimlari(os.path.join(klasor, js)) if js else {}

    def kaynak(p):
        u = p.get("uret")
        if not u:
            return stl_oku(os.path.join(klasor, p["dosya"]))
        if u == "motif":
            m = p["motif"]
            if m not in motifler:
                raise SystemExit(f"motif bulunamadı: {m}")
            t = uretec.motif_plaket(motifler[m], p["katman"])
            k = p.get("kivir")
            return uretec.kivir(t, k["merkez"], k["yaricap"], k["z"], k.get("yon", -1)) if k else t
        if u == "ok":
            return uretec.ok_parcasi(p["parca"], motifler.get("temren"))
        raise SystemExit(f"bilinmeyen üretim: {u}")

    for p in montaj["parcalar"]:
        konum, normal, indis = ag_kur(kaynak(p))
        if not indis:
            print(f"{p['ad']}: boş (bu motifte bu katman yok), atlandı")
            continue
        kv = struct.pack(f"<{len(konum) * 3}f", *[c for k in konum for c in k])
        nv = b"".join(struct.pack("<3bx", *n) for n in normal)
        buyuk = len(konum) > 65535
        iv = struct.pack(f"<{len(indis)}{'I' if buyuk else 'H'}", *indis)
        mn = [min(k[i] for k in konum) for i in range(3)]
        mx = [max(k[i] for k in konum) for i in range(3)]
        g_k, g_n, g_i = gorunum(kv, 34962), gorunum(nv, 34962), gorunum(iv, 34963)
        gorunumler[g_n]["byteStride"] = 4
        erisimciler += [
            {"bufferView": g_k, "componentType": 5126, "count": len(konum), "type": "VEC3", "min": mn, "max": mx},
            {"bufferView": g_n, "componentType": 5120, "normalized": True, "count": len(normal), "type": "VEC3"},
            {"bufferView": g_i, "componentType": 5125 if buyuk else 5123, "count": len(indis), "type": "SCALAR"},
        ]
        a = len(erisimciler)
        malzemeler.append({"name": p["ad"], "pbrMetallicRoughness": {"baseColorFactor": [0.55, 0.36, 0.2, 1], "metallicFactor": 0, "roughnessFactor": 0.7}})
        aglar.append({"name": p["ad"], "primitives": [{"attributes": {"POSITION": a - 3, "NORMAL": a - 2}, "indices": a - 1, "material": len(malzemeler) - 1}]})
        r = donus_matrisi(p.get("donus", []))
        t = p.get("konum", [0, 0, 0])
        matris = [r[0][0], r[1][0], r[2][0], 0, r[0][1], r[1][1], r[2][1], 0, r[0][2], r[1][2], r[2][2], 0, t[0], t[1], t[2], 1]
        dugumler.append({"name": p["ad"], "mesh": len(aglar) - 1, "matrix": matris,
                         "extras": {k: v for k, v in {"etiket": p.get("etiket", p["ad"]), "ayir": p.get("ayir", [0, 0, 0]),
                                    "renk": p.get("renk"), "grup": p.get("grup"), "kosul": p.get("kosul")}.items() if v is not None}})
        print(f"{p['ad']}: {len(indis) // 3} üçgen, {len(konum)} köşe")

    kok = {"extras": {"gruplar": montaj.get("gruplar", {}), "secimler": montaj.get("secimler", {}), "renkEtiketleri": montaj.get("renk_etiketleri", {}),
                      **({"isimAlani": montaj["isim_alani"]} if "isim_alani" in montaj else {})},
           "name": montaj["urun"], "children": list(range(len(dugumler))), "rotation": [-math.sqrt(0.5), 0, 0, math.sqrt(0.5)], "scale": [0.001, 0.001, 0.001]}
    dugumler.append(kok)
    gltf = {
        "asset": {"version": "2.0", "generator": "ArcheryCommerce stl2glb"},
        "extensionsUsed": ["KHR_mesh_quantization"], "extensionsRequired": ["KHR_mesh_quantization"],
        "scene": 0, "scenes": [{"nodes": [len(dugumler) - 1]}], "nodes": dugumler, "meshes": aglar,
        "materials": malzemeler, "accessors": erisimciler, "bufferViews": gorunumler,
        "buffers": [{"byteLength": len(ikili)}],
    }
    js = hizala(json.dumps(gltf, ensure_ascii=False, separators=(",", ":")).encode("utf-8"), 4)
    js = js[:len(js.rstrip(b"\x00"))] + b" " * (len(js) - len(js.rstrip(b"\x00")))
    toplam = 12 + 8 + len(js) + 8 + len(ikili)
    with open(cikti, "wb") as f:
        f.write(struct.pack("<4sII", b"glTF", 2, toplam))
        f.write(struct.pack("<I4s", len(js), b"JSON")); f.write(js)
        f.write(struct.pack("<I4s", len(ikili), b"BIN\x00")); f.write(ikili)
    print(f"yazıldı: {cikti} ({toplam / 1024 / 1024:.2f} MB)")


if __name__ == "__main__":
    main()
