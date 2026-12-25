/**
 * Writes the published usability-study snapshot from the stored participant sessions.
 * Usage: bun scripts/navigator-study-report.ts [credits per AI request] [where that figure came from] [output path]
 * The pilot session is always left out. Only participants who finished all twelve tasks are counted by the page that reads this file. Cost stays unknown unless a figure from billing records is supplied.
 */
import { writeFileSync } from "node:fs";
import { completeSessions, MIN_PARTICIPANTS, type StudyReport } from "../src/lib/navigator/study";

const [credits, source, out = "src/content/navigator-study.json"] = process.argv.slice(2);
const query = (sql: string) => {
  const run = Bun.spawnSync(["psql", "-At", "-c", sql]);
  if (run.exitCode !== 0) throw new Error(run.stderr.toString());
  return JSON.parse(run.stdout.toString().trim() || "[]") as unknown[];
};
const participants = query(`select coalesce(json_agg(json_build_object('id', i.participant, 'familiar', i.familiar) order by i.plan_index), '[]') from navigator_study_invites i where i.participant <> 'PILOT' and exists (select 1 from navigator_study_tasks t where t.participant = i.participant)`);
const rows = query(`select coalesce(json_agg(json_build_object('participant', participant, 'approach', approach, 'taskId', task_id, 'success', success, 'gaveUp', gave_up, 'elapsedMs', elapsed_ms, 'clicks', clicks, 'queries', queries, 'corrections', corrections, 'modelCalls', model_calls) order by participant, position), '[]') from navigator_study_tasks where participant <> 'PILOT'`);
const feedback = query(`select coalesce(json_agg(json_build_object('participant', participant, 'approach', approach, 'rating', rating, 'comment', comment) order by participant, approach), '[]') from navigator_study_feedback where participant <> 'PILOT'`);
const creditsPerModelCall = credits && Number.isFinite(Number(credits)) ? Number(credits) : null;
const report = { generatedAt: rows.length ? new Date().toISOString() : null, participants, rows, feedback, creditsPerModelCall, costSource: creditsPerModelCall === null ? null : source ?? null };
writeFileSync(out, `${JSON.stringify(report, null, 2)}\n`);
const finished = completeSessions(report as unknown as StudyReport).participants.length;
console.log(`${finished} finished sessions (${MIN_PARTICIPANTS} needed for a recommendation); unfinished sessions stay in the file but are left out of every published figure.`);
console.log(`${participants.length} participants, ${rows.length} task results, ${feedback.length} ratings → ${out}`);
