# ADR 0006: Make progress feel immediate, without turning the board into treatment

- **Status:** Accepted as product intent. Tactile sound is not implemented.
- **Date:** 2026-12-18
- **Record:** The status line above, and every cell under “In the mockup”, record `mockup/index.html` on this date. They are not kept in step with the app. A difference there is expected. Rows that state what the app does are kept current. The app’s clicks are [ADR 0008](0008-archive-repeat-sound.md).

## Context

The board is meant for people who want a kanban that is easier to start and more satisfying to continue, including people with attention-deficit/hyperactivity disorder (ADHD). ADHD is not one experience. The US Centers for Disease Control and Prevention describe predominantly inattentive, predominantly hyperactive-impulsive, and combined presentations, and note that signs can look different in adults than in children ([CDC, Symptoms of ADHD](https://www.cdc.gov/adhd/signs-symptoms/)). Inattention includes trouble organising and finishing work ([CDC, clinical care](https://www.cdc.gov/adhd/hcp/clinical-care/index.html)).

This page is an environment someone can open. It is not a diagnosis, a therapy, or a claim that these colours or sounds help every person with ADHD. [NICE NG87](https://www.nice.org.uk/guidance/ng87/chapter/recommendations) treats environmental changes as specific to the person: seating, light, noise, shorter stretches of focus, fewer distractions. A bright board can be the wrong environment for someone who needs less stimulation.

## What the open research supports

These papers are free to read. They are about attention, motivation, delay, and feedback. They were not studies of kanban boards, pixel art, or this palette.

- **Motivation and reward circuitry.** In non-medicated adults, Volkow and colleagues found lower dopamine transporter and D2/D3 receptor availability in parts of the reward pathway, and those measures tracked attention ratings ([Volkow et al., 2009, PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC2958516/)). A follow-up tied the same pathway to a questionnaire measure of achievement motivation in the ADHD group ([Volkow et al., 2011, PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3010326/)). That is a reason to care about motivation. It does not show that a colourful screen raises dopamine or that anyone retains the app because the columns are yellow, lavender, and mint.
- **Sooner feedback rather than a distant payoff.** One account of ADHD describes a motivational pathway, delay aversion: a tendency to choose a smaller reward now over a larger one later. Dalen, Sonuga-Barke, Hall, and Remington found this separable from inhibitory difficulty in a small preschool sample ([Dalen et al., 2004, PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC2565443/)). The design consequence used here is to make the next stage visible at the moment of action (the card moves), rather than storing progress as a score paid off later.
- **Reinforcement close to the action.** In a laboratory vigilance task, performance-based reinforcement improved sustained attention, with a larger hit-rate gain for the children with ADHD than for the other children ([Bubnik et al., 2015, PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4269577/)). A review of learning research used in parent and teacher training recommends high rates of immediate reinforcement while a behaviour is being learned ([van der Oord and Tripp, 2020, PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7585566/)). The CDC’s public advice is the everyday version: break work into shorter steps, and praise or otherwise reward small steps ([CDC, Treatment of ADHD](https://www.cdc.gov/adhd/treatment/index.html)).
- **Sound as feedback, not as a proven ADHD treatment.** Continuous gain-or-loss feedback improved accuracy for children with ADHD and for comparison children; the ADHD group also showed a different late brain response to that feedback ([Groen et al., 2013, PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3605450/)). That study used on-screen points, including loss. It supports putting a perceptible consequence next to the action. It does not test pixel sound effects, and the accuracy benefit was not unique to ADHD.
- **Colour is a weak and mixed lever.** The NICE evidence discussion notes reports that some children with ADHD seek stimulation when little is available, and it also says the evidence for adding stimulation through recreation is poor ([NICE NG87 full guideline PDF](https://www.nice.org.uk/guidance/ng87/evidence/full-guideline-pdf-4783651311), section 7.4.1). An open study of a game found that swapping cue colours (blue-yellow instead of red-green) slowed attention tasks, more so in the ADHD group ([Silva and Frère, 2011](https://biomedical-engineering-online.biomedcentral.com/articles/10.1186/1475-925X-10-74)). Colour can change performance in either direction. This board’s palette is a choice, not a retention result.

## Decision

The board stays a kanban. The intended reward is the feeling of moving forward, delivered when the person acts.

| Choice | Rationale | In the mockup |
| --- | --- | --- |
| Subtasks, a tiny first step, and a progress bar | Shorter steps and a visible record of a small win, in line with the CDC tip to break work up and mark small steps. | Steps and the bar are implemented. A card cannot gain new steps in the UI. |
| First completed step moves To do → Doing; **Move to Done** is a deliberate click | The column change is the immediate consequence. It is not saved up as points. Delay-aversion research is why the move happens now; the manual last step is so finishing stays a choice. | Implemented. See [ADR 0003](0003-column-movement-rules.md). |
| Playful 8-bit colour, mint for Done, a short hop and a pixel burst | Stimulation and a clear “this moved” signal. The colours also separate stages so progress is readable. This is not evidence that the theme increases retention or dopamine. The visual references, Krillion and Geographido, are [ADR 0009](0009-visual-references.md). | Look and motion are implemented. A CRT overlay is not. |
| Tactile sound on a check and on a stage change | A sound is feedback in the same moment as the click, which is the role Groen and colleagues studied with visual feedback. The sound should mark progress. It should not punish a miss. | Planned. Today, if sound is on, a tick and a three-note chime stand in. They stay off until Settings enables them ([ADR 0005](0005-calm-defaults.md)). |
| No score, rank, streak, or collectible | The stage change is the reward. A point total would move the payoff off the card and into a number. | Absent on purpose. |

## Other choices already in the mockup

These are in `mockup/index.html`. They were checked against freely readable sources on 18 December 2026. None of those sources tested this board.

| Choice | Why it is here | Source, and the limit of it |
| --- | --- | --- |
| Doing cards stay open. To do and Done stay short. Doing shows five steps, then “show N more”. Filter sits in a menu. Settings opens in a window. Past ten steps, the bar becomes one solid fill. | Less has to be held in mind at once. The open list is the work in progress. | Children with ADHD and children with low working memory had similar working-memory scores ([Holmes et al., 2014, PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4260512/)). A review of everyday working-memory work includes adapting the environment to lower the load ([Rowe et al., 2019, PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6686208/)). That review did not find that a kanban layout helps. |
| **Spin for me** puts every visible To do task on a wheel. Even slices are the default. Urgent, in Settings, gives a sooner due date and a higher priority a larger slice. **Let's go** moves the landed card to the top of that list. Closing before that leaves the order alone. | The owner asked for a prize wheel in place of the die. It is a way to start one task, not a clinical recommendation. No study was found that a prize wheel improves task choice for people with ADHD. | Implemented in the app. The prototype still uses the die, which highlights one card and does not reorder. |
| A due date, when set, is written on the card. Today, tomorrow, and overdue use the same yellow badge as other labels. There is no red alarm style. | The date sits on the card instead of having to be remembered. The badge does not add a second, harsher signal. | A review of adult time-perception studies found the set of studies small and the results mixed ([Mette, 2023, PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9962130/)). No freely available study was found that this yellow badge is easier to live with than a red one. |
| The board opens already filled. Adding a card is one click, filed as Personal. There is no setup step. | Fewer choices before the first action. [CDC treatment advice](https://www.cdc.gov/adhd/treatment/index.html) includes limiting choices and keeping directions short. | That page is advice for parents of children, not a test of an empty versus a filled app. |
| Sound stays off until it is turned on. Motion starts off when the browser asks for reduced motion, and settings can turn it off. | Some people want more sensation and some want less. Both patterns are reported alongside ADHD, and they are not the same thing. | Sensory processing problems are reported more often in children with ADHD; the research is thin ([Ghanizadeh, 2011, PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3149116/)). ADHD symptoms and sensory over-responsivity also occur separately ([Ben-Sasson et al., 2014, PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5972373/)). Reduced motion follows [WCAG 2.2, Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html), which is a general accessibility rule. |
| Undo puts the board back, including after a drag. | A move that was a mistake should be cheap to reverse. | This is [Nielsen’s “user control and freedom”](https://www.nngroup.com/articles/user-control-and-freedom/), a general interface rule. No ADHD study of an undo stack was found. It is kept because trying a column should not be permanent. |
| Task sentences use a reading face. Pixel type is limited to the board name, column titles, and category tabs. | The words of the task have to stay readable when the chrome is decorative. | No ADHD-specific font study was found that justifies this pair of typefaces. The split is a readability choice. |

## Alternatives

- A plain list, with the same columns and no motion or sound. Rejected because the product owner wants the moment of progress to feel satisfying, and because immediate, noticeable feedback is the part of the research this board is using.
- Points or a streak as the reward. Rejected. The cited work is about reinforcement and motivation, not about a public score, and a broken streak is a punishment this board is not trying to build.
- Treating the colourful theme as a clinical intervention. Rejected. The sources do not show that this palette improves retention.

## Consequences

- Copy about ADHD should name people, link a free source, and say what that source measured. It should not say the board treats ADHD or raises dopamine.
- The app’s clicks, archive, and repeat are [ADR 0008](0008-archive-repeat-sound.md). Sound fires on a check and on a column change, stays optional, and does not mark a miss. The mockup still uses the placeholder beep and chime.
- Someone who prefers a quieter tool can turn motion and sound off. That matches NICE’s point that the right environment is individual.
