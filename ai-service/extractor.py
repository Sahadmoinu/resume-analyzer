import io
import os
import shutil
from dataclasses import dataclass, field
from typing import List


@dataclass
class ExtractionResult:
    text: str
    method: str
    page_count: int = 1
    ocr_used: bool = False
    ocr_available: bool = False
    warnings: List[str] = field(default_factory=list)


def is_tesseract_available() -> bool:
    if shutil.which("tesseract"):
        return True
    common_paths = [
        r"C:\Program Files\Tesseract-OCR\tesseract.exe",
        r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe",
    ]
    return any(os.path.exists(p) for p in common_paths)


def _configure_tesseract() -> None:
    try:
        import pytesseract

        if not shutil.which("tesseract"):
            for path in (
                r"C:\Program Files\Tesseract-OCR\tesseract.exe",
                r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe",
            ):
                if os.path.exists(path):
                    pytesseract.pytesseract.tesseract_cmd = path
                    break
    except Exception:
        pass


def _extract_pdf_pymupdf(data: bytes) -> tuple[str, int]:
    import pymupdf

    doc = pymupdf.open(stream=data, filetype="pdf")
    try:
        parts = [page.get_text("text") or "" for page in doc]
        return "\n".join(parts).strip(), len(doc)
    finally:
        doc.close()


def _extract_pdf_pypdf(data: bytes) -> tuple[str, int]:
    from pypdf import PdfReader

    reader = PdfReader(io.BytesIO(data))
    parts = [page.extract_text() or "" for page in reader.pages]
    return "\n".join(parts).strip(), len(reader.pages)


def _extract_pdf_ocr(data: bytes) -> tuple[str, int]:
    import pymupdf
    import pytesseract
    from PIL import Image

    _configure_tesseract()
    doc = pymupdf.open(stream=data, filetype="pdf")
    parts: List[str] = []
    try:
        for page in doc:
            pix = page.get_pixmap(dpi=200)
            img = Image.open(io.BytesIO(pix.tobytes("png")))
            parts.append(pytesseract.image_to_string(img) or "")
        return "\n".join(parts).strip(), len(doc)
    finally:
        doc.close()


def _extract_docx(data: bytes) -> str:
    from docx import Document

    doc = Document(io.BytesIO(data))
    lines: List[str] = []
    for para in doc.paragraphs:
        if para.text.strip():
            lines.append(para.text.strip())
    for table in doc.tables:
        for row in table.rows:
            row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
            if row_text:
                lines.append(row_text)
    return "\n".join(lines).strip()


def _extract_image_ocr(data: bytes) -> str:
    import pytesseract
    from PIL import Image

    _configure_tesseract()
    img = Image.open(io.BytesIO(data))
    return (pytesseract.image_to_string(img) or "").strip()


def extract_text(filename: str, content: bytes) -> ExtractionResult:
    ext = os.path.splitext(filename or "")[1].lower()
    ocr_avail = is_tesseract_available()
    warnings: List[str] = []

    if ext == ".pdf":
        text = ""
        pages = 1
        method = "pymupdf"

        try:
            text, pages = _extract_pdf_pymupdf(content)
        except Exception as exc:
            warnings.append(f"PyMuPDF extraction failed ({exc}); fell back to pypdf.")
            try:
                text, pages = _extract_pdf_pypdf(content)
                method = "pypdf"
            except Exception as exc2:
                warnings.append(f"pypdf extraction failed ({exc2}).")

        if len(text.strip()) < 60:
            if ocr_avail:
                try:
                    ocr_text, pages = _extract_pdf_ocr(content)
                    if len(ocr_text.strip()) > len(text.strip()):
                        return ExtractionResult(
                            text=ocr_text,
                            method="ocr_tesseract",
                            page_count=pages,
                            ocr_used=True,
                            ocr_available=True,
                            warnings=warnings,
                        )
                except Exception as exc:
                    warnings.append(f"OCR fallback failed: {exc}")
            else:
                warnings.append(
                    "This PDF appears scanned or contains very little selectable text. "
                    "Install Tesseract OCR to enable automatic OCR extraction."
                )

        return ExtractionResult(
            text=text,
            method=method,
            page_count=pages,
            ocr_used=False,
            ocr_available=ocr_avail,
            warnings=warnings,
        )

    if ext == ".docx":
        text = _extract_docx(content)
        return ExtractionResult(
            text=text,
            method="python-docx",
            page_count=1,
            ocr_used=False,
            ocr_available=ocr_avail,
            warnings=warnings,
        )

    if ext == ".txt":
        text = content.decode("utf-8", errors="replace").strip()
        return ExtractionResult(
            text=text,
            method="plain-text",
            page_count=1,
            ocr_used=False,
            ocr_available=ocr_avail,
            warnings=warnings,
        )

    if ext in (".png", ".jpg", ".jpeg", ".webp"):
        if not ocr_avail:
            raise ValueError(
                "Image resumes require Tesseract OCR to be installed on the server. "
                "Please upload a PDF, DOCX, or TXT file instead."
            )
        text = _extract_image_ocr(content)
        return ExtractionResult(
            text=text,
            method="ocr_tesseract_image",
            page_count=1,
            ocr_used=True,
            ocr_available=True,
            warnings=warnings,
        )

    raise ValueError(f"Unsupported file type '{ext}'. Allowed formats: PDF, DOCX, TXT (and images with OCR).")
