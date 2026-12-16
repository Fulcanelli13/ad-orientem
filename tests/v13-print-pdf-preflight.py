"""Independent Poppler preflight of actual Chromium PDFs.
Not a visual approval: preserves first/middle/last page images for inspection.
"""
import collections
import json
import pathlib
import re
import subprocess
import unicodedata
import xml.etree.ElementTree as ET

root = pathlib.Path("artifacts/v13-print-pdf")
results = []
def normalize(s):
    s = unicodedata.normalize("NFKD", s.casefold()).replace("æ","ae").replace("œ","oe")
    return "".join(c for c in s if not unicodedata.combining(c))
def letters(s):
    return collections.Counter(c for c in normalize(s) if c.isalpha())
for expected in sorted(root.glob("*.expected.json")):
    data = json.loads(expected.read_text())
    name = expected.name.removesuffix(".expected.json")
    pdf = root / (name + ".pdf")
    r = {"name":name,"pass":False}
    results.append(r)
    try:
        xml = subprocess.check_output(["pdftotext","-bbox",str(pdf),"-"], text=True)
        doc = ET.fromstring(xml)
        pages = doc.findall(".//{*}page")
        assert pages, "No PDF pages"
        mm = (210,297) if data["case"]["paper"]=="a4" else (148,210)
        words = []
        outside = []
        for n,page in enumerate(pages,1):
            w,h = float(page.attrib["width"]),float(page.attrib["height"])
            assert abs(w-mm[0]*72/25.4)<3 and abs(h-mm[1]*72/25.4)<3, (n,w,h,mm)
            pw = page.findall(".//{*}word")
            assert pw, f"Blank page {n}"
            for word in pw:
                txt = "".join(word.itertext())
                words.append(txt)
                x0,y0,x1,y1 = (float(word.attrib[k]) for k in ("xMin","yMin","xMax","yMax"))
                if x0 < -1 or y0 < -1 or x1 > w+1 or y1 > h+1:
                    outside.append((n,txt,x0,y0,x1,y1))
        assert not outside, f"Out-of-page text: {outside[:10]}"
        # All alphabetic characters in the article must be recoverable, regardless
        # of PDF two-column reading order or wrapping. Page counters add only digits.
        missing = letters(data["text"]) - letters(" ".join(words))
        extra = letters(" ".join(words)) - letters(data["text"])
        r.update(pages=len(pages),words=len(words),cues=data["cues"],pairs=data["pairs"],missing=dict(missing),extra=dict(extra))
        assert not missing and not extra, f"Text character inventory mismatch: missing={dict(missing)} extra={dict(extra)}"
        for n in sorted({1,(len(pages)+1)//2,len(pages)}):
            subprocess.run(["pdftoppm","-f",str(n),"-l",str(n),"-r","100","-png","-singlefile",str(pdf),str(root/f"{name}-page-{n}")],check=True)
        r["pass"]=True
    except Exception as e:
        r["failure"]=str(e)
report={"passed":sum(r["pass"] for r in results),"total":len(results),"pages":sum(r.get("pages",0) for r in results),"cases":results}
(root/"pdf-preflight.json").write_text(json.dumps(report,indent=2)+"\n")
print(json.dumps(report,indent=2))
assert len(results)==12 and all(r["pass"] for r in results), "PDF preflight failed"
