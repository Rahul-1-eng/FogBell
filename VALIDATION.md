# FogBell | Validation & Impact Assessment

## 1. Validation Framework

FogBell adopts a multi-layered evaluation framework designed to assess algorithmic correctness, policy compliance, operational resilience, usability and practical applicability.

| Validation layer | Method | Status |
|---|---|---|
| Algorithmic correctness | Comparison against independent exhaustive search across 100 deterministic shifts | Documented |
| Policy compliance | AWS Cedar authorization and constraint testing | Documented |
| Operational resilience | Delay, cancellation and recovery simulations | Initial verification documented |
| Extended stress testing | 50 additional synthetic scenarios | Awaiting execution |
| User experience | Preliminary voluntary survey | Initial feedback collected |
| Operational field validation | Live campus transportation pilot | Planned |

## 2. Preliminary User Evaluation

A voluntary feedback survey was distributed alongside a standalone FogBell deployment to assess usability, decision transparency and perceived practical value.

### Quantitative Findings

| Evaluation metric | Result |
|---|---:|
| Survey entries | 10 |
| Self-reported application testers | 9 |
| Research consent | 100% |
| Ease of use | 4.22/5 |
| Decision clarity | 4.44/5 |
| Practical usefulness | 4.44/5 |
| Positive willingness to use | 80% |

Usability ratings are calculated from the nine self-reported testers. Adoption willingness is calculated across all ten survey entries.

### Adoption Intent

- Definitely willing to use: 30%
- Probably willing to use: 50%
- Undecided: 20%

These preliminary findings suggest perceived value and identify opportunities for further development.

## 3. Feedback-Driven Product Roadmap

| Identified opportunity | Proposed enhancement | Priority |
|---|---|---|
| Decision transparency | Explainable allocation timeline and policy rationale | P0 |
| Disruption visibility | Before-and-after allocation comparison | P0 |
| Digital accessibility | Printed instructions and non-smartphone alternatives | P0 |
| Driver coordination | Exportable SMS and WhatsApp summaries | P1 |
| Scheduling accuracy | Optional live train delay integration | P1 |
| Night-time usability | High-contrast interface and larger controls | P1 |
| Learning curve | Interactive onboarding and guided simulations | P2 |

## 4. Extended Stress-Testing Framework

An additional suite of 50 AI-assisted synthetic scenarios has been prepared.

| Scenario category | Cases |
|---|---:|
| Train delays | 10 |
| Driver cancellations | 8 |
| Accessibility constraints | 6 |
| Seating capacity | 6 |
| Offline operation | 6 |
| Midnight scheduling | 4 |
| Combined disruptions | 5 |
| Invalid inputs | 5 |
| **Total** | **50** |

These scenarios are awaiting execution. No pass rate is claimed.

## 5. Future Impact Measurement

A controlled campus pilot should measure:

- Passenger allocation success rate.
- Manual versus automated planning time.
- Total passenger waiting time.
- Policy violation rate.
- Disruption recovery time.
- Accessibility requirement satisfaction.
- Offline task completion rate.
- Coordinator workload.

These metrics will establish whether the system delivers measurable improvements under operational conditions.

## 6. Responsible Validation and Research Integrity

FogBell distinguishes between documented automated verification, synthetic evaluation and participant-reported feedback.

The separate dataset of 50 AI-generated mock survey responses is excluded from participant statistics.

Survey entries are self-reported, and participant identities, independence and testing activities have not been independently verified. The current sample is small and may not represent the wider campus population.

No actual travel-time savings, operational deployment outcomes or statistically representative adoption rates are claimed.

## 7. Reproducibility

- **Standalone pilot:** https://splendorous-kheer-07a92e.netlify.app/
- **Source code:** https://github.com/Rahul-1-eng/FogBell
- **Demonstration:** https://youtu.be/sGbEGkqhZsg

Automated verification can be reproduced using `npm ci` followed by `npm test`.

## 8. Conclusion

FogBell combines offline-first computing, explainable policy enforcement and exact combinatorial optimization to address transportation coordination under uncertain conditions.

Documented technical verification and preliminary survey findings provide a foundation for further evaluation. The next milestone is controlled operational validation with actual campus transportation coordinators.

**From uncertainty to coordinated action — even when connectivity disappears.**
