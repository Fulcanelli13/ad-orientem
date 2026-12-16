"""Impose sequential A5 PDF as A4 landscape duplex, left binding.
Requires PyMuPDF. Print actual size, duplex short-edge, no further booklet mode.
"""
import argparse
import json
from pathlib import Path
import pymupdf as fitz

PT = 72 / 25.4
A4 = (297 * PT, 210 * PT)
A5 = (148 * PT, 210 * PT)

def plan(count):
    if count < 1:
        raise ValueError('Empty document')
    padded = (count + 3) // 4 * 4
    sides = []
    for i in range(padded // 4):
        for pair in [(padded - 2*i, 1 + 2*i), (2 + 2*i, padded - 1 - 2*i)]:
            sides.append([n if n <= count else None for n in pair])
    return sides

def impose(source, destination):
    source, destination = Path(source), Path(destination)
    if source.resolve() == destination.resolve():
        raise ValueError('Source and destination must differ')
    with fitz.open(source) as doc, fitz.open() as out:
        sides = plan(len(doc))
        for page in doc:
            if page.rotation or abs(page.rect.width-A5[0])>3 or abs(page.rect.height-A5[1])>3:
                raise ValueError('Only unrotated A5 portrait pages are accepted')
        for pair in sides:
            side = out.new_page(width=A4[0], height=A4[1])
            for col,n in enumerate(pair):
                if n is not None:
                    slot=fitz.Rect(col*A4[0]/2,0,(col+1)*A4[0]/2,A4[1])
                    if doc[n-1].get_contents():
                        side.show_pdf_page(slot, doc, n-1, keep_proportion=True)
        out.set_metadata({'title':source.stem+' — A4 duplex booklet'})
        out.save(destination,garbage=4,deflate=True)
    return {'source_pages':sum(n is not None for p in sides for n in p),'sheets':len(sides)//2,'sides':sides,'duplex':'short-edge','scale':'actual size'}

if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source');parser.add_argument('destination')
    args=parser.parse_args()
    print(json.dumps(impose(args.source,args.destination),indent=2))
