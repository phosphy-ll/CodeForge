# Academic demonstration

For the exam, start with the local workspace and use the [public submission release](https://github.com/phosphy-ll/CodeForge/releases/tag/v1.1.1-academic) for files and source evidence. The presentation’s QR on slide 18 opens the earlier v1.1.0 baseline.

Use [local setup](../README.md#run-locally-on-windows) with a test account, then open **Verification** from the sidebar or mobile navigation. The [semester matrix](PROJECT_TIMELINE.md) maps each planned checkpoint to the available evidence.

## Evidence checks

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | Choose **GitHub commit**, load the real example and run the check. | Evidence confirmed if GitHub returns a matching commit. |
| 2 | Choose **GitHub Actions**, load the example and run the check. | A successful completed run for the same repository and commit is confirmed. |
| 3 | Load the invalid URL and run the check. | Evidence rejected. The input is rejected before a GitHub call. |
| 4 | Choose **Manual review** and run the check. | Human review required. The evidence endpoint leaves the actual review decision to submission review. |
| 5 | Open the raw response and then open submission history. | Inspect the explicit fields for task verification, grade, score and points. Actual assessment is represented by the submission history. |

Each decision response leaves task verification false, grading state `not_graded`, score null and awarded points zero. A GitHub outage can return HTTP 503. [Live check and CI evidence](TESTING.md)

To reproduce the authenticated API request outside the UI, use a Bearer token for a verified **local** account in Swagger at `http://localhost:8000/docs` with debug mode enabled. Select `POST /api/v1/verification/check-evidence`. Example input for the two GitHub modes:

```json
{"strategy":"github","submission_link":"https://github.com/phosphy-ll/CodeForge/commit/cdd58de07bf5638142186528eaba35b7972c8800"}
```

```json
{"strategy":"automated_tests","submission_link":"https://github.com/phosphy-ll/CodeForge/commit/cdd58de07bf5638142186528eaba35b7972c8800","workflow_run_id":44665779399}
```

For manual mode, use `{"strategy":"manual"}`. The [Strategy UML](verification-strategy.md#strategy-uml) explains selection and delegation. Finish by showing [the staging assertions](../tests/test_verification_staging.py) and contrasting them with [the deployment limits](SECURITY.md#remaining-limits).
