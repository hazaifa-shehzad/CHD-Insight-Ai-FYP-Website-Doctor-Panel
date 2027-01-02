# F5 clinical data audit

1 January 2027. Written for the CHD Insight AI team: the project owner, Hashir (ML) and whoever starts F6 and F7.

Paths starting with `src/` and `app/(doctor)` are in the frontend repository. Paths starting with `be:` are in the backend repository (`CHD-Insight-AI-Backend`). `CD/` is short for `src/features/doctor/clinical-data/`. Line numbers are those of the working tree on the date above. Nothing has been committed.

"Confirmed" below means shown by code, a test or a database query. "Unverified" means the project files do not settle it.

## 1. Executive summary

The clinical form now saves, reloads, corrects and clears all 26 model-related fields, the clinical notes and two eligibility answers through the real API. The saved rows were checked with separate SQL queries in an isolated PostgreSQL database.

- Saving the form does not create or approve model input. Changing a mapped value or an eligibility answer withdraws an existing research approval. Editing notes does not.
- No backend source, migration, model artifact or dependency was changed.
- Final results: 446 of 446 frontend tests, 22 of 22 live browser checks, no TypeScript or lint errors, and a successful production build.
- Engineering work for F5 is complete. The medical meaning of the fields is not: no unit and no category code is verified. Section 26 lists the questions for Hashir.
- F6 can begin. A real analysis (F7) still needs an approved source record for each case, and there is no doctor-facing way to create one, by design.

## 2. Initial implementation defects

Confirmed in the version before F5 (visible with `git diff HEAD`):

| # | Defect | Correction |
|---|---|---|
| 1 | Repeated measurements were single numbers, so order, duplicates and missing positions were lost | Ordered lists, `CD/components/clinical-field.tsx:119` |
| 2 | Every save sent both eligibility answers as null, and the form had no way to answer them | Yes, No and Not recorded controls, `CD/components/clinical-eligibility.tsx:19`; only changed answers are sent, `CD/utils/clinical-form.utils.ts:32` |
| 3 | An emptied field was dropped from the request, so the old value stayed on the server | An emptied field is sent as null, `CD/utils/clinical-form.utils.ts:30` |
| 4 | Each save also sent a second nested copy (`rawPayload`) with a client time | Removed, together with `cardium-clinical-snapshot.ts` |
| 5 | The form applied numeric ranges and units the contract does not verify | Removed. See section 10 |
| 6 | The live schema and history vocabulary were not checked against the form | `bindClinicalFields`, `CD/api/clinical-schema.api.ts:69`; editing is unavailable on a mismatch |
| 7 | Separate axios clients bypassed the shared session handling | Shared `apiClient`, `CD/api/clinical-data.api.ts:2` |
| 8 | Two doctors' tabs could silently overwrite each other | Saved time is compared before writing, `CD/api/clinical-data.api.ts:67`. See the limit in section 7 |
| 9 | Failed cases were read-only for clinical data although the backend allows the edit | `src/features/doctor/cases/utils/case-permissions.ts:75` |

Found and corrected in the final F5 review:

| # | Defect | Correction |
|---|---|---|
| 10 | The form offered raw answers named "Source code N", including physical activity 3, which the contract forbids | Hidden unless already saved, `CD/components/clinical-field.tsx:223` |
| 11 | A box with unreadable text looked empty after changing section but still blocked saving | Treated as missing on return, `CD/components/clinical-field.tsx:161` |
| 12 | One older spelling in a saved row could stop the whole record from opening | Normalized on reading only, `CD/schemas/clinical-data.schema.ts:116` |
| 13 | An unknown saved answer was displayed as "Not recorded" | Shown as saved, `CD/utils/clinical-display.utils.ts:28` |
| 14 | A failed refresh gave no sign that unsaved entries were kept | Messages in `CD/components/clinical-data-screen.tsx` and `src/features/doctor/cases/components/case-boundary.tsx` |

## 3. Field-by-field mapping matrix

These statements hold for all 26 rows and are not repeated in the table:

- **Model relevance:** yes, all 26. **Documentation relevance:** yes, each is part of the clinical record.
- **Storage of the doctor's entry:** `clinical_additional_data.frontend_values` under the form key. It is not model input.
- **Storage of approved model input:** `clinical_model_inputs.clinical_values` under the CARDIUM key, written only by the internal approval service.
- **Verified unit:** none. The mapping file names a proposed unit but marks it unverified, so the form shows no unit.
- **Mapping status:** `STRUCTURAL_MAPPING_IDENTIFIED; SEMANTICS_NOT_FULLY_VERIFIED`.
- **Source:** `be:docs/contracts/CHD_Insight_AI_Frontend_to_CARDIUM_Mapping.csv`, `be:docs/contracts/CHD_Insight_AI_Backend_Validation_Contract_V1.json`, `be:app/services/clinical_mapping.py:10`, `be:app/schemas/clinical_data.py:17-42` and `CD/constants/clinical-fields.constants.ts`.

In the last column, Q numbers refer to section 26. "Required" means required to mark the form complete. A draft requires nothing.

| Label | Form key | Section | TypeScript type | Frontend validation | Backend field and type | CARDIUM field | Required | Shape | Max items | Missing | Options | Uncertainty |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Maternal age | `ageYears` | Maternal information | number or (number or null)[] | finite, not -1, max 10 | `ageYears`: Observation10 | `age` | Yes | list | 10 | null position; field null | n/a | Q1 unit, Q4 order |
| Body mass index | `bodyMassIndex` | Maternal information | number or (number or null)[] | finite, not -1, max 10 | `bodyMassIndex`: Observation10 | `body_mass_index` | No | list | 10 | null position; field null | n/a | Q1 unit, Q4 order |
| Gestational age | `gestationalAgeWeeks` | Pregnancy and gynecological history | number or (number or null)[] | finite, not -1, max 10 | `gestationalAgeWeeks`: Observation10 | `gestational_age` | Yes | list | 10 | null position; field null | n/a | Q1 unit, Q4 order |
| Gestational week of imaging | `gestationalWeekOfImaging` | Pregnancy and gynecological history | number or (number or null)[] | finite, not -1, max 10 | `gestationalWeekOfImaging`: Observation10 | `gestational_week_of_imaging` | Yes | list | 10 | null position; field null | n/a | Q1 unit, Q4 order |
| Pregnancies | `pregnancies` | Pregnancy and gynecological history | number | whole, 0 or more, section 12 rule | `pregnancies`: int | `pregnancies` | No | scalar | 1 | null | n/a | Q5 counting rule |
| Vaginal births | `vaginalBirths` | Pregnancy and gynecological history | number | whole, 0 or more, section 12 rule | `vaginalBirths`: int | `vaginal_births` | No | scalar | 1 | null | n/a | Q5 counting rule |
| Cesarean sections | `cesareanSections` | Pregnancy and gynecological history | number | whole, 0 or more, section 12 rule | `cesareanSections`: int | `cesarean_sections` | No | scalar | 1 | null | n/a | Q5 counting rule |
| Miscarriages | `miscarriages` | Pregnancy and gynecological history | number | whole, 0 or more, section 12 rule | `miscarriages`: int | `miscarriages` | No | scalar | 1 | null | n/a | Q5 counting rule |
| Ectopic pregnancies | `ectopicPregnancies` | Pregnancy and gynecological history | number | whole, 0 or more, section 12 rule | `ectopicPregnancies`: int | `ectopic_pregnancies` | No | scalar | 1 | null | n/a | Q5 counting rule |
| Platelets | `platelets` | Hemogram results | number or (number or null)[] | finite, not -1, max 2 | `platelets`: Observation2 | `platelets` | No | list | 2 | null position; field null | n/a | Q1, Q2 unit and scale, Q4 order |
| Hemoglobin | `hemoglobin` | Hemogram results | number or (number or null)[] | finite, not -1, max 2 | `hemoglobin`: Observation2 | `hemoglobin` | No | list | 2 | null position; field null | n/a | Q1 unit, Q4 order |
| Hematocrit | `hematocrit` | Hemogram results | number or (number or null)[] | finite, not -1, max 2 | `hematocrit`: Observation2 | `hematocrit` | No | list | 2 | null position; field null | n/a | Q1 unit, Q4 order |
| White blood cells | `whiteBloodCells` | Hemogram results | number or (number or null)[] | finite, not -1, max 2 | `whiteBloodCells`: Observation2 | `white_blood_cells` | No | list | 2 | null position; field null | n/a | Q1, Q2 unit and scale, Q4 order |
| Neutrophils | `neutrophils` | Hemogram results | number or (number or null)[] | finite, not -1, max 10 | `neutrophils`: Observation10 | `neutrophils` | No | list | 10 | null position; field null | n/a | Q1, Q2 unit and scale, Q4 order |
| Tobacco use | `tobaccoUse` | Lifestyle and screening | string or number | listed option | `tobaccoUse`: str or int | `tobacco_use` | No | scalar | 1 | null | yes, no; source codes 0,1 | Q3 code meaning |
| Alcohol use | `alcoholUse` | Lifestyle and screening | string or number | listed option | `alcoholUse`: str or int | `alcohol_use` | No | scalar | 1 | null | yes, no; source codes 0,1 | Q3 code meaning |
| Nutritional deficiencies | `nutritionalDeficiencies` | Lifestyle and screening | string or number | listed option | `nutritionalDeficiencies`: str or int | `nutritional_deficiencies` | No | scalar | 1 | null | yes, no; source codes 0,1 | Q3 code meaning |
| Physical activity | `physicalActivity` | Lifestyle and screening | string or number | listed option | `physicalActivity`: str or int | `physical_activity` | No | scalar | 1 | null | yes, no; source codes 0,1,3 | Q3 code meaning |
| Screening procedures | `screeningProcedures` | Lifestyle and screening | string or number | listed option | `screeningProcedures`: str or int | `screening_procedures` | No | scalar | 1 | null | yes, no; source codes 0,1 | Q3 code meaning |
| Chromosomal abnormality | `chromosomalAbnormality` | Risks and screening | string or number | listed option | `chromosomalAbnormality`: str or int | `chromosomal_abnormality` | No | scalar | 1 | null | yes, no; source codes 0,1 | Q3 code meaning |
| Thromboembolic risk | `thromboembolicRisk` | Risks and screening | string or number | listed option | `thromboembolicRisk`: str or int | `thromboembolic_risk` | No | scalar | 1 | null | low, intermediate, high; source codes 0,1,2 | Q3 code meaning |
| Psychosocial risk | `psychosocialRisk` | Risks and screening | string or number | listed option | `psychosocialRisk`: str or int | `psychosocial_risk` | No | scalar | 1 | null | low, intermediate, high; source codes 0,1,2 | Q3 code meaning |
| Depression screening | `depressionScreening` | Risks and screening | string or number | listed option | `depressionScreening`: str or int | `depression_screening` | No | scalar | 1 | null | yes, no; source codes 0,1,2 | Q3 code meaning |
| Hereditary history | `hereditaryHistory` | Medical histories | string[] | live vocabulary, max 8, `none` alone | `hereditaryHistory`: list[str], max 8 | `hereditary_history` | No | list | 8 | null or [] ; internal `NA` | 43 live terms, `NA` hidden | Q6 meaning of `none` |
| Pathological history | `pathologicalHistory` | Medical histories | string[] | live vocabulary, max 8, `none` alone | `pathologicalHistory`: list[str], max 8 | `pathological_history` | No | list | 8 | null or [] ; internal `NA` | 73 live terms, `NA` hidden | Q6 meaning of `none` |
| Pharmacological history | `pharmacologicalHistory` | Medical histories | string[] | live vocabulary, max 9, `none` alone | `pharmacologicalHistory`: list[str], max 9 | `pharmacological_history` | No | list | 9 | null or [] ; internal `NA` | 50 live terms, `NA` hidden | Q6 meaning of `none` |

Items outside the 26:

| Label | Key | Section | Type and validation | Storage | CARDIUM | Required | Missing | Options |
|---|---|---|---|---|---|---|---|---|
| Optional clinical notes | `clinicalNotes` | Medical histories | string, up to 5,000 characters, no control characters | `clinical_additional_data.clinical_notes`, mirrored in `frontend_values` | none | No | null | free text |
| Singleton pregnancy | `singletonPregnancyConfirmed` | Maternal information | boolean or null | `singleton_pregnancy_confirmed` | none; readiness gate | For analysis only | null | Yes, No, Not recorded |
| Prenatal fetal cardiac examination | `prenatalFetalCardiacExamConfirmed` | Maternal information | boolean or null | `prenatal_fetal_cardiac_exam_confirmed` | none; readiness gate | For analysis only | null | Yes, No, Not recorded |

## 4. Canonical CARDIUM inventory

26 fields: 9 numeric lists, 5 counts, 9 category codes and 3 history lists (`be:app/core/enums.py:35-39`). The clinical transformer turns them into 97 features. F5 did not change feature order, preprocessing, WoE values or thresholds.

"Observed values" describe the dataset. The contract states they are not clinical safety limits.

| CARDIUM field | Type | Max items | Observed values |
|---|---|---|---|
| `age` | number_array | 10 | 17 to 47 |
| `body_mass_index` | number_array | 10 | 17.04 to 43 |
| `gestational_age` | number_array | 10 | 0 to 41.3 |
| `gestational_week_of_imaging` | number_array | 10 | 4 to 40.5 |
| `platelets` | number_array | 2 | 58500 to 443000 |
| `hemoglobin` | number_array | 2 | 9.2 to 17 |
| `hematocrit` | number_array | 2 | 28.8 to 49.6 |
| `white_blood_cells` | number_array | 2 | 1800 to 23533.3 |
| `neutrophils` | number_array | 10 | 600 to 18556.5 |
| `pregnancies` | numeric_scalar | 1 | 0, 1, 2, 3, 4, 5, 6, 7, 8, 9 |
| `vaginal_births` | numeric_scalar | 1 | 0, 1, 2, 3, 4, 8 |
| `cesarean_sections` | numeric_scalar | 1 | 0, 1, 2, 3 |
| `miscarriages` | numeric_scalar | 1 | 0, 1, 2, 3, 4, 6 |
| `ectopic_pregnancies` | numeric_scalar | 1 | 0, 1, 2 |
| `tobacco_use` | numeric_scalar | 1 | 0, 1 |
| `alcohol_use` | numeric_scalar | 1 | 0, 1 |
| `nutritional_deficiencies` | numeric_scalar | 1 | 0, 1 |
| `physical_activity` | numeric_scalar | 1 | 0, 1, 3 |
| `screening_procedures` | numeric_scalar | 1 | 0, 1 |
| `chromosomal_abnormality` | numeric_scalar | 1 | 0, 1 |
| `thromboembolic_risk` | numeric_scalar | 1 | 0, 1, 2 |
| `psychosocial_risk` | numeric_scalar | 1 | 0, 1, 2 |
| `depression_screening` | numeric_scalar | 1 | 0, 1, 2 |
| `hereditary_history` | string_array | 8 | 43 raw distinct strings |
| `pathological_history` | string_array | 8 | 74 raw distinct strings |
| `pharmacological_history` | string_array | 9 | 50 raw distinct strings |

The history counts above are for the full raw dataset. The Fold 2 vocabulary, which the server enforces, holds 44 hereditary, 74 pathological and 51 pharmacological terms, each including the internal `NA`.

## 5. Additional clinical field inventory

There is one additional documentation field, `clinicalNotes`, plus the two eligibility answers. No reviewed source defines any other structured documentation field, so none was added.

- The `additional_fields` JSON column exists, but no form writes it and saves leave it unchanged (`be:app/services/clinical_service.py:208`).
- The case has its own `clinicalNotes` in `patient_cases`. That is case metadata and is separate from the clinical form note. The browser check confirmed both are kept apart.

## 6. Verified and unverified definitions

**Verified structure:** the 26 names, which form key corresponds to which CARDIUM key, list or scalar shape, list limits, allowed codes, exact history vocabulary, and the internal -1 marker.

**Unverified meaning:**

- the unit of every measurement, including whether the source blood counts are per microlitre;
- what codes 0, 1, 2 and 3 mean, and whether "yes/no" or "low/intermediate/high" correspond to them;
- whether repeated values are in time order;
- how pregnancies are counted;
- how much missing information still gives a meaningful result.

A matching name is not evidence of a matching meaning. That is why form entries are never converted to model input automatically.

## 7. Frontend request and response contracts

| Call | Used by | Notes |
|---|---|---|
| `GET /api/v1/cases/{id}/clinical-data` | `CD/api/clinical-data.api.ts:25` | `{data: null}` before the first save. Rejected if the case id differs |
| `PUT /api/v1/cases/{id}/clinical-data` | `CD/api/clinical-data.api.ts:44` | `{mode, values, eligibility?}` |
| `GET /api/v1/clinical-data/schema` | `CD/api/clinical-schema.api.ts:61` | Must be `fold2_backend_validation_v1` with 26 fields |
| `GET /api/v1/clinical-data/history-options` | `CD/api/clinical-schema.api.ts:63` | Terms separated by history category |

PUT merges: an omitted key keeps its saved value, null clears it (`be:app/services/clinical_service.py:123-129`). The portal sends changed keys only. `mode` is `draft` or `complete`.

Errors: 403 and 404 say the case is unavailable, 409 asks the doctor to review the saved record, 422 asks them to check entries, and a dropped connection says the save could not be confirmed. A write is never retried automatically (`CD/hooks/use-save-clinical-data.ts:18-41`).

**Known limit, confirmed:** the comparison of saved times happens in the browser before the PUT. Two saves within the same moment can still both succeed, with the later one winning on the fields it changed. Closing this gap needs a version check in the backend, which was not added.

## 8. Database persistence responsibilities

| Table | Responsibility | Written by |
|---|---|---|
| `clinical_additional_data` | One current form record per case, notes, eligibility | Doctor save |
| `clinical_model_inputs` | Versioned 26-field source records and their approval | Internal approval; invalidation adds an unverified version |
| `analysis_input_snapshots` | Exact inputs of one analysis | Analysis queue |
| `clinical_diagnoses`, `research_consents` | Separate records | Never written by the clinical form |

No migration is required and none was written.

## 9. Missing values

- The form stores missing as null. In a list, null keeps the position, for example `[28.5, null, 28.5]`.
- Zero, `false` and "No" are real answers and are kept.
- -1 is used only at the model boundary (`be:app/schemas/clinical_model_input.py:99`). The form refuses a typed -1 and explains that the box should be left blank.
- Older rows containing -1 or `NOT_RECORDED` open as missing (`CD/schemas/clinical-data.schema.ts:116`). They are rewritten only when the doctor saves.
- History `none` means confirmed absence and is different from an empty selection.

## 10. Numeric handling

- Measurements accept finite decimals. Letters, separators and incomplete numbers stay invalid until corrected and never become zero (`CD/utils/number-limits.ts:27`).
- Counts must be whole numbers of zero or more (`CD/utils/number-limits.ts:9`).
- Lists keep order and duplicates. Limits are 2 for platelets, hemoglobin, hematocrit and white blood cells, and 10 for the others.
- No unit is shown, assumed or converted. The form asks for values exactly as they appear in the source.
- **Removed limits.** An earlier request from the project owner limited maternal age to 14–55 and pregnancy weeks to 10–42. No project document supports those limits, the observed dataset values fall outside them (gestational age starts at 0, imaging week at 4), and the F5 task rules out unverified ranges. As a result, an implausible number such as age 200, or a negative measurement other than -1, is accepted by both the form and the server. See Q7.

## 11. History vocabulary

Options come from the server's Fold 2 vocabulary, by category. `NA` is hidden from doctors and refused by the server (`be:app/services/clinical_service.py:147`). `none` removes all other terms and stands alone in the form (`CD/utils/history-selection.utils.ts:5`) and on the server (`be:app/services/clinical_service.py:149`). Limits are 8, 8 and 9 selections. Free-text terms are not accepted. A saved term that has left the vocabulary stays readable, but must be corrected before that field is submitted again.

## 12. Pregnancy validation

Vaginal births + cesarean sections + miscarriages + ectopic pregnancies must not exceed pregnancies (`CD/utils/pregnancy-history-validation.ts:10`, `be:app/services/clinical_service.py:154`). The rule applies only when pregnancies is recorded. Missing counts are not treated as recorded zeros in storage. The rule existed in the backend before F5. Whether the current pregnancy is counted is unverified (Q5), and a multiple birth could legitimately conflict with it.

## 13. Eligibility workflow

Both answers start as "Not recorded" and are never preselected. Each can be Yes, No or cleared. Readiness requires both to be Yes (`be:app/services/readiness_service.py:188-191`). No and Not recorded both block analysis. The browser check confirmed that answering Yes removes only its own blocker. These answers are separate from research consent and from the acknowledgement shown before an analysis.

## 14. Completion calculations

| Measure | Basis | Location |
|---|---|---|
| Required form fields | Maternal age, gestational age and imaging week | `be:app/services/clinical_service.py:31`, `CD/utils/calculate-form-progress.ts:20` |
| Model-related fields recorded | Filled fields out of 26 | `be:app/services/clinical_service.py:43` |
| Analysis readiness | Approved record, eligibility, active model and accepted images | `be:app/services/readiness_service.py:156` |

The review page shows them separately and states that form completion does not grant approval. The first count is a form rule. It is not a statement that three values are medically sufficient.

## 15. Research approval and versioning

- Approval is an internal service call that requires `super_admin`, a source reference and a valid 26-field record (`be:app/services/clinical_service.py:233`). No HTTP route calls it. Doctors and ordinary admins are refused, as tested in `be:tests/integration/test_clinical_integrity.py:18`.
- A changed mapped value or eligibility answer adds a new unverified version and returns the case to draft (`be:app/services/clinical_service.py:223`, `be:app/repositories/clinical_repository.py:17`). The approved version, approver and source reference stay unchanged.
- Changing the study date or facility does the same (`be:app/services/case_service.py:91`).
- Notes-only edits and repeated identical saves add no version.

## 16. Diagnosis and consent separation

The clinical form has no diagnosis or consent field. The integrity test confirms that saves create neither a diagnosis nor a consent row. No label or outcome enters the clinical values.

## 17. Historical record protection

- Processing, completed and archived cases are read-only in the portal, and the server answers 409. Both were checked in the browser session.
- A stored analysis snapshot is identical, column by column, after a later clinical correction (`be:tests/integration/test_clinical_integrity.py:78`).
- A revision starts with an empty clinical record. Values are not copied to it.

## 18. Backend corrections and justification

None were necessary. The backend already merged partial saves, protected approvals and refused invalid input. One test file was added: `be:tests/integration/test_clinical_integrity.py`.

## 19. Modified, created and removed files

**Modified, frontend**

- `CD/api/`: `clinical-data.api.ts`, `clinical-schema.api.ts`
- `CD/components/`: `clinical-data-form.tsx`, `clinical-data-screen.tsx`, `clinical-data-summary.tsx`, `clinical-field.tsx`, `clinical-schema-section.tsx`
- `CD/constants/`: `clinical-fields.constants.ts`, `clinical-fields.test.ts`, `clinical-sections.constants.ts`
- `CD/hooks/`: `use-clinical-data.ts`, `use-clinical-form-progress.ts`, `use-save-clinical-data.ts`
- `CD/schemas/clinical-data.schema.ts`
- `CD/types/`: `clinical-data.types.ts`, `clinical-field.types.ts`
- `CD/utils/`: `calculate-form-progress.ts`, `clinical-display.utils.ts`, `clinical-form.utils.ts`, `clinical-workflow.test.ts`, `history-selection.utils.ts`, `number-limits.ts`, `pregnancy-history-validation.ts`
- `src/features/doctor/analyses/components/`: `analysis-screen.tsx`, `case-review-screen.tsx`, `clinical-data-review.tsx`
- `src/features/doctor/cases/utils/case-permissions.ts`
- `src/features/doctor/cases/components/case-boundary.tsx` (created in F4, one message added)
- `INTEGRATION_PROGRESS.md`

**Created:** `CD/components/clinical-eligibility.tsx`, `CD/clinical-api.test.ts`, `CD/clinical-contract.test.ts`, `CD/clinical-form.test.tsx`, `F5_CLINICAL_DATA_AUDIT.md`, `be:tests/integration/test_clinical_integrity.py`.

**Removed:** `CD/utils/cardium-clinical-snapshot.ts`, which had no remaining use.

`package.json` and `package-lock.json` are unchanged. The working tree also holds uncommitted work from F2 to F4, which was preserved.

## 20. Security and privacy verification

- A second doctor could not open the record in the browser. Cross-owner access is also covered by `be:tests/integration/test_clinical_api.py:120`.
- A save belonging to a signed-out account is discarded and cannot fill the next doctor's cache (`CD/hooks/use-save-clinical-data.ts:45-56`).
- A search of the clinical and analysis folders found no `localStorage`, `sessionStorage` or `console` use.
- Error messages do not repeat clinical values.
- The notes field asks doctors to omit identifying details. Nothing checks this automatically.
- Only synthetic accounts and values were used. No patient record, private `.env` content or development credential was read, and `chd_insight_ai` was not written to.

## 21. Frontend test results

| Check | Result |
|---|---|
| Full Vitest suite, final code | 446 passed, 0 failed, 15 files |
| `tsc --noEmit` | 0 errors |
| `eslint .` | 0 errors, 5 existing warnings |
| `next build` | Succeeded |

The suite had 355 tests when F5 began. Focused runs are part of the 446 and are not added to it.

## 22. Backend test results

All runs used a temporary PostgreSQL instance and the database `chd_insight_ai_test`.

| Run | Result |
|---|---|
| Clinical API and integrity | 13 passed, 1 lock error |
| Unit, ML, research consent, worker lifecycle | 89 passed, 6 skipped, 4 lock errors |
| Cases, sessions, access control, portal contracts, foundation models | 47 passed, 2 lock errors |
| The 7 lock errors run alone, with the whole worker file | 20 passed |
| Final run: clinical API, integrity, mapping and validation | 20 passed |

The 7 errors came from running the three groups at once. The research worker uses a database-wide lock, so only one can be active. The runs overlap, so their totals must not be added together. The 6 skipped tests load the real model and need `CHD_TEST_MODEL=1`. They were left off because F5 forbids real inference.

## 23. Browser results

Real Chrome, the running development site, and an isolated backend: 22 of 22 passed.

1. An empty form saves nothing.
2. Confirmations are not preselected.
3. No raw source codes are offered.
4. A partial draft is accepted.
5. SQL: order, duplicates, missing position, zero, absence and answers are stored.
6. SQL: notes are separate and no model input is created.
7. Values survive a reload.
8. SQL: a cleared value is gone and untouched values are kept.
9. Impossible pregnancy counts are stopped before sending.
10. Completion needs all required fields.
11. A failed save keeps the work and reports no success.
12. A complete form is saved and moves on.
13. The review shows saved answers and the remaining blockers.
14. Answering Yes clears only that blocker.
15. SQL: an answer can be cleared.
16. to 18. No sideways scrolling at 375 px in three sections.
19. to 21. Processing, completed and archived cases are read-only in the portal and on the server.
22. Another doctor cannot open the record.

When the connection drops, the case page replaces the form with "Unable to load case". The entries are kept and return after "Try again".

## 24. PostgreSQL persistence results

Checks 5, 6, 8, 11, 12 and 15 above read the rows through a separate SQL connection, not through the API response. They confirmed `[28.5, null, 28.5]` for age, `0` for pregnancies, `["none"]` for hereditary history, null for an untouched history, `true` and `false` for the eligibility answers, separate notes, and zero `clinical_model_inputs` rows after form saves.

## 25. Unperformed or blocked checks

- **Real inference:** not run, as instructed.
- **Six reference files could not be reviewed because they are empty (0 bytes)** in `be:docs/references/`: `Backend_Implementation_Blueprint_v1.2.docx`, `Frontend_Integration_Changes.docx`, `Frontend_Mapping_and_Integration_Clarifications.pdf`, `ML_Engineer_Remaining_Deliverables.docx`, `ML_Engineering_Response_UPDATED.pdf`, `System_Requirements.pdf`. A definition in one of them could change section 6.
- **Browsers:** only Chrome was used. Firefox, Safari and a physical phone were not.
- **Assistive technology:** no screen reader was used.
- **Simultaneous saves:** the gap in section 7 was found by reading the code and was not reproduced.
- **Manual acceptance:** deferred to F13.

## 26. Questions requiring Hashir's confirmation

- **Q1.** What is the source unit of each of the nine measurements: age, BMI, gestational age, imaging week, platelets, hemoglobin, hematocrit, white blood cells and neutrophils?
- **Q2.** Are source platelets and white blood cells in cells per microlitre? Are neutrophils an absolute count and not a percentage? If a laboratory reports ×10⁹/L or %, what conversion do you approve?
- **Q3.** What does each code mean for the nine category fields? In particular, what is physical activity 3, why is there no 2, and what are depression screening 0, 1 and 2? Do yes/no and low/intermediate/high match any codes?
- **Q4.** Are repeated values in time order, and which visit is first? Does a missing position have to be kept?
- **Q5.** Does pregnancies include the current one? How are twins counted in the outcome totals?
- **Q6.** Does `none` mean confirmed absence in all three histories, and how does it differ from `NA` in the source data?
- **Q7.** Which plausible limits, if any, do you approve for age, weeks and laboratory values?
- **Q8.** What is the minimum information needed for a meaningful result? The model accepts a record with one known value.
- **Q9.** Are the large WoE coefficients and the possible WoE leakage noted in the release limitations acceptable for the demonstration?
- **Q10.** Can you supply the six empty reference files listed in section 25?

## 27. Deferred manual verification for F13

1. Fill the form from a synthetic case sheet, save a draft, sign out, return and compare.
2. Enter three observations with the second blank, and check the review page.
3. Clear a value and an eligibility answer, then reload.
4. Turn the network off, save, reconnect and press "Try again".
5. Open one case in two tabs and save in both.
6. Try a completed and an archived case, and a case belonging to another doctor.
7. Use the form with a keyboard only, and on a phone.
8. Ask a clinician whether the labels and the "Not recorded" choices are clear.

## 28. F6 handover

F6 covers ultrasound images and documents.

- **Entry point:** "Save and continue" on a completed form opens the case uploads page. The form can also be left as a draft.
- **Existing code:** `src/features/doctor/ultrasound-images/`, `src/features/doctor/case-files/` and `be:app/api/v1/routes/ultrasound_images.py`. F5 did not review or change them.
- **Permissions:** use `getCasePermissions` (`src/features/doctor/cases/utils/case-permissions.ts:30`). For failed cases, image and document changes still depend on `failureResolution`. Compare that with the backend.
- **After a change,** refresh the same data as `CD/hooks/use-save-clinical-data.ts:68`: case detail, lists, readiness, history, dashboard and reports.
- **Image readiness:** every current image must pass technical validation, have a supported view and carry the clinician, de-identification and quality confirmations (`be:app/services/readiness_service.py:94`). One rejected image blocks the case, and so do duplicate files.
- **Keep separate:** image confirmations are not the eligibility answers.
- **Reuse** the shared `apiClient`, `doctorSession` account signal and `CaseBoundary`.
- **Start with** a comparison of the image and document routes against the two frontend folders.

## 29. F7 clinical readiness dependencies

An analysis can be queued only when all of these hold:

1. The latest `clinical_model_inputs` version is `approved_research`, has the current contract version, an approver and a source reference.
2. Both eligibility answers are Yes.
3. The verified Fold 2 model is loaded and active.
4. Every current image is accepted.
5. The case is editable.

Item 1 is the main dependency. A doctor cannot complete it by filling the form. An authorized Super Admin must approve a source-format record internally, and only for a confirmed CARDIUM-format fixture until Q1 to Q3 are answered. Any later clinical change withdraws that approval, so approval should come after the form is final. Form values must not be used as model input to work around this.

## 30. Final readiness checklist

| Item | Status |
|---|---|
| 26 fields retrieved, populated, saved, cleared | Done |
| Notes and eligibility stored separately | Done |
| Draft and complete modes | Done |
| Histories limited to the live vocabulary | Done |
| Approval withdrawn on change, old versions kept | Done |
| Snapshots, diagnosis and consent protected | Done |
| Account and cache isolation | Done |
| Frontend tests, types, lint, build | Passed |
| Backend tests | Passed; 6 opt-in model tests not run |
| Browser and SQL checks | 22 of 22 |
| Units and code meanings | Open, Hashir |
| Plausible value limits | Open, Hashir |
| Simultaneous-save protection on the server | Open, optional backend change |
| Manual acceptance | Deferred to F13 |
| Ready for F6 | Yes |
| Ready for a real analysis | No, see section 29 |
