from apps.jobs.models import Job


class JobService:
    def create_job(self, operation: str, source_key: str = "") -> Job:
        return Job.objects.create(operation=operation, source_key=source_key)

    def mark_running(self, job: Job) -> Job:
        job.status = Job.Status.RUNNING
        job.save(update_fields=["status", "updated_at"])
        return job

    def mark_done(self, job: Job, result_key: str) -> Job:
        job.status = Job.Status.DONE
        job.result_key = result_key
        job.save(update_fields=["status", "result_key", "updated_at"])
        return job

    def mark_failed(self, job: Job, error_message: str) -> Job:
        job.status = Job.Status.FAILED
        job.error_message = error_message
        job.save(update_fields=["status", "error_message", "updated_at"])
        return job
