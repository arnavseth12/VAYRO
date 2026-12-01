'use strict';
// Each page is [title, body]. Body lines: "# " "## " headings, "- " bullet, "1. " numbered,
// "[] " to-do, "> " quote, "! " callout, "---" divider, anything else is text.
const TEMPLATES=[
{id:'weekly',title:'Weekly study planner',icon:'calendar',cat:'Study planners',goals:['Stay focused','Track classes and dates'],desc:'Plan the week, then check it off.',pages:[['Weekly study planner',`! Fill in the top three first. Everything else comes second.
## Top 3 this week
[] 
[] 
[] 
## Monday
[] 
## Tuesday
[] 
## Wednesday
[] 
## Thursday
[] 
## Friday
[] 
## Weekend
[] 
---
## Friday review
What went well?
What moves to next week?`]]},
{id:'cornell',title:'Cornell notes',icon:'note',cat:'Class notes',goals:['Take notes'],desc:'Cues, notes and a summary for each lecture.',pages:[['Cornell notes',`! During class write notes. After class add cues. Then summarize from memory.
Topic:
Date:
## Notes
- 
## Cue questions
- 
## Summary
In my own words:`]]},
{id:'research',title:'Research paper tracker',icon:'flask',cat:'Research papers',goals:['Write papers'],desc:'Sources, outline and drafting checklist.',pages:[['Research paper',`## Research question
## Thesis
## Milestones
[] Pick a topic
[] Find five sources
[] Outline
[] First draft
[] Revise
[] Check citations
[] Submit`],['Sources',`! One section per source. Note the page number for every quote.
## Source 1
Citation:
Main argument:
- Useful quote (page ):`],['Outline and draft',`## Introduction
## Methods
## Results
## Discussion
## Conclusion`]]},
{id:'classhub',title:'Class hub',icon:'bag',cat:'Class notes',goals:['Take notes','Track classes and dates'],desc:'One home page for a course.',pages:[['Class hub',`## Essentials
Instructor:
Office hours:
Room:
## Grading
- Exams:
- Assignments:
- Participation:
## Questions to ask
[] `]]},
{id:'exam',title:'Exam prep',icon:'target',cat:'Study planners',goals:['Stay focused','Track classes and dates'],desc:'A countdown plan with active recall.',pages:[['Exam prep',`Exam date:
Format:
## Topics (mark how sure you are)
[] Topic 1 (shaky / okay / solid)
[] Topic 2 (shaky / okay / solid)
## Plan
1. One week out: find the shaky topics
2. Practice from memory, then check your notes
3. Do a timed practice test
4. Night before: light review and sleep
## Questions I got wrong
- `]]},
{id:'reading',title:'Reading log',icon:'book',cat:'Class notes',goals:['Take notes','Write papers'],desc:'Keep what you read from fading.',pages:[['Reading log',`## Title and author
Pages read:
Big idea:
- Something I disagree with:
- Something to look up:
> A line worth keeping`]]},
{id:'assignments',title:'Assignment tracker',icon:'check',cat:'Study planners',goals:['Track classes and dates'],desc:'To-dos with due dates that show in the calendar.',pages:[['Assignment tracker',`! Pick a date next to a to-do and it appears in your calendar.
## To do
[] 
[] 
## Submitted
- `]]},
{id:'grades',title:'Grade tracker',icon:'chart',cat:'Study planners',goals:['Track classes and dates'],desc:'Record scores and weights per class.',pages:[['Grade tracker',`! Final grade = each category average × its weight, added together.
## Class name
- Exams (weight %): scores
- Homework (weight %): scores
- Projects (weight %): scores
Current estimate:
Goal:`]]},
{id:'habits',title:'Habit tracker',icon:'leaf',cat:'Habits and focus',goals:['Stay focused'],desc:'A few small habits, one week at a time.',pages:[['Habit tracker',`## This week
[] Review notes for 10 minutes
[] One focus session
[] Plan tomorrow
[] Sleep on time
! Missed a day? Just pick it back up.`]]},
{id:'project',title:'Project board',icon:'grid',cat:'Project trackers',goals:['Write papers','Stay focused'],desc:'Next, doing and done.',pages:[['Project board',`Goal:
Deadline:
## Next
[] 
## Doing
[] 
## Done
- 
## Who does what
- `]]},
{id:'syllabus',title:'Syllabus tracker',icon:'file',cat:'Class notes',goals:['Track classes and dates'],desc:'Pull every date and policy into one place.',pages:[['Syllabus tracker',`## Key dates
[] First exam
[] Midterm
[] Final
## Policies
- Late work:
- Attendance:
## Materials
[] Textbook`]]},
{id:'lab',title:'Lab report',icon:'flask',cat:'Research papers',goals:['Write papers'],desc:'The standard sections, ready to fill.',pages:[['Lab report',`## Title
## Objective
## Hypothesis
## Materials
- 
## Procedure
1. 
## Data
## Analysis
## Sources of error
## Conclusion`]]}
];
