import { PDF_BASE_PATH } from "../constants";
import { apiRequest } from "./client";

export type PDFJobResponse = {
  job_id: number;
  status: string;
};

export async function enqueueCompression(filename: string): Promise<PDFJobResponse> {
  return apiRequest<PDFJobResponse>({
    path: `${PDF_BASE_PATH}/compress/`,
    method: "POST",
    body: JSON.stringify({ filename }),
  });
}
