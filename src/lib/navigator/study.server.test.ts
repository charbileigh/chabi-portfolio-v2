import { describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {} }));
import { handleStudyRequest, type StudyStore } from "./study.server";
import { planFor } from "./study";

const CODE = "abcdef0123456789";
function memoryStore() {
  const tasks: Parameters<StudyStore["saveTask"]>[0][] = [];
  const store: StudyStore = {
    invite: async code => code === CODE ? { participant: "P2", planIndex: 1 } : null,
    start: async () => {},
    recorded: async () => tasks.map(row => row.taskId),
    saveTask: async row => { if (tasks.some(item => item.taskId === row.taskId)) return false; tasks.push(row); return true; },
    saveFeedback: async () => true,
  };
  return { store, tasks };
}
const post = (body: unknown, store: StudyStore) => handleStudyRequest(new Request("http://x/api", { method: "POST", body: JSON.stringify(body) }), store);
const counts = { elapsedMs: 12000, clicks: 3, queries: 1, corrections: 0, modelCalls: 0 };

describe("study endpoint", () => {
  it("saves nothing without a valid invitation", async () => {
    const { store, tasks } = memoryStore();
    const first = planFor(1)[0]!;
    const response = await post({ action: "task", code: "0000000000000000", approach: first.approach, taskId: first.tasks[0]!.id, answer: first.tasks[0]!.answer, ...counts }, store);
    expect(response.status).toBe(403);
    expect(tasks).toHaveLength(0);
  });
  it("decides the participant, position and correctness on the server and keeps the first attempt", async () => {
    const { store, tasks } = memoryStore();
    const block = planFor(1)[1]!;
    const task = block.tasks[2]!;
    const body = { action: "task", code: CODE, approach: block.approach, taskId: task.id, answer: "definitely wrong", participant: "P9", success: true, ...counts };
    expect(await (await post(body, store)).json()).toEqual({ saved: true, success: false });
    expect(tasks[0]).toMatchObject({ participant: "P2", position: 7, success: false, gaveUp: false });
    expect(await (await post({ ...body, answer: task.answer }, store)).json()).toEqual({ saved: false, success: true });
    expect(tasks).toHaveLength(1);
  });
  it("refuses a task done with an approach the participant's plan did not assign", async () => {
    const { store, tasks } = memoryStore();
    const [first, second] = planFor(1);
    const response = await post({ action: "task", code: CODE, approach: second!.approach, taskId: first!.tasks[0]!.id, answer: null, ...counts }, store);
    expect(response.status).toBe(400);
    expect(tasks).toHaveLength(0);
  });
});
