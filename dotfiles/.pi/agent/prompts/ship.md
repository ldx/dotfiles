---
description: Open or reuse a PR, wait for CI and approval, merge, roll out, and verify
argument-hint: "[commit intent]"
---

Ship the current completed change end-to-end.

Optional commit intent from the user:

$ARGUMENTS

## Authorization

Invocation of `/ship` explicitly authorizes:

- Creating a task branch if needed, committing intended changes, and pushing normally
- Opening or reusing the task's PR, marking it ready, and requesting review
- Fixing task-caused CI failures and pushing follow-up commits
- Merging the PR only after CI passes and the PR is approved
- Starting or monitoring the repository's standard rollout of the merged change
  to the intended environment, including production, and verifying it

Do not push directly to the base branch, force-push, self-approve, dismiss
reviews, or bypass checks or deployment gates. Ask before tagging a release,
publishing a package, or changing secrets.

## Procedure

1. Read the repository instructions and inspect:
   - Current branch, upstream, intended base, and any matching PR
   - Working-tree and staged changes, unpushed commits, and the full task diff
     against the base
   - Relevant test, CI, and deployment configuration

2. Confirm that every changed file belongs to the current task.
   - Do not discard or include unrelated user changes.
   - Check the diff for credentials, secrets, generated files, debug code, and
     accidental personal information.
   - If the scope, push destination, or matching PR is ambiguous, stop and ask.
   - Resume from the verified state. If the exact change is already merged,
     confirm the merged revision and continue at step 8.

3. Run the repository's applicable local checks before committing.
   - Prefer documented package scripts and project commands.
   - Include targeted tests for the changed area.
   - Run broader typecheck, lint, build, and test checks when applicable.
   - Do not weaken tests or CI configuration merely to make checks pass.

4. Publish any local changes on a task branch.
   - Create a branch first if on the base branch or a detached HEAD.
   - Review and commit only uncommitted task changes using a Conventional Commit
     based on the diff and `$ARGUMENTS`. Do not rewrite published commits.
   - Check outgoing changes for secrets before every push. Push normally to the
     task branch, setting its upstream if needed.

5. Reuse the open PR matching the task branch and intended base. If none exists,
   create one with a Conventional Commit-style title and a short description.
   Confirm the PR head SHA matches the intended commit, mark it ready for review,
   and request the appropriate reviewers if needed.

6. Wait for passing CI and effective reviewer approval on the current PR head.
   - Monitor the expected checks to completion. Missing, pending, cancelled,
     skipped, or old-head results are not evidence of a pass.
   - For task-caused failures, inspect logs, make the smallest correct fix,
     rerun local checks, and repeat steps 4 and 5. Recheck both CI and approval
     after every push. Do not repeatedly retry external failures.
   - Require an explicit, non-stale approval and all repository review requirements
     even if the host would allow a merge without review. If progress requires
     outside action, report the blocker and PR link without merging.

7. Immediately before merging, refresh the PR head, base, checks, approval, and
   mergeability. If the head changed, review the new diff and repeat the gates.
   Merge only the verified head using the repository's normal method or merge
   queue. Wait for confirmation that the PR merged and record the resulting
   revision on the base branch. A queued PR is not a merge.

8. Roll out and verify the merged revision.
   - Identify the intended environment and rollout procedure from repository
     instructions and deployment configuration. Ask if either is unclear.
   - Monitor an automatic rollout or trigger the documented manual rollout if
     needed. Wait for completion. Do not duplicate a rollout or deploy a PR build.
   - Confirm the live revision or artifact includes the merged change. Run the
     applicable health and smoke checks against that environment and verify the
     changed behavior. A successful deploy job alone is not verification.
   - If no rollout applies, explain why. If rollout or verification fails or
     cannot be confirmed, report the blocker rather than claiming success.

9. Finish with a concise report:
   - PR link, branch, and commits pushed
   - Local checks, CI and approval status for the final head SHA
   - Merge status and merged revision
   - Rollout target, live revision, and verification results
   - Any remaining blocker or manual verification
