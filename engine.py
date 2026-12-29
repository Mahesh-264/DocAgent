import re
from collections import Counter
from util import output,metric,section,artifact,extract_document,words

STOP=set("the a an and is are of to in on for with about what how why who when where does do did can could should would this that these those at be as by from or it was were been which document explain tell list me".split())
def analyze(v,blob,name):
    pages=extract_document(blob,name) if blob else [v["text"]]
    if not any(p.strip() for p in pages):raise ValueError("Upload a PDF/TXT or paste text.")
    passages=[]
    for i,p in enumerate(pages,1):
        chunks=re.split(r"\n\s*\n|(?<=[.!?])\s+",p)
        for ch in chunks:
            ch=" ".join(ch.split())
            if ch:
                for start in range(0,len(ch),1200):passages.append((i,ch[start:start+1200]))
    query={w for w in words(v["question"]) if w not in STOP}
    ranked=sorted(passages,key=lambda p:len(query&set(words(p[1]))),reverse=True)
    relevant=[p for p in ranked if query&set(words(p[1]))][:6] if query else []
    extract="\n\n".join(f"[Page {i}] {p}" for i,p in relevant)
    if not extract:extract="No matching passages found by keyword search. Try a more specific question."
    summary="\n".join(f"• [Page {i}] {p[:450]}" for i,p in passages[:5])
    terms=Counter(w for p in pages for w in words(p) if w not in STOP and len(w)>3).most_common(8)
    report=f"Extractive overview\n{summary}\n\nSearch results\n{extract}"
    result=output("Document text extracted. Local answers are quoted passages, not generated conclusions.",
        [metric("Pages / text blocks",len(pages)),metric("Words",sum(len(words(p)) for p in pages)),metric("Matches shown",len(relevant))],
        [section("Relevant passages",extract),section("Extractive overview",summary),section("Frequent terms",", ".join(f"{w} ({n})" for w,n in terms))],
        [artifact("document-notes.txt",report)])
    # Relevant excerpts are sent rather than the whole document where possible.
    context_pages=[{"page":i,"text":p} for i,p in (relevant or passages[:20])]
    return result,{"question":v["question"],"passages":context_pages,"overview":summary,"page_count":len(pages)}
