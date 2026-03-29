from ninja import Schema


class JobStatusResponse(Schema):
    id: int
    status: str
    operation: str
    result_key: str | None = None
    error_message: str | None = None
