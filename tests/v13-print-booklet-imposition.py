"""Verify imposition of the actual native browser-generated booklet PDFs."""
from collections import Counter
from pathlib import Path
import json
import sys
import pymupdf as fitz
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from impose_a5_booklet import A4, plan, impose
assert plan(4)==[[4,1],[2,3]]
assert plan(5)==[[None,1],[2,None],[None,3],[4,5]]
for n in range(1,201):
    p=plan(n)
    assert sorted(x for s in p for x in s if x is not None)==list(range(1,n+1))
    assert len(p)==2*((n+3)//4)
root=Path("artifacts/v13-print-pdf")
out=root/"imposed"
out.mkdir(exist_ok=True)
reports=[]
def inventory(s):
    return Counter(s.replace("\n","").replace(" ",""))
for f in sorted(root.glob("*book*.pdf")):
    destination=out/(f.stem+"-imposed.pdf")
    p=impose(f,destination)
    with fitz.open(f) as src, fitz.open(destination) as dst:
        assert len(dst)==len(p["sides"])
        for i,side in enumerate(p["sides"]):
            assert abs(dst[i].rect.width-A4[0])<1 and abs(dst[i].rect.height-A4[1])<1
            for j,n in enumerate(side):
                clip=fitz.Rect(j*A4[0]/2,0,(j+1)*A4[0]/2,A4[1])
                text=dst[i].get_text(clip=clip)
                assert inventory(text)==inventory(src[n-1].get_text() if n else ""), (f.name,i,j,n)
        for i in sorted({0,1,len(dst)//2,len(dst)-1}):
            dst[i].get_pixmap(matrix=fitz.Matrix(1.25,1.25)).save(out/(f.stem+f"-side-{i+1}.png"))
    reports.append({"source":f.name,**p})
assert len(reports)==2
(out/"imposition-report.json").write_text(json.dumps(reports,indent=2)+"\n")
print(json.dumps(reports,indent=2))
print("PASS 200 page-count plans and 2 actual booklet PDFs, all half-sheet character inventories")
