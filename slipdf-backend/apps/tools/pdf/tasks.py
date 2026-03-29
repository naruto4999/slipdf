from celery import shared_task


@shared_task(name="apps.tools.pdf.compress_placeholder")
def compress_pdf_task(job_id: int) -> dict[str, int | str]:
    return {"job_id": job_id, "status": "pending"}
