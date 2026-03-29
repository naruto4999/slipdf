from ninja import Schema


class CompressPDFRequest(Schema):
    filename: str


class PDFJobResponse(Schema):
    job_id: int
    status: str
