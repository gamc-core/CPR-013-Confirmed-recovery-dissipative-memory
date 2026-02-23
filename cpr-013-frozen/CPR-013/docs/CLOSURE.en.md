# CPR-013 — Formal closure (EN)

Date: 2026-02-19  
Location: Lima, Peru

## Identification
- Artifact: CPR-013
- Operative condition: Confirmed recovery with dissipative memory
- Status: FROZEN

Frozen means: no further traces may be produced.
Any execution producing new traces is not CPR-013.

## Intended condition
The system may re-enter only if pressure grows again after a verified recovery phase.
Recovery must be sustained and must clear historical fatigue.

## Observed evidence
- ACTIVE → WITHDRAWN occurs unambiguously.
- RECOVERED appears only after sustained pressure below recovery_threshold.
- History and averages are cleared on RECOVERED.
- Re-entry to ACTIVE only occurs from RECOVERED.

Evidence available in logs.

## Invariants (validated)
1) No re-entry without recovery.
2) Recovery is time-based, not instantaneous.
3) RECOVERED performs no regulation.
4) Historical fatigue is discarded.
5) Withdrawal is complete.

## What is NOT proven
- No claim of optimal thresholds.
- No claim of generalization.
- No claim of convergence.
- No detection of “true health”.
- No guarantee re-entry is always desirable.

## Failure / limits
- Recovery depends on chosen time window.
- Pressure is a proxy, not a ground truth.
- No adversarial robustness proven.

## Freeze decision
CPR-013 is frozen because it demonstrates a structural law:
re-entry requires confirmed recovery, not memory persistence.

Any extension belongs to CPR-014+.

Status: SEALED.