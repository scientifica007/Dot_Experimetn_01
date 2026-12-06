# Cycle 002 · PLAN · M2 local storage and projects
2026-12-06 UTC. Baseline: M1 checkpoint 975fa3f2176f3902f7d12d4799308cf98e31c137.
Implement project CRUD excluding deletion (archive/unarchive), project/task search and filters, objectives, tasks/subtasks, and atomic local persistence. Retain the planned model for later PDCA records, but do not mark those workflows verified in this cycle.
   
Predict R01/R02/R03/R13/R14 basic workflows will pass in Chromium and the domain tests will protect referential integrity, input bounds, malformed data and failed writes. R13 reset confirmation is deferred to the backup/reset UI; leave R13 partial until then. Exit: real browser creation/editing/archiving, search/filter and persistent-browser reopening, plus exact frozen arithmetic instances in the domain test. Key risk: silent data loss on quota exceeded; storage adapter must only update memory after successful storage.
