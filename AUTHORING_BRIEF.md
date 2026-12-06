# SmartHire Prep question-bank authoring brief

You are writing REAL interview questions for a mock-interview platform. Quality and genuine uniqueness matter more than speed.

## Output format
Write JSON array files. Each row is a 6-element array of strings:
["Topic", "E|M|H", "Format", "Question text", "concept one;concept two;concept three", "Reference answer"]

- Topic: a specific topic label (e.g. "Database Indexing"). Use 25-40 different topics across the set; roughly 6-14 questions per topic.
- Difficulty: E, M or H. Aim for about 25% E, 50% M, 25% H.
- Format: one of Conceptual, Practical, Coding, Debugging, Problem Solving, Scenario, Architecture, System Design, Optimization, Security, Trade-off, Production Incident, Project Discussion, Case Study, Data Interpretation, Algorithmic Reasoning. Vary formats.
- Question text: 25+ characters, self-contained, one clear question a human interviewer would ask aloud or in writing. If a question refers to code, a schema, a dataset or numbers, INCLUDE them inline (short).
- Expected concepts: 2-5 short phrases separated by ";" (no ";" inside a phrase).
- Reference answer: 30+ characters, 1-3 accurate sentences giving the key points of a strong answer (or the solution approach and complexity for problem questions). Must be factually correct.
- Use plain ASCII quotes inside strings via JSON escaping; the files must be valid JSON (verify with python3 -c "import json;json.load(open(F))").

## Uniqueness rules (the bank is machine-checked)
- Every question must test a DIFFERENT concept, skill, decision or problem. Do NOT reach the count by rephrasing, swapping a few words, changing variable names, or asking "what is X" and "explain X" about the same thing. Questions whose wording overlaps heavily are automatically rejected (word-overlap check) and do not count.
- Vary sentence openings and structure; do not start more than ~10% of questions with the same 3 words.
- No meaningless filler, no trivia with no interview value, no real copyrighted exam text.
- Behavioral Interview and Scenario-Based Interview are NOT interview types in this product. Never create such categories.

## Files
Write in batches of about 80-90 rows per file, named NN-short-name.json (two-digit prefix, increasing), into the directory given in your task. Do not overwrite existing files. After writing, check JSON validity and count rows. Target the row count given in your task (it includes a safety margin for rejected duplicates). Do not stop early.
When done, reply with ONLY: rows written per file, total rows, and the list of topics used. Do not paste questions.
