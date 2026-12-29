import io
import re

def output(summary, metrics=None, sections=None, artifacts=None, table=None, chart=None):
    return {"summary":summary,"metrics":metrics or [],"sections":sections or [],
            "artifacts":artifacts or [],"table":table,"chart":chart}

def metric(label,value):
    return {"label":label,"value":str(value)}

def section(title,body):
    return {"title":title,"body":str(body)}

def artifact(filename,content):
    return {"filename":filename,"content":str(content)}

def extract_document(blob,name):
    if name.lower().endswith(".pdf"):
        from pypdf import PdfReader
        try:
            reader = PdfReader(io.BytesIO(blob))
            if reader.is_encrypted:
                raise ValueError("Encrypted PDFs are not supported.")
            if len(reader.pages)>100:
                raise ValueError("Use a PDF with 100 pages or fewer.")
            pages = [page.extract_text() or "" for page in reader.pages]
        except ValueError:
            raise
        except Exception:
            raise ValueError("Could not read this PDF. Try a text-based PDF or TXT file.") from None
    else:
        try:
            pages = [blob.decode("utf-8-sig")]
        except UnicodeDecodeError:
            raise ValueError("Use a UTF-8 encoded text file.") from None
    if sum(len(p) for p in pages)>250_000:
        raise ValueError("Document text is too large; use a shorter file.")
    if not any(p.strip() for p in pages):
        raise ValueError("No text found. Scanned/image-only PDFs require OCR, which is not included.")
    return pages

def words(text):
    return re.findall(r"[a-z0-9]+(?:[+#.][a-z0-9+#.]*)?", text.lower())
