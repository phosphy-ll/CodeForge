# Final exam requirements and evidence

Source: IITU F-75 syllabus, PDF viewer pages 10–12 in the supplied MHT snapshot. Page 3 lists **Olimzhon Baimuratov** as the lecturer. Page numbers below refer to the viewer's page labels. Submission metadata: Kirill Kim and Danil Kim, group SIS 2410-CS, International Information Technology University, Software Design Patterns, 2026.

| Page and section | Original requirement | Status | Implementation, evidence or next action |
| --- | --- | --- | --- |
| 10 · §14 Project format | “The project may be presented in the form of a research paper, case study analysis, or practical implementation” | Complete | Practical implementation in [verification](../app/verification/strategy.py) and a case analysis in the [report](exam/CodeForge_Final_Exam_Report.pdf). |
| 10 · §14 Project format | “Volume: 15–20 pages (without appendices, tables, and references).” | Complete | The introduction through conclusion occupy PDF pages 3–18 (16 main-text pages). See the [paginated report](exam/CodeForge_Final_Exam_Report.pdf). |
| 10 · §14 Project format | “The project can be completed individually or in a team of 1–3 students.” | Complete | Kirill Kim and Danil Kim appear on both cover pages. Individual work allocation still requires [team confirmation](exam/TEAM_CONTRIBUTION.md). |
| 11 · Project topic | “The project must be carried out on one of the topics from the approved list provided by the instructor.” | Complete | The approved adaptation maps CodeForge to topic 7 on page 12. See the scope below. |
| 11 · Project topic | “Topics can be slightly adapted or combined with the instructor’s approval.” | Complete | The submitting team confirmed that lecturer Olimzhon Baimuratov approved the developer-learning adaptation. |
| 11 · Structure | “Title page (project title, student’s name(s), group, instructor’s name, year).” | Complete | Group SIS 2410-CS and the other required details appear on the covers of the report and the supplied presentation. |
| 11 · Structure | “Introduction (relevance, purpose, and objectives).” | Complete | Report introduction. |
| 11 · Structure | “Main part (theoretical basis, analysis, case studies, or practical implementation).” | Complete | Report chapters and [design patterns](DESIGN_PATTERNS.md). |
| 11 · Structure | “Conclusion (findings and recommendations).” | Complete | Report conclusion. |
| 11 · Structure | “References (at least 10–12 sources, including Kazakhstani legislation, international standards, and scientific articles).” | Complete | Thirteen numbered references appear on PDF page 19, with in-text citations for legislation, standards, research and technical documentation. |
| 11 · Content | “Demonstrate knowledge of fundamental software design principles, concepts, terminology, and classifications of design patterns.” | Complete | [GoF inventory](DESIGN_PATTERNS.md) and report theory chapter. |
| 11 · Content | “Apply object-oriented design principles and best practices, including SOLID principles, encapsulation, abstraction, inheritance, and polymorphism.” | Complete | [SOLID](SOLID_PRINCIPLES.md), [OOP](OOP_PRINCIPLES.md) and source excerpts. |
| 11 · Content | “Include practical implementation of design patterns, covering Creational, Structural, and Behavioral patterns in a programming language.” | Complete | Python Factory Method, Adapter/Facade and Strategy. [Code](../app/verification/strategy.py), [tests](TESTING.md). |
| 11 · Content | “Provide analysis of real-world software design cases, identifying design problems, applied patterns, and their impact on code quality and system architecture.” | Complete | Evidence and grading case study in the report and [comparison](PATTERN_COMPARISON.md). |
| 11 · Content | “Conduct comparative analysis of different design patterns and alternative solutions, considering their advantages, limitations, and appropriate use cases.” | Complete | [Eight design comparisons](PATTERN_COMPARISON.md). |
| 11 · Content | “Demonstrate the ability to identify and solve software design problems through the appropriate selection and application of design patterns.” | Complete | [Verification design](DESIGN_PATTERNS.md#factory-method) and [tests](../tests/test_verification_factory_method.py). |
| 11 · Content | “Include code refactoring and improvement tasks aimed at increasing software maintainability, reusability, flexibility, and scalability.” | Complete | Construction and execution responsibilities were separated. No throughput or scalability gain was measured. [Baseline comparison](PATTERN_COMPARISON.md#before-and-after). |
| 11 · Content | “Offer practical software solutions and justify design decisions based on software requirements, project constraints, and architectural considerations.” | Complete | [Architecture](ARCHITECTURE.md), [security](SECURITY.md) and report design chapter. |
| 11 · Formatting | “Times New Roman, 14 pt, 1.0 line spacing.” | Complete | Verified 14 pt Times New Roman and single spacing in the [editable report](exam/CodeForge_Final_Exam_Report.docx). |
| 11 · Formatting | “Margins: 2.5 cm on all sides.” | Complete | A4 section with 2.5 cm margins on each side. |
| 11 · Formatting | “Numbering of pages is mandatory.” | Complete | Word PAGE field and visible page numbers 1–21 in the PDF. |
| 11 · Formatting | “Tables, figures, and diagrams must have captions and be referenced in the text.” | Complete | Figures A1 and A2, Listing A1 and Tables A1 and B1 are captioned and referenced in the report’s text. |
| 11 · Presentation and defense | “Each student (or team) must prepare a short presentation (7–10 minutes).” | Complete | [English speaker script](exam/CodeForge_Final_Defense_Script_EN.md) follows slides 1–18 and the supplied notes. Estimated rehearsal time 8:26. Actual delivery remains unverified. |
| 11 · Presentation and defense | “The defense should include: description of the problem, research methodology, main results, and conclusions.” | Complete | Slides 2–4 define the problem, slide 6 explains the method, slides 16–17 present results and trade-offs, and slide 18 concludes. |
| 11 · Presentation and defense | “Answers to the instructor’s and classmates’ questions are mandatory.” | Unverified | Actual Q&A occurs at the exam. [Practice questions](DEFENSE_QUESTIONS.md). |

## Topic 7 and scope

The approved list on page 12 names **Advanced Learning Management System** and describes it as “design a configurable educational platform supporting different user roles, learning paths, assessment strategies, notifications, course recommendations, and progress tracking.”

CodeForge is a developer-learning SaaS. Its goals, milestones and tasks provide configurable paths. Learner and administrative roles, assessment strategies, notifications and proof-based progress cover most of the approved topic. AI Coach and Weakness Map suggest practice or focus areas. A formal course catalogue and course-level recommendation engine remain outside the demonstrated scope. Lecturer approval of the adaptation was confirmed by the submitting team.

## Rubric on page 11

| Criterion | Weight | Evidence for review |
| --- | ---: | --- |
| Relevance and originality of the topic | 20% | Report introduction and topic mapping. |
| Theoretical basis and correct use of literature | 20% | Report theory and cited references. |
| Analytical depth and practical recommendations | 30% | Factory Method refactor, tests and comparative analysis. |
| Structure, formatting, and compliance with requirements | 10% | Paginated report and editable source. |
| Quality of presentation and defense | 20% | Deck, speaker notes, timing plan and Q&A. The oral grade is pending. |

## Submission checks

| Item | Status | Evidence |
| --- | --- | --- |
| Supplied PowerPoint | Complete | The 30-slide file was copied byte for byte, preserving layout, slide order and speaker notes. SHA-256: `19ed4de4c31a89b675dc3c394bf3f7166c2866c3553ecc3725b59da23b606f5c`. |
| Presentation PDF | Complete | 30 pages, exported in the supplied slide order. |
| Historic presentation links and QR | Complete | The slide 18 QR resolves to the public v1.1.0 baseline. Embedded links remain as supplied. [Current submission release](https://github.com/phosphy-ll/CodeForge/releases/tag/v1.1.1-academic). |
| Individual contribution | Unverified | Each student must provide their own activities and evidence. [Contribution worksheet](exam/TEAM_CONTRIBUTION.md). |
