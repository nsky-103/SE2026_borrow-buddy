#!/usr/bin/env node
// Product backlog tooling. docs/scrum/backlog.json is the single source of truth.
//
//   node scripts/backlog.mjs md                       -> rewrite docs/scrum/product-backlog.md
//   node scripts/backlog.mjs issues --repo owner/name  -> create GitHub issues (stories + task sub-issues)
//   node scripts/backlog.mjs issues --repo owner/name --dry-run
//   node scripts/backlog.mjs testcases                -> rewrite docs/qa/test-cases.md from the acceptance criteria
//   node scripts/backlog.mjs sprint 2                  -> create docs/scrum/sprints/sprint-02.md (plan skeleton)
//
// The issue command uses the GitHub CLI (`gh api`), so run `gh auth login` first.
// Run it once per repository: it does not check for existing issues.

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const backlog = JSON.parse(
  readFileSync(join(root, "docs/scrum/backlog.json"), "utf8"),
);

const sprintOf = (id) =>
  backlog.sprints.find((s) => s.stories.includes(id))?.number ?? null;

function storyBody(s) {
  const lines = [
    `**As a** ${s.role}, **I want** ${s.want}, **so that** ${s.benefit}.`,
    "",
    `Story points: **${s.points ?? "not estimated"}** · Priority: **${s.priority}** · Planned sprint: **${sprintOf(s.id) ?? "backlog"}**`,
    ...(s.source ? ["", `_Source: ${s.source}._`] : []),
    "",
    "### Acceptance criteria",
    ...s.acceptance.map((a, i) => `- [ ] AC${i + 1}: ${a}`),
    "",
    "### Tasks",
    ...(s.tasks.length ? s.tasks.map(([area, what]) => `- ${s.id}: ${area} - ${what}`) : ["- (split into tasks at sprint planning)"]),
  ];
  return lines.join("\n");
}

function markdown() {
  const total = backlog.stories.reduce((n, s) => n + (s.points ?? 0), 0);
  const unestimated = backlog.stories.filter((s) => s.points == null).length;
  const out = [
    "# Product Backlog",
    "",
    "<!-- Generated from docs/scrum/backlog.json by `node scripts/backlog.mjs md`. Edit the JSON, not this file. -->",
    "",
    "Owned by the Product Owner. Ordered by sprint, then by priority (MoSCoW).",
    `Total: **${backlog.stories.length} stories, ${total} story points** (${unestimated} not estimated yet - refine before planning).`,
    "",
    "| ID | Story | Points | Priority | Sprint |",
    "|---|---|---|---|---|",
  ];
  const ordered = [
    ...backlog.sprints.flatMap((sp) =>
      sp.stories.map((id) => backlog.stories.find((s) => s.id === id)),
    ),
    ...backlog.stories.filter((s) => sprintOf(s.id) === null),
  ];
  for (const s of ordered) {
    out.push(
      `| [${s.id}](#${s.id.toLowerCase()}) | ${s.title} | ${s.points ?? "?"} | ${s.priority} | ${sprintOf(s.id) ?? "-"} |`,
    );
  }
  out.push("");
  for (const sp of backlog.sprints) {
    const pts = sp.stories
      .map((id) => backlog.stories.find((s) => s.id === id).points)
      .reduce((a, b) => a + b, 0);
    out.push(`**Sprint ${sp.number}** (${pts} pts) goal: ${sp.goal}`, "");
  }
  for (const s of backlog.stories) {
    out.push(`## ${s.id}`, "", `### ${s.title}`, "", storyBody(s), "");
  }
  return out.join("\n");
}

const slug = (area, what) =>
  [area, ...what.split(/\s+/).slice(0, 3)]
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function sprintPlan(n) {
  const sp = backlog.sprints.find((s) => s.number === n);
  if (!sp) throw new Error(`Sprint ${n} is not in backlog.json`);
  const stories = sp.stories.map((id) => backlog.stories.find((s) => s.id === id));
  const pts = stories.reduce((a, s) => a + s.points, 0);
  const out = [
    `# Sprint ${n}`,
    "",
    "Length: 3 days · Dates: [fill] · Tag at review: `sprint-" + n + "`",
    "",
    "## Sprint goal",
    `> ${sp.goal}`,
    "",
    "## Capacity",
    "| Person | Hours available this sprint |",
    "|---|---|",
    "| | |",
    "",
    `Planned: **${pts} story points**. Retro action items carried over from the previous sprint: [fill].`,
    "",
    "## Selected stories (ordered)",
    "| Story | Points | Priority | Test cases |",
    "|---|---|---|---|",
    ...stories.map(
      (s) => `| ${s.id} ${s.title} | ${s.points} | ${s.priority} | [${s.id}](../../qa/test-cases.md#${s.id.toLowerCase()}) |`,
    ),
    "",
    "## Sprint backlog (tasks)",
    "One task = one branch = one PR. Assign each task to exactly one person.",
    "",
    "| Task | Owner | Branch | Status |",
    "|---|---|---|---|",
    ...stories.flatMap((s) =>
      s.tasks.map(
        ([area, what]) =>
          `| ${s.id}: ${area} - ${what} | | \`feature/${s.id}-${slug(area, what)}\` | Todo |`,
      ),
    ),
    "",
    "## Burndown (remaining points of stories not yet Done)",
    "| Day | Ideal | Actual |",
    "|---|---|---|",
    `| 0 | ${pts} | ${pts} |`,
    `| 1 | ${Math.round((pts * 2) / 3)} | |`,
    `| 2 | ${Math.round(pts / 3)} | |`,
    "| 3 | 0 | |",
    "",
    "## Daily scrum log",
    "Use [the template](../templates/daily-scrum.md); one block per day.",
    "",
    "## Sprint review",
    "Use [the template](../templates/sprint-review.md).",
    "",
    "## Retrospective",
    "Use [the template](../templates/retrospective.md).",
  ];
  return out.join("\n") + "\n";
}

// Every acceptance criterion becomes a test case TC-XX-n. A case counts as automated when a
// unit test names it ("TC-05-2"); story-level database tests are found by their "US-05" label.
function testCases() {
  const read = (dir, ext) =>
    readdirSync(join(root, dir), { recursive: true })
      .filter((f) => String(f).endsWith(ext))
      .map((f) => readFileSync(join(root, dir, String(f)), "utf8"))
      .join("\n");
  const unit = read("src", ".test.ts");
  const db = read("supabase/tests", ".test.sql");
  const out = [
    "# Test cases (QA)",
    "",
    "<!-- Generated by `node scripts/backlog.mjs testcases` from docs/scrum/backlog.json and the test files. -->",
    "",
    "One test case per acceptance criterion. **Unit** = Vitest (`npm test`), **DB** = SQL test of the",
    "database rules and Row Level Security (`npm run test:db`); both name the TC id. Everything is also",
    "checked **manually on the Vercel preview** before the sprint review; QA fills in the last column.",
    "",
  ];
  for (const sp of backlog.sprints) {
    out.push(`## Sprint ${sp.number}`, "");
    for (const id of sp.stories) {
      const s = backlog.stories.find((x) => x.id === id);
      out.push(`### ${s.id}`, "", `**${s.title}**`, "");
      out.push("| TC | Acceptance criterion | Automated | Manual result (date, who) |", "|---|---|---|---|");
      s.acceptance.forEach((a, i) => {
        const tc = `TC-${s.id.slice(3)}-${i + 1}`;
        const auto = [unit.includes(tc) && "Unit", db.includes(tc) && "DB"].filter(Boolean).join(" + ") || "–";
        out.push(`| ${tc} | ${a.replace(/\|/g, "\\|")} | ${auto} | |`);
      });
      out.push("");
    }
  }
  return out.join("\n");
}

function gh(args, input) {
  return execFileSync("gh", ["api", ...args], {
    input,
    encoding: "utf8",
    stdio: ["pipe", "pipe", "inherit"],
  });
}

function createIssues(repo, dryRun) {
  const labels = [
    ["user-story", "1d76db", "A user story from the product backlog"],
    ["task", "c5def5", "A task split from a user story during sprint planning"],
    ...backlog.sprints.map((s) => [`sprint-${s.number}`, "fbca04", s.goal]),
    ["priority: Must", "b60205", "MoSCoW"],
    ["priority: Should", "d93f0b", "MoSCoW"],
    ["priority: Could", "fef2c0", "MoSCoW"],
    ...[1, 2, 3, 5, 8, 13].map((p) => [`sp: ${p}`, "ededed", "Story points"]),
  ];
  for (const [name, color, description] of labels) {
    if (dryRun) {
      console.log(`label  ${name}`);
      continue;
    }
    try {
      gh([`repos/${repo}/labels`, "--input", "-"], JSON.stringify({ name, color, description }));
    } catch {
      // Label already exists.
    }
  }

  const create = (payload) => {
    if (dryRun) {
      console.log(`issue  ${payload.title}  [${payload.labels.join(", ")}]`);
      return { id: 0, number: 0 };
    }
    return JSON.parse(gh([`repos/${repo}/issues`, "--input", "-"], JSON.stringify(payload)));
  };

  for (const s of backlog.stories) {
    const sprint = sprintOf(s.id);
    const sprintLabels = sprint ? [`sprint-${sprint}`] : [];
    const story = create({
      title: `${s.id}: ${s.title}`,
      body: storyBody(s),
      labels: [
        "user-story",
        `priority: ${s.priority}`,
        ...(s.points != null ? [`sp: ${s.points}`] : []),
        ...sprintLabels,
      ],
    });
    for (const [area, what] of s.tasks) {
      const task = create({
        title: `${s.id}: ${area} - ${what}`,
        body: `Part of #${story.number}.\n\nDone when the parent story's Definition of Done is met for this part.`,
        labels: ["task", ...sprintLabels],
      });
      if (!dryRun) {
        gh(
          [`repos/${repo}/issues/${story.number}/sub_issues`, "--input", "-"],
          JSON.stringify({ sub_issue_id: task.id }),
        );
      }
    }
  }
}

const [cmd, ...rest] = process.argv.slice(2);
if (cmd === "md") {
  writeFileSync(join(root, "docs/scrum/product-backlog.md"), markdown() + "\n");
  console.log("Wrote docs/scrum/product-backlog.md");
} else if (cmd === "testcases") {
  writeFileSync(join(root, "docs/qa/test-cases.md"), testCases() + "\n");
  console.log("Wrote docs/qa/test-cases.md");
} else if (cmd === "sprint") {
  const n = Number(rest[0]);
  const file = join(root, `docs/scrum/sprints/sprint-${String(n).padStart(2, "0")}.md`);
  writeFileSync(file, sprintPlan(n));
  console.log(`Wrote ${file}`);
} else if (cmd === "issues") {
  const repo = rest[rest.indexOf("--repo") + 1];
  if (!rest.includes("--repo") || !repo) {
    console.error("Usage: node scripts/backlog.mjs issues --repo owner/name [--dry-run]");
    process.exit(1);
  }
  createIssues(repo, rest.includes("--dry-run"));
} else {
  console.error("Usage: node scripts/backlog.mjs md | testcases | sprint <n> | issues --repo owner/name [--dry-run]");
  process.exit(1);
}
