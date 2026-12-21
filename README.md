# NSCT Preparation — National Skill Competency Test (NSCT 2027) Exam Suite

**[Launch Live Web App](https://fahimmoon.github.io/nsct-preparation/)** · **[Official HEC Portal (nsct.hec.gov.pk)](https://nsct.hec.gov.pk)** · **[Download PDF Bank](#-section-i-common-computing-core-75--2164-mcqs)**

A free, interactive preparation workbench and **2,524-question MCQ bank** for Pakistan's **National Skill Competency Test (NSCT 2027)** conducted by **HEC Pakistan** in collaboration with **MoITT, PSEB, P@SHA, NCEAC**, and **Virtual University of Pakistan**. Built for graduating 7th and 8th semester computing students across all **6 HEC degree tracks** — **BS Computer Science (BSCS)**, **BS Software Engineering (BSSE)**, **BS Information Technology (BSIT)**, **BS Artificial Intelligence (BSAI)**, **BS Data Science (BSDS)**, and **BS Cyber Security (BSCYS)** — with browser-saved progress and full mobile support.

---

## Live App & At-a-Glance Numbers

| Component | Details | Count |
|---|---|---|
| **Part A · Section I (Common Computing Core — 75%)** | 10 shared computing subjects from Files 01–10 with Quick Notes, Common Traps, Deep Dives & Cheat Sheets | **2,164 MCQs** · 148 subtopics |
| **Part A · Section II (Degree Domain Core — 25%)** | 6 separated HEC BS computing tracks, 3 specialized domain courses per degree (20 MCQs each) | **360 MCQs** · 18 domain courses |
| **Total Verified Part A MCQ Bank** | Official 75/25 weighted 100-MCQ timed mock exams + practice mode + full-text search | **2,524 MCQs** |
| **Part B · AI Prompt-Writing Task (100 Marks)** | 30-minute plain-text exam simulator, C1–C5 rubric self-scorer, 6-Block Blueprint, *Sailaab Alert* worked example & drills | **4 Drills** + Model Prompt |
| **Curated Study Resources** | Direct YouTube playlists (English & Hindi/Urdu), practice sites (File 00) & subtopic references | **393 Links** (64 + 329) |

---

## Features

- **6 Separated HEC Degree Tracks (75% / 25% Mock Exams):** Switch between **BSCS, BSSE, BSIT, BSAI, BSDS, and BSCYS** to launch a timed **100-MCQ, 2-hour mock exam** matching HEC's Section I (75 Common Core) + Section II (25 Domain Core) split with no negative marking.
- **Section I Common Core & Study Notes:** Browse all 10 core subjects and 148 subtopics with integrated Quick Notes, Common Traps, Deep Dives, Cheat Sheets, and reference links.
- **Custom Test Builder & 2,524-MCQ Explorer:** Filter by HEC section, subject, degree track, question type (`Conceptual`, `Scenario-Based`, `Code/Tracing`, `Calculation`, `Comparison`), or status (`Unanswered`, `Missed`, `Saved`), with smart A–D option shuffling.
- **Part B AI Prompt-Writing Simulator:** Locked-down plain-text workspace with a 30-minute timer, live 300–600 word target meter, degree-personalized 6-Block Blueprint insertion, and interactive C1–C5 rubric scoring.
- **Browser-Saved Practice (`localStorage`):** Automatically saves per-question mastery, daily study streaks, missed-question retry queue, bookmarks, test history, Part B drafts, and **unfinished tests for 1-click resume** — plus JSON **Export & Import** backup to move progress across devices.
- **Mobile-Responsive UI:** Clean light academic layout built with CSS Grid and Flexbox for phones, tablets, and desktops, including a mobile bottom tab bar, swipeable tabs, sticky exam navigation, and keyboard shortcuts (`A`–`D`, `←`/`→`, `F`, `S`).

---

## Section II: Separate HEC Degree Tracks (25% · 360 MCQs)

| Degree Program | Code | Specialized Domain Core Courses (20 MCQs Each) | Domain MCQs |
|---|---|---|---|
| **BS Computer Science** | `BSCS` | Theory of Automata & Formal Languages · Computer Organization & Architecture · Parallel & Distributed Computing | **60** |
| **BS Software Engineering** | `BSSE` | Software Requirements Engineering · Software Construction & Development · Software Quality Engineering | **60** |
| **BS Information Technology** | `BSIT` | System & Network Administration · Database Administration & Management · Web Systems & Enterprise Technologies | **60** |
| **BS Artificial Intelligence** | `BSAI` | Knowledge Representation & Reasoning · Machine Learning & Deep Learning · Natural Language Processing & Computer Vision | **60** |
| **BS Data Science** | `BSDS` | Data Warehousing & Data Mining · Big Data Analytics & Distributed Processing · Statistical Modeling & Data Visualization | **60** |
| **BS Cyber Security** | `BSCYS` | Network Security & Defense · Secure Software Design & Development · Digital Forensics & Incident Response | **60** |

---

## Section I: Common Computing Core (75% · 2,164 MCQs)

All 12 original PDF preparation files remain included in this repository alongside the live web app:

| File | Subject | Weight | Subtopics | MCQs |
|---|---|---|---|---|
| `NSCT_File_00_Master-Resources.pdf` | Master Resources (YouTube English + Hindi/Urdu + Practice Platforms) | — | 11 groups | 64 links |
| `NSCT_File_01_Problem_Solving.pdf` | Problem Solving & Analytical Skills | 20% | 16 | 317 |
| `NSCT_File_02_Programming.pdf` | Programming Fundamentals & OOP (C++ / Java / Python) | 10% | 16 | 240 |
| `NSCT_File_03_DSA.pdf` | Data Structures & Algorithms | 10% | 12 | 238 |
| `NSCT_File_04_Databases.pdf` | Database Systems | 10% | 17 | 227 |
| `NSCT_File_05_Software-Engineering.pdf` | Software Engineering | 10% | 16 | 206 |
| `NSCT_File_06_Web-Development.pdf` | Web Development & Technologies | 10% | 17 | 237 |
| `NSCT_File_07_Computer-Networks_&_Cloud-Computing.pdf` | Computer Networks & Cloud Computing | 10% | 10 | 190 |
| `NSCT_File_08_Ai-Ml-Learning_&_Data-Analytics.pdf` | AI / Machine Learning & Data Analytics | 10% | 17 | 221 |
| `NSCT_File_09_Operating-Systems.pdf` | Operating Systems | 5% | 12 | 133 |
| `NSCT_File_10_Cyber-Security.pdf` | Information & Cyber Security | 5% | 15 | 155 |
| `NSCT_File_11_AI-Prompt-Writing.pdf` | Part B: AI Prompt-Writing Task (C1–C5 Rubric & Drills) | 100 Marks | 4 Drills | Worked Example |

---

## Running Locally

No build tools, Node packages, or backend server are required:

1. **Use online:** Open [https://fahimmoon.github.io/nsct-preparation/](https://fahimmoon.github.io/nsct-preparation/) directly in any desktop or mobile browser.
2. **Use offline:** Clone or download this repository and double-click `index.html`:
   ```bash
   git clone https://github.com/fahimmoon/nsct-preparation.git
   cd nsct-preparation
   ```
3. **Optional local server:**
   ```bash
   python -m http.server 8000
   ```
   Then open `http://localhost:8000`.

---

## Contributing

Spotted an answer typo, want to add domain MCQs, or want to expand Part B prompt drills?

1. Fork [fahimmoon/nsct-preparation](https://github.com/fahimmoon/nsct-preparation).
2. Create a feature branch (`git checkout -b fix/mcq-update`).
3. Commit your changes and open a Pull Request.

---

## License & Disclaimer

Released under the [MIT License](LICENSE).

> This repository is an unofficial, community-built study resource for Pakistani IT and computing students preparing for the **National Skill Competency Test (NSCT 2027)**. It is not affiliated with HEC, MoITT, PSEB, P@SHA, NCEAC, or Virtual University of Pakistan. Always verify official dates, syllabus updates, and registration instructions on [nsct.hec.gov.pk](https://nsct.hec.gov.pk) and with your university's NSCT Focal Person.
