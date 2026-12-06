# Defect register at release review

No known critical or major **product** defect after the exercised matrix; this does not rule out unobserved defects. The unsupported scenarios are documented in docs/TECHNICAL.md.

| ID | Severity / origin | Observation | Corrective action and evidence |
|---|---|---|---|
| DEF-01 | Minor / M2 | Archive filter had ambiguous wrapping label for the test/accessibility tree. | Use explicit label–control ID pairs; reran original test and expanded edits/filters. |
| DEF-02 | Environment / M4 | Restricted cloud test Chrome canceled all physical downloads, including simple unrelated fixture downloads. | Added actual text export; CI requires physical file byte equality and passed on the candidate. |
| DEF-03 | Minor / M5 | ISO date range could read in reversed field order under Arabic bidi. | Added LTR isolation; reran RTL and responsive suite. |
| DEF-04 | Minor / M6 | Native date-trigger subfocus did not consistently show a custom outline on the control. | Added focus-within outline and retested every date focus step in manual-date-focus.txt. |

Browser/font variance and concurrent same-origin editing remain documented limitations, not supported features.
