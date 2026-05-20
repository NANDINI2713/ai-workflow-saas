import { internalAction } from "./_generated/server";
export const runLLMJob = internalAction(async (ctx, { jobId, prompt }) => {
  // Call your FastAPI endpoint or OpenAI directly
  const result = await fetch(process.env.BACKEND_URL + "/jobs/run", {
    method: "POST",
    body: JSON.stringify({ jobId, prompt })
  });
  // Update job status in Convex DB
});