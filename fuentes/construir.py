#!/usr/bin/env python3
"""Arma cada herramienta en un único index.html a partir de fuentes/_comun y fuentes/<herramienta>.

Uso: python3 fuentes/construir.py
"""
import json
import pathlib

RAIZ = pathlib.Path(__file__).resolve().parent
REPO = RAIZ.parent
COMUN = RAIZ / "_comun"


def leer(p):
    return (p).read_text(encoding="utf-8")


def config(carpeta):
    js = leer(carpeta / "config.js")
    ins = carpeta / "instrucciones.md"
    if ins.exists():
        js = js.replace("{{INSTRUCCIONES}}", json.dumps(leer(ins), ensure_ascii=False).replace("<", "\\u003c"))
    return js


def construir(carpeta):
    meta = json.loads(leer(carpeta / "meta.json"))
    html = leer(COMUN / "plantilla.html")
    piezas = {
        "TITULO": meta["titulo"],
        "LEMA": meta["lema"],
        "BUSQUEDA": meta["busqueda"],
        "FUENTES": meta["fuentes"],
        "AYUDA_CORTA": meta["ayuda_corta"],
        "CSS_HERRAMIENTA": leer(carpeta / "tema.css"),
        "CSS_BASE": leer(COMUN / "base.css"),
        "CSS_VISUAL": leer(carpeta / "visual.css"),
        "VISUAL": leer(carpeta / "visual.html"),
        "CONFIG": config(carpeta),
        "MOTOR": leer(COMUN / "motor.js"),
    }
    for k, v in piezas.items():
        html = html.replace("{{" + k + "}}", v)
    salida = REPO / meta["salida"] / "index.html"
    salida.parent.mkdir(parents=True, exist_ok=True)
    salida.write_text(html, encoding="utf-8")
    print("construido", salida.relative_to(REPO))


for c in sorted(RAIZ.iterdir()):
    if c.is_dir() and (c / "meta.json").exists():
        construir(c)
