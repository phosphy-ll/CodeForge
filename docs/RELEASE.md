# Academic release and branch audit

Review the pinned [v1.0.0-academic release](https://github.com/phosphy-ll/CodeForge/releases/tag/v1.0.0-academic) from the public repository's **Releases** section. It points to the tested `CodeForge-V2_UI` snapshot. Release notes link to the approved plan, the evidence matrix and the associated CI run.

## Branch disposition

| Reference | Finding | Disposition |
| --- | --- | --- |
| `CodeForge-V2_UI` | Approved UI and academic verification work, including the staging coverage ported from `75d5da9`. | Current submission branch and release source. |
| `feat/strategy-verification` and PR #2 | The common Strategy commits are ancestors of the submission branch. The remaining source commit supplies the PostgreSQL test, CI job and accompanying text, which the submission branch incorporates and extends. | PR #2 was closed as superseded. Its remote branch, PR discussion and original CI remain available. |
| `fix/audit-p0` and PR #1 | Independent billing, configuration and operational hardening. | Preserve the branch and open PR for separate review. |
| `review/codeforge-v2-20261204-7d2b` | One unique frontend experiment at `263ff47`. | Preserve the remote branch. |
| `main` | Existing default branch and product baseline. | Preserve its tip and default-branch setting. |

## Repository entry point and deployment

The release is discoverable from the repository through **Releases** and the **Website** field. The tag pins the application, and the release notes also link to the revision of the assessment guide and pattern catalog. The checked-in workflow contains tests and a build, with branch-based pushes and no release, tag or deployment job. The repository's external hosting settings are a separate configuration surface. Leaving `main` and the default branch in place avoids changes to branch-based production automation. Promotion of the academic code to the primary branch would first require confirming the configured production branches in the hosting dashboards and reviewing the independent hardening work.

The redundant local `feat/strategy-verification`, `review/codeforge-redesign` and `review/codeforge-v2` refs were removed after their tips were verified as ancestors of the release. The two stale review worktree records pointed to absent directories. The remote research branches in the table preserve their unique work.
