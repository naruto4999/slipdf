from ninja import Router

from apps.jobs.schemas import JobStatusResponse

router = Router(tags=["jobs"])


@router.get("/api/v1/jobs/{job_id}/", response=JobStatusResponse)
def get_job_status(request, job_id: int) -> JobStatusResponse:
    return JobStatusResponse(
        id=job_id,
        status="pending",
        operation="placeholder",
        result_key=None,
        error_message=None,
    )
