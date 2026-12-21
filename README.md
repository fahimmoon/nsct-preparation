# NSCT Preparation (2027) — HEC 6-Degree MCQ Exam Suite & Study Bank

**Live Web App (GitHub Pages):** **[https://fahimmoon.github.io/-NSCT-Preparation/](https://fahimmoon.github.io/-NSCT-Preparation/)**

A complete, degree-separated preparation workbench for Pakistan's **National Skill Competency Test (NSCT 2027)** conducted by **HEC** in collaboration with **MoITT, PSEB, P@SHA, NCEAC**, and **Virtual University of Pakistan**.

Includes **2,524 verified MCQs** aligned with HEC's official **Section I (75% Common Computing Core)** + **Section II (25% Degree-Specific Domain Core)** across all 6 computing disciplines, plus **Part B (100-Mark AI Prompt-Writing Simulator)**, **148 subtopic study notes**, **18 domain course guides**, and **393 curated study links** — running live on GitHub Pages or offline directly from `index.html`.

---

## Exam Structure (Official HEC / NCEAC Format)

| Part | Duration | Structure | Coverage in This Suite |
|---|---|---|---|
| **Part A — Section I (Common Core)** | 2 Hours (combined) | **75%** of Part A · 10 shared computing courses | **2,164 MCQs** extracted from Files 01–10 + 148 subtopic notes & cheat sheets |
| **Part A — Section II (Domain Core)** | 2 Hours (combined) | **25%** of Part A · 3 courses specific to your BS degree | **360 specialized MCQs** (60 per degree × 6 HEC degrees) + 18 course guides |
| **Part B — AI Prompt-Writing Task** | 30 Minutes | **100 Marks** (C1–C5 rubric · 300–600 words) | Interactive locked-down editor, 30-min timer, 6-Block Blueprint, Sailaab Alert worked example, and 4 drills |

---

## Section II: Separate HEC Degree Tracks (25% Domain Core · 360 MCQs)

Pick your degree in the top bar of the live app to generate an official **75/25 weighted 100-MCQ Mock Exam** tailored to your major:

| Degree Track | Code | Official Section II Domain Core Courses (20 MCQs Each) | Domain MCQs |
|---|---|---|---|
| **BS Computer Science** | `BSCS` | 1. Theory of Automata & Formal Languages · 2. Computer Organization & Architecture · 3. Parallel & Distributed Computing | **60** |
| **BS Software Engineering** | `BSSE` | 1. Software Requirements Engineering · 2. Software Construction & Development · 3. Software Quality Engineering | **60** |
| **BS Information Technology** | `BSIT` | 1. System & Network Administration · 2. Database Administration & Management · 3. Web Systems & Enterprise Technologies | **60** |
| **BS Artificial Intelligence** | `BSAI` | 1. Knowledge Representation & Reasoning · 2. Machine Learning & Deep Learning · 3. Natural Language Processing & Computer Vision | **60** |
| **BS Data Science** | `BSDS` | 1. Data Warehousing & Data Mining · 2. Big Data Analytics & Distributed Processing · 3. Statistical Modeling & Data Visualization | **60** |
| **BS Cyber Security** | `BSCYS` | 1. Network Security & Defense · 2. Secure Software Design & Development · 3. Digital Forensics & Incident Response | **60** |

---

## Section I: Common Computing Core (75% · Shared Across All 6 Degrees)

All 12 original PDF preparation banks remain included in this repository and power Section I, Part B, and the Master Resources Hub:

| File | Subject | Weight | Subtopics | MCQs |
|---|---|---|---|---|
| `NSCT_File_00_Master-Resources.pdf` | Master Resources (YouTube English + Hindi/Urdu + Practice Sites) | — | 11 groups | 64 links |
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
| `NSCT_File_11_AI-Prompt-Writing.pdf` | Part B: AI Prompt-Writing Task (C1–C5 Rubric & Drills) | 100 Marks | 4 Drills | Worked Example + Blueprint |

---

## Web App Capabilities

- **Official 75/25 Degree Mock Exams:** 100 MCQs · 2-hour countdown · no negative marking · Section I vs. Section II score breakdown + subject-level analytics.
- **Smart Option Shuffling:** Randomizes A–D display order on every attempt while preserving position-dependent choices (*"All/None of the above"*).
- **Practice & Exam Modes:** Instant explanations and inline study notes in Practice Mode; realistic silent submission and full review in Exam Mode.
- **Keyboard-Driven Exam Arena:** Press `A`–`D` (or `1`–`4`) to answer, `←` / `→` to step, `F` to flag for review, and `S` to bookmark.
- **Custom Test Builder & Full Bank Search:** Combine any Section I subjects and Section II degree tracks, filter by missed/bookmarked/unanswered or question type, or search across all 2,524 MCQs.
- **Part B Prompt-Writing Workspace:** Degree-aware 6-Block Blueprint insertion, live 300–600 word counter, 30-minute timer, interactive C1–C5 self-check rubric, and worked example.
- **Offline & Local Progress Backup:** Zero build step and zero external API dependencies; progress saves locally with JSON export.

---

## Deploy Live on GitHub Pages

This repository is structured for instant GitHub Pages deployment from the root `main` branch (`index.html`, `styles.css`, `app.js`, `assets/logo.svg`, `data/`, `.nojekyll`):

```bash
git init
git add .
git commit -m "Initial commit: HEC 6-degree NSCT 2027 preparation suite"
git branch -M main
git remote add origin https://github.com/fahimmoon/-NSCT-Preparation.git
git push -u origin main
```

Then enable GitHub Pages in your repository settings:
1. Open **Settings → Pages** on GitHub (`https://github.com/fahimmoon/-NSCT-Preparation/settings/pages`).
2. Under **Build and deployment**, set **Source** to `Deploy from a branch`.
3. Select Branch **`main`** and Folder **`/ (root)`**, then click **Save**.
4. Within 1–2 minutes your live exam suite will be available at **`https://fahimmoon.github.io/-NSCT-Preparation/`**.

You can also run it offline at any time simply by double-clicking **`index.html`**.

---

## Official Links & Disclaimer

- **Official HEC NSCT Portal:** [nsct.hec.gov.pk](https://nsct.hec.gov.pk)
- **Repository:** [github.com/fahimmoon/-NSCT-Preparation](https://github.com/fahimmoon/-NSCT-Preparation)

> This is an unofficial, community-built educational preparation suite and is not affiliated with HEC, MoITT, PSEB, P@SHA, NCEAC, or Virtual University of Pakistan. Always consult the official NSCT portal and your university's NSCT Focal Person for official notices and schedules.
