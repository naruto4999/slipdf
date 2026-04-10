import { PDF_BASE_PATH } from "../constants";
import { apiRequest } from "./client";

export type PDFJobResponse = {
  job_id: string;
  status: string;
};

export interface ServerAssistedHandoff {
  session_id: string;
  handoff_url: string;
}

/**
 * Initiates a server-assisted handoff for a given file.
 * Returns a session ID and a handoff URL to continue on the server.
 */
export async function initiateServerHandoff(file: File): Promise<ServerAssistedHandoff> {
  // Placeholder: in the future, this will upload the file and return a job/session ID
  const formData = new FormData();
  formData.append("file", file);

  // For Phase 2, this is a typed placeholder
  console.log("Placeholder: Initiating server handoff for", file.name);
  
  return {
    session_id: crypto.randomUUID(),
    handoff_url: `/server-assisted/session/${crypto.randomUUID()}`,
  };
}

/**
 * Checks server capability for specific PDF operations.
 */
export async function checkServerCapability(operation: string): Promise<{ supported: boolean }> {
  return apiRequest<{ supported: boolean }>({
    path: `${PDF_BASE_PATH}/capabilities/${operation}`,
    method: "GET",
  });
}

export async function enqueueCompression(filename: string): Promise<PDFJobResponse> {
  return apiRequest<PDFJobResponse>({
    path: `${PDF_BASE_PATH}/compress/`,
    method: "POST",
    body: JSON.stringify({ filename }),
  });
}
