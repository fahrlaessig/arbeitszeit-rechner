#!/usr/bin/env python3
"""Trägt die SHA-256-Hashes des eingebetteten <style> und <script> in die CSP von index.html ein.
Nach jeder Änderung an Style oder Skript ausführen: python3 csp-hash.py"""
import base64, hashlib, re, pathlib
p = pathlib.Path(__file__).with_name('index.html')
s = p.read_text()
h = lambda t: "'sha256-" + base64.b64encode(hashlib.sha256(t.encode()).digest()).decode() + "'"
css = re.search(r'<style>(.*?)</style>', s, re.S).group(1)
js = re.search(r'<script>(.*?)</script>', s, re.S).group(1)
s = re.sub(r"script-src [^;]+;", f"script-src {h(js)};", s, count=1)
s = re.sub(r"style-src [^;]+;", f"style-src {h(css)};", s, count=1)
p.write_text(s)
print('CSP aktualisiert')
