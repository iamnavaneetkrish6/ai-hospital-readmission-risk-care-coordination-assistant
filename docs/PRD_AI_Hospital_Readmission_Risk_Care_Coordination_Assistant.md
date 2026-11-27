# Product Requirements Document (PRD)

## AI Hospital Readmission Risk & Care Coordination Assistant

**Document version:** 1.0\
**Status:** Hackathon MVP\
**Target build time:** 12 hours\
**Primary users:** Hospital clinicians, care coordinators, and
department administrators

------------------------------------------------------------------------

## 1. Product overview

### 1.1 Product vision

Build an AI-assisted hospital readmission risk and care coordination
application that helps hospital teams identify patients who may be at
risk of readmission within 30 days, understand the factors contributing
to that risk, and coordinate appropriate post-discharge follow-up.

The product combines a machine-learning risk estimate with explainable
risk factors and a clinician-reviewed care coordination workflow. It is
a decision-support prototype, not an autonomous clinical decision-maker.

### 1.2 Problem statement

Hospitals can struggle to identify patients who need additional support
after discharge. Patient information may be spread across records, and
manual review and follow-up coordination can be time-consuming. As a
result, important risk indicators or follow-up needs may be missed or
acted on late.

### 1.3 Proposed solution

The application will:

1.  Ingest patient and encounter data.
2.  Estimate 30-day readmission risk using a trained ML model.
3.  Explain the main factors influencing each estimate.
4.  Present a prioritized worklist for care coordinators.
5.  Suggest rule-based follow-up and care coordination actions.
6.  Require clinician review before recommendations become actionable
    tasks.
7.  Track follow-up activity after discharge.
8.  Display department-level operational summaries.

------------------------------------------------------------------------

## 2. Goals and success criteria

### 2.1 MVP goals

-   Provide a working end-to-end demonstration using a public dataset
    and clearly labelled synthetic demo records.
-   Generate a model-based readmission risk estimate from supported
    input features.
-   Show genuine model explanations, not hard-coded or fabricated
    explanations.
-   Help users identify high-priority records through a sortable
    worklist.
-   Demonstrate clinician review, task creation, and follow-up status
    updates.
-   Provide a clear department dashboard.

### 2.2 Hackathon success criteria

The MVP is successful when a user can:

-   Open the dashboard and see patient and workflow summaries.
-   Import a supported CSV file or use clearly labelled demo records.
-   View a patient encounter and its calculated risk estimate.
-   See the main model-derived risk factors.
-   Open a prioritized care coordination worklist.
-   Review and approve, edit, or reject suggested actions as an
    authorized clinician.
-   See approved actions become care tasks.
-   Update follow-up status and see the dashboard reflect the change.

### 2.3 Non-goals for the 12-hour MVP

-   Production deployment in a real hospital.
-   Integration with live Electronic Health Record (EHR) systems.
-   Autonomous diagnosis, prescribing, or treatment decisions.
-   Automated medication changes.
-   Claims of proven reduction in readmissions.
-   A clinically validated risk score.
-   Complex multi-hospital interoperability.
-   Full multilingual speech interaction.
-   Real SMS/WhatsApp delivery unless time and approved integrations
    permit it.

------------------------------------------------------------------------

## 3. Users and roles

### 3.1 Clinician

**Needs** - Review a patient's risk estimate and its explanation. - See
relevant encounter information. - Approve, edit, or reject suggested
care coordination actions. - Record a review decision and notes.

**Permissions** - View patient and encounter information permitted by
their role. - Review predictions. - Approve, edit, or reject
recommendations. - Create or authorize care tasks through the review
workflow.

### 3.2 Care coordinator

**Needs** - See a prioritized list of patients requiring follow-up. -
Understand why a patient is prioritized. - See clinician-approved
tasks. - Record contact attempts and follow-up outcomes.

**Permissions** - View assigned worklist items. - Update task and
follow-up statuses. - Record follow-up notes. - Cannot independently
approve clinical recommendations unless also assigned the clinician
role.

### 3.3 Department administrator

**Needs** - Monitor department-level patient and workflow activity. -
Identify pending reviews and overdue follow-ups. - View risk
distribution and operational trends.

**Permissions** - View aggregated dashboard information for their
department. - Access detailed patient information only when separately
authorized.

### 3.4 Demo administrator

For the hackathon, a seeded demo account may be used to demonstrate
role-based screens. Demo credentials and data must be clearly identified
as non-production.

------------------------------------------------------------------------

## 4. Core user journeys

### Journey A: Import and assess patients

1.  User opens the application.
2.  User navigates to patient data import.
3.  User uploads a CSV file using the documented schema.
4.  Backend validates the file and reports accepted and rejected rows.
5.  Valid encounters are stored.
6.  The Java backend requests predictions from the Python ML service.
7.  Prediction results and model explanations are stored.
8.  User can open the resulting patient risk profiles.

### Journey B: Review a high-risk patient

1.  Clinician opens the pending review queue.
2.  Clinician selects a patient encounter.
3.  Application displays encounter context, risk estimate, model
    version, and actual explanation output.
4.  Application displays suggested care coordination actions based on
    available context and configured rules.
5.  Clinician approves, edits, or rejects each recommendation.
6.  Only approved actions become care tasks.
7.  The review decision is recorded with reviewer and timestamp.

### Journey C: Coordinate post-discharge follow-up

1.  Care coordinator opens the worklist.
2.  Coordinator filters and sorts patients by priority, due date,
    department, or status.
3.  Coordinator opens an approved task.
4.  Coordinator records a contact attempt or follow-up outcome.
5.  Coordinator updates the task status.
6.  Dashboard counts and overdue indicators update.

### Journey D: Monitor department activity

1.  Department administrator opens the dashboard.
2.  Administrator views patient volume, risk distribution, pending
    clinician reviews, open tasks, and overdue follow-ups.
3.  Administrator filters by department or date range where supported.

------------------------------------------------------------------------

## 5. Functional requirements

Priority definitions: - **P0:** Required for the hackathon MVP. -
**P1:** Important if time permits. - **P2:** Bonus or future
enhancement.

### 5.1 Authentication and role handling

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  AUTH-01                 Provide a basic login   P0
                          flow for demo users.    

  AUTH-02                 Support clinician, care P0
                          coordinator, and        
                          administrator roles.    

  AUTH-03                 Restrict review actions P0
                          to authorized clinician 
                          users.                  

  AUTH-04                 Restrict coordinator    P0
                          task updates to         
                          authorized users.       

  AUTH-05                 Record the user         P1
                          responsible for review  
                          and task updates.       
  -----------------------------------------------------------------------

### 5.2 Dashboard

  ID        Requirement                                            Priority
  --------- ------------------------------------------------------ ----------
  DASH-01   Show the number of patients or encounters assessed.    P0
  DASH-02   Show high-risk encounters awaiting clinician review.   P0
  DASH-03   Show pending clinician reviews.                        P0
  DASH-04   Show open and overdue care tasks.                      P0
  DASH-05   Show readmission risk distribution.                    P0
  DASH-06   Show department-level trends.                          P1
  DASH-07   Support date and department filters.                   P1

Dashboard metrics must be calculated from persisted application data. Do
not display invented live hospital statistics.

### 5.3 Patient and encounter management

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  PAT-01                  List patients and their P0
                          encounters.             

  PAT-02                  Search patients using a P0
                          demo-safe identifier or 
                          name.                   

  PAT-03                  Display relevant        P0
                          demographics and        
                          encounter details.      

  PAT-04                  Display diagnoses,      P0
                          medications, length of  
                          stay, and prior         
                          admission counts when   
                          available.              

  PAT-05                  Display data            P1
                          completeness and        
                          missing input           
                          indicators.             

  PAT-06                  Support viewing an      P0
                          individual patient risk 
                          profile.                
  -----------------------------------------------------------------------

### 5.4 CSV ingestion

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  ING-01                  Accept a documented CSV P0
                          schema.                 

  ING-02                  Validate required       P0
                          columns and data types. 

  ING-03                  Report accepted and     P0
                          rejected rows with      
                          reasons.                

  ING-04                  Prevent malformed rows  P0
                          from silently entering  
                          prediction.             

  ING-05                  Avoid duplicate         P1
                          encounter creation      
                          where a stable source   
                          identifier exists.      

  ING-06                  Show import progress    P1
                          and final summary.      
  -----------------------------------------------------------------------

The initial implementation should support one agreed schema based on the
selected dataset. Do not imply that arbitrary hospital CSV formats are
supported.

### 5.5 Readmission prediction and explainability

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  ML-01                   Train or load a         P0
                          reproducible baseline   
                          model.                  

  ML-02                   Return a readmission    P0
                          probability for         
                          supported input         
                          records.                

  ML-03                   Convert probability     P0
                          into configurable       
                          demonstration risk      
                          bands.                  

  ML-04                   Return actual           P0
                          model-derived           
                          explanation values or a 
                          documented model-based  
                          fallback.               

  ML-05                   Include model version   P0
                          and prediction          
                          timestamp.              

  ML-06                   Handle missing,         P0
                          invalid, or unsupported 
                          features safely.        

  ML-07                   Display a clear message P0
                          when prediction is      
                          unavailable.            

  ML-08                   Record model evaluation P1
                          metrics.                
  -----------------------------------------------------------------------

Risk bands are for demonstration only and must not be presented as
clinically validated thresholds.

### 5.6 Care coordinator worklist

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  WORK-01                 List encounters         P0
                          requiring coordination. 

  WORK-02                 Prioritize using risk   P0
                          band and workflow       
                          urgency.                

  WORK-03                 Display the reason for  P0
                          prioritization.         

  WORK-04                 Filter by risk,         P1
                          department, status, and 
                          due date where          
                          available.              

  WORK-05                 Display assigned        P0
                          coordinator and task    
                          status.                 
  -----------------------------------------------------------------------

### 5.7 Intervention recommendations and clinician review

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  REV-01                  Generate rule-based     P0
                          care coordination       
                          suggestions from        
                          available context.      

  REV-02                  Clearly label           P0
                          suggestions as          
                          recommendations, not    
                          medical orders.         

  REV-03                  Allow authorized        P0
                          clinicians to approve,  
                          edit, or reject         
                          suggestions.            

  REV-04                  Record reviewer,        P0
                          decision, timestamp,    
                          and notes.              

  REV-05                  Create actionable tasks P0
                          only from approved      
                          recommendations.        

  REV-06                  Prevent unreviewed or   P0
                          rejected                
                          recommendations from    
                          becoming active tasks.  
  -----------------------------------------------------------------------

Examples of non-prescriptive coordination suggestions include: - Arrange
a follow-up appointment. - Confirm that discharge instructions were
received. - Schedule a post-discharge check-in. - Ask an authorized
clinician to review medication reconciliation. - Escalate missing
contact details for coordinator review.

The system must not independently prescribe medication, alter doses, or
recommend treatment changes.

### 5.8 Follow-up tracking

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  FUP-01                  Display approved        P0
                          follow-up tasks.        

  FUP-02                  Support statuses such   P0
                          as Pending, In          
                          Progress, Completed,    
                          and Unable to Reach.    

  FUP-03                  Record contact          P0
                          attempts, dates, and    
                          notes.                  

  FUP-04                  Identify overdue tasks. P0

  FUP-05                  Reflect task status     P0
                          changes in dashboard    
                          metrics.                

  FUP-06                  Support reminders or    P2
                          notifications.          
  -----------------------------------------------------------------------

### 5.9 Discharge instructions

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  DIS-01                  Display plain-language  P1
                          discharge instructions  
                          from clinician-approved 
                          source content.         

  DIS-02                  Preserve medication     P1
                          names, doses, and       
                          schedules exactly as    
                          supplied by an          
                          authorized source.      

  DIS-03                  Do not invent missing   P0
                          clinical instructions.  

  DIS-04                  Support a regional      P2
                          language such as        
                          Kannada if time         
                          permits.                
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 6. Machine-learning requirements

### 6.1 Initial dataset

Recommended starting point: UCI Diabetes 130-US Hospitals dataset.

The dataset contains historical hospital encounters and can support a
hackathon demonstration. It is diabetes-focused and dates from
1999--2008. It is not a representative sample of all current hospitals
or populations.

### 6.2 Target definition

For the dataset's readmission field, a possible binary target is: -
`<30`: positive class (readmitted within 30 days). - `>30` or `NO`:
negative class for the selected target definition.

The implementation must document this transformation and how records
with missing or unexpected labels are handled.

### 6.3 Baseline model

Recommended baseline: - Scikit-learn Pipeline. - Appropriate
missing-value imputation. - One-hot encoding for categorical
variables. - Logistic Regression with class weighting as a first
model. - Optional Random Forest comparison if time permits. - Joblib
model persistence.

### 6.4 Data leakage and evaluation safeguards

-   Split train and test data by patient identifier where possible, so
    encounters from the same patient do not leak across splits.
-   Exclude direct identifiers from model features.
-   Exclude information unavailable at the intended prediction time.
-   In particular, do not use discharge-time fields for a prediction
    claimed to occur before discharge.
-   Evaluate precision, recall, F1, ROC-AUC, PR-AUC, and confusion
    matrix.
-   Do not rely on accuracy alone for an imbalanced target.
-   Explain that historical dataset performance does not establish
    clinical validity.
-   Calibrate probabilities before treating them as meaningful risk
    estimates; otherwise label them as uncalibrated model scores.

### 6.5 Explainability

Use SHAP where practical. If SHAP is not feasible within the time limit,
use a clearly documented model-based explanation method, such as
Logistic Regression coefficients, and describe its limitations.

The UI must show only explanation values actually produced by the model
or explanation method. Never hard-code example risk drivers as if they
were model output.

------------------------------------------------------------------------

## 7. Technical architecture

### 7.1 Selected technology stack

  Layer                          Technology
  ------------------------------ ------------------------------------------
  Frontend                       React + Vite
  UI components                  Material UI
  Client state and API caching   Redux Toolkit + RTK Query
  Forms and validation           React Hook Form + Zod
  Routing                        React Router
  Charts                         Recharts
  Backend                        Java 21 + Spring Boot
  Backend persistence            Spring Data JPA
  Database                       MySQL 8
  ML API                         Python 3.12.10 + FastAPI
  Data processing                Pandas + NumPy
  ML                             Scikit-learn
  Explainability                 SHAP, with documented fallback if needed
  Model persistence              Joblib
  API style                      REST/JSON

MongoDB is not required for the MVP. The core records are relational and
benefit from MySQL transactions and constraints. Flexible future
note/document fields can be considered later.

### 7.2 Service boundaries

**React frontend** - Renders the user interface. - Calls only the Java
backend. - Does not connect directly to MySQL or the Python ML service.

**Java Spring Boot backend** - Owns authentication and authorization. -
Owns business rules and workflow state. - Validates uploaded data and
API requests. - Is the only application service that reads and writes
MySQL. - Calls the Python ML service for predictions and explanations. -
Persists prediction results, clinician reviews, tasks, and follow-ups.

**Python FastAPI ML service** - Loads the trained model and
preprocessing pipeline. - Validates model input schema. - Produces
predictions and explanations. - Does not own application workflow or
connect directly to MySQL.

### 7.3 High-level flow

``` text
React + Material UI
        |
        | HTTPS / REST
        v
Java 21 + Spring Boot
        |
        +------ MySQL 8
        |       Patients, encounters, predictions,
        |       reviews, tasks, follow-ups, audit records
        |
        | Internal REST request
        v
Python FastAPI
        |
        v
Scikit-learn model + explanation method
```

### 7.4 Suggested repository structure

``` text
ai-hospital-readmission-risk-care-coordination-assistant/
|
|-- frontend/
|   |-- src/
|   |   |-- app/
|   |   |-- components/
|   |   |-- features/
|   |   |-- services/
|   |   |-- hooks/
|   |   |-- theme/
|   |   |-- App.jsx
|   |   |-- main.jsx
|   |-- package.json
|
|-- backend/
|   |-- src/main/java/
|   |-- src/main/resources/
|   |-- pom.xml
|
|-- ml-service/
|   |-- app/
|   |   |-- main.py
|   |   |-- schemas.py
|   |   |-- preprocessing.py
|   |   |-- predict.py
|   |-- models/
|   |-- training/
|   |-- requirements.txt
|
|-- data/
|   |-- README.md
|   |-- samples/
|
|-- docs/
|   |-- PRD.md
|   |-- API.md
|   |-- DATA_DICTIONARY.md
|
|-- .gitignore
|-- README.md
```

### 7.5 Initial database entities

Suggested MySQL tables: - `users` - `departments` - `patients` -
`encounters` - `diagnoses` - `medications` - `predictions` -
`risk_factors` - `intervention_plans` - `clinician_reviews` -
`care_tasks` - `followups` - `audit_logs`

For a 12-hour MVP, simplify the schema where necessary. Avoid building
tables that are not used by a working feature.

### 7.6 Initial API outline

Java public API: - `POST /api/v1/auth/login` -
`GET /api/v1/dashboard/summary` - `GET /api/v1/patients` -
`POST /api/v1/patients` - `POST /api/v1/patients/import` -
`GET /api/v1/patients/{id}` - `POST /api/v1/predictions/{encounterId}` -
`GET /api/v1/predictions/{id}` - `GET /api/v1/worklist` -
`POST /api/v1/reviews` - `GET /api/v1/followups` -
`PATCH /api/v1/followups/{id}`

Internal Python API: - `GET /health` - `POST /ml/predict` -
`POST /ml/explain` (optional if explanation is returned with prediction)

All endpoints must validate input and return useful error messages. Do
not expose the internal ML service directly to the browser.

------------------------------------------------------------------------

## 8. User interface requirements

### 8.1 Visual direction

Use a clean, modern healthcare SaaS interface: - Professional white or
light neutral background. - Teal and blue as restrained accent colors. -
Clear typography and strong information hierarchy. - Accessible contrast
and readable tables. - Responsive layout for laptop and tablet. -
Consistent risk labels with text, not color alone.

Avoid excessive decoration. Prioritize clear clinical context and fast
workflow completion.

### 8.2 Required screens

1.  **Login**
    -   Demo login and role selection only if clearly labelled as a
        prototype.
2.  **Department dashboard**
    -   Assessed encounters.
    -   High-risk encounters awaiting review.
    -   Pending reviews.
    -   Open and overdue tasks.
    -   Risk distribution.
    -   Department trends if data supports them.
3.  **Patient list**
    -   Search and filters.
    -   Patient and encounter summary.
    -   Risk status.
4.  **CSV import**
    -   File selection.
    -   Schema guidance.
    -   Validation results.
    -   Import summary.
5.  **Patient risk profile**
    -   Demographic and encounter summary.
    -   Risk probability or score.
    -   Risk band.
    -   Actual top contributing factors.
    -   Model version and timestamp.
    -   Data limitations.
6.  **Care coordinator worklist**
    -   Priority.
    -   Patient/encounter.
    -   Risk and reason.
    -   Approved action.
    -   Assigned coordinator.
    -   Due date and status.
7.  **Clinician review**
    -   Prediction and explanation.
    -   Suggested coordination actions.
    -   Approve, edit, or reject controls.
    -   Review notes and decision history.
8.  **Follow-up tracking**
    -   Due tasks.
    -   Contact attempts.
    -   Status updates.
    -   Overdue indicators.

------------------------------------------------------------------------

## 9. Non-functional requirements

### 9.1 Reliability

-   Each service must start independently.
-   Service health endpoints should be available.
-   API failures must be handled without crashing the frontend.
-   Missing or invalid ML inputs must produce explicit errors, not
    fabricated predictions.

### 9.2 Performance

-   Keep the demo responsive on a typical development laptop.
-   Avoid loading the entire dataset into the browser.
-   Use pagination or basic limits for patient lists where practical.
-   Keep prediction requests small and validate their payloads.

### 9.3 Security and privacy

-   Use synthetic or appropriately de-identified data for the public
    demo.
-   Do not commit secrets, credentials, private datasets, or real
    patient information.
-   Use environment variables for database credentials and service URLs.
-   Apply role checks to clinician review and coordinator workflow
    actions.
-   Record important workflow changes.
-   Use HTTPS and appropriate encryption, access controls, retention,
    and audit practices before any real deployment.
-   A hackathon prototype is not production-ready or automatically
    compliant with healthcare privacy regulations.

### 9.4 Accessibility and usability

-   Use clear labels and readable text.
-   Do not rely on color alone to communicate risk or task status.
-   Provide empty, loading, success, and error states.
-   Make important actions understandable and reversible where
    appropriate.

------------------------------------------------------------------------

## 10. Safety, clinical oversight, and responsible use

This application is a prototype decision-support tool. It must not
replace clinical judgment.

1.  Predictions are estimates, not diagnoses or guarantees.
2.  Risk thresholds are demonstration settings, not clinically validated
    cutoffs.
3.  Model explanations describe model behavior, not necessarily causal
    clinical factors.
4.  Recommendations are care coordination suggestions, not medical
    orders.
5.  Only an authorized clinician may approve recommendations for action.
6.  Rejected or unreviewed recommendations must not create active care
    tasks.
7.  Discharge instructions must use clinician-approved source
    information.
8.  The system must never invent medication doses, schedules, diagnoses,
    or treatment instructions.
9.  Synthetic demo records must be clearly marked.
10. Do not claim the product reduces readmissions without appropriate
    real-world outcome evidence.

------------------------------------------------------------------------

## 11. Hackathon delivery plan (12 hours)

  Time         Deliverable
  ------------ ------------------------------------------------------
  Hour 1       Workspace, dependencies, and three service skeletons
  Hours 2--3   Dataset preparation, baseline model, prediction API
  Hours 4--5   Spring Boot APIs, MySQL schema, Python integration
  Hours 6--7   React dashboard, patient list, risk profile
  Hours 8--9   Worklist, clinician review, follow-up workflow
  Hour 10      End-to-end integration and demo data
  Hour 11      Testing, error handling, and UI polish
  Hour 12      Demo rehearsal and presentation

### Scope control

If time is running short, prioritize: 1. One working data path from CSV
to prediction. 2. Actual risk explanation. 3. A useful prioritized
worklist. 4. Clinician approval before task creation. 5. Follow-up
status update. 6. Dashboard counts derived from stored records.

Defer multilingual support, automated reminders, advanced analytics, and
deployment until the core workflow works.

------------------------------------------------------------------------

## 12. Demo acceptance checklist

### Foundation

-   [ ] React application starts.
-   [ ] Spring Boot application starts.
-   [ ] FastAPI application starts and health endpoint responds.
-   [ ] Java can connect to MySQL.

### Prediction

-   [ ] Supported CSV imports successfully.
-   [ ] Invalid rows are reported.
-   [ ] Model loads successfully.
-   [ ] Prediction is generated from actual model inference.
-   [ ] Explanation comes from the actual model/explanation method.
-   [ ] Model version is visible.

### Workflow

-   [ ] Worklist shows prioritized encounters.
-   [ ] Clinician can approve, edit, or reject recommendations.
-   [ ] Only approved recommendations create tasks.
-   [ ] Coordinator can update task status.
-   [ ] Dashboard reflects workflow changes.

### Safety and demo readiness

-   [ ] Demo data is clearly labelled synthetic or
    public-dataset-derived.
-   [ ] No fabricated model outputs are shown as real.
-   [ ] No medication or treatment instructions are invented.
-   [ ] Limitations are visible in the demo.
-   [ ] Complete demo journey has been rehearsed.

------------------------------------------------------------------------

## 13. Risks and mitigations

  -----------------------------------------------------------------------
  Risk                                Mitigation
  ----------------------------------- -----------------------------------
  Dataset is old or not               Clearly disclose limitations;
  representative                      position as a prototype.

  Data leakage inflates model results Use patient-level splits and
                                      prediction-time feature selection.

  Imbalanced labels make accuracy     Report precision, recall, F1,
  misleading                          ROC-AUC, PR-AUC, and confusion
                                      matrix.

  SHAP integration takes too long     Use a documented model-based
                                      explanation fallback.

  Frontend/backend integration        Agree API schemas early and test
  consumes time                       one end-to-end path first.

  MySQL setup delays development      Install and verify it in the
                                      foundation phase; use a local
                                      development instance.

  Scope becomes too large             Protect the P0 features and defer
                                      P1/P2 features.

  Users interpret scores as medical   Show clear disclaimers and require
  advice                              clinician review.
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 14. Future enhancements

-   EHR integration using appropriate healthcare interoperability
    standards.
-   Model monitoring, drift detection, and periodic validation.
-   Local hospital model validation and calibration.
-   More robust patient-level longitudinal features.
-   Regional language discharge information, including Kannada.
-   Consent-aware patient reminders and communication integrations.
-   Bed-capacity and operational planning insights.
-   More granular department and coordinator analytics.
-   Production-grade audit, security, backup, and disaster recovery.

------------------------------------------------------------------------

## 15. Open decisions

The following should be finalized during implementation: - Exact CSV
schema and mapping to model features. - Which prediction point is
targeted (for example, at admission or before discharge). - Final model
features after leakage review. - Demo risk-band thresholds. - Whether
the MVP uses seeded demo accounts or a minimal login implementation. -
Which dashboard filters can be completed within the hackathon time.

------------------------------------------------------------------------

## 16. Product summary

**AI Hospital Readmission Risk & Care Coordination Assistant** is a
hackathon MVP that connects explainable machine-learning estimates with
a human-reviewed hospital follow-up workflow.

Its core value is not just predicting risk. It is helping a hospital
team move from a risk signal to a reviewed, assigned, and tracked care
coordination action---while keeping clinicians in control.
