import { JOBS_BASE_PATH } from "../constants";
import { apiRequest } from "./client";

export type JobStatus = {
  id: number;
  status: string;
  operation: string;
  result_key?: string | null;
  error_message?: string | null;
};

export async function getJobStatus(jobId: number): Promise<JobStatus> {
  return apiRequest<JobStatus>({
    path: `${JOBS_BASE_PATH}/${jobId}/`,
    method: "GET",
  });
}
