from ninja import Router

from apps.tools.pdf.schemas import CompressPDFRequest, PDFJobResponse

router = Router(tags=["pdf"])


@router.post("/api/v1/pdf/compress/", response=PDFJobResponse)
def enqueue_compress(request, payload: CompressPDFRequest) -> PDFJobResponse:
    return PDFJobResponse(job_id=1, status=f"queued:{payload.filename}")
