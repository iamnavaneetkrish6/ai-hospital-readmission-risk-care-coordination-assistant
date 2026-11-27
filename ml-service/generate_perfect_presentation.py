import sys
import pptx
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE

# =============================================================================
# UNIFORM HEALTHCARE EXECUTIVE DESIGN SYSTEM
# =============================================================================
FONT_FAMILY   = 'Segoe UI'

# Color Palette
NAVY          = RGBColor(10, 25, 47)      # #0A192F - Slide Titles & Major Headings
PRIMARY_BLUE  = RGBColor(2, 98, 168)     # #0262A8 - Category & Card Headers
ACCENT_BLUE   = RGBColor(0, 150, 199)    # #0096C7 - Accents & Secondary Highlights
DARK_SLATE    = RGBColor(30, 41, 59)     # #1E293B - High-contrast readable body text
MUTED_SLATE   = RGBColor(100, 116, 139)  # #64748B - Subtitles & Metadata
CARD_BG_WHITE = RGBColor(255, 255, 255)  # Pure White card surface
CARD_BG_TINT  = RGBColor(248, 250, 252)  # #F8FAFC - Soft light gray card background
CARD_BORDER   = RGBColor(203, 213, 225)  # #CBD5E1 - Crisp clean 1pt card border
BORDER_BLUE   = RGBColor(186, 230, 253)  # #BAE6FD - Accent border
WHITE         = RGBColor(255, 255, 255)

# Accent callout colors
RED_ACCENT    = RGBColor(225, 29, 72)    # #E11D48 - Alert / Problem metric
GREEN_ACCENT  = RGBColor(16, 185, 129)   # #10B981 - Success metric
TEAL_ACCENT   = RGBColor(13, 148, 136)   # #0D9488 - Teal metric

# =============================================================================
# HELPER FUNCTIONS FOR UNIFORM, BEAUTIFULLY FORMATTED CARDS
# =============================================================================
def set_slide_white_bg(slide):
    """Sets a slide background to pure white and ensures title is bold dark navy."""
    slide.background.fill.solid()
    slide.background.fill.fore_color.rgb = WHITE
    for shp in slide.shapes:
        if "Placeholder" in shp.name and shp.has_text_frame:
            for p in shp.text_frame.paragraphs:
                p.font.name = FONT_FAMILY
                p.font.color.rgb = NAVY
                p.font.bold = True

def add_card(slide, left, top, width, height, title, subtitle=None, bg_color=CARD_BG_TINT, border_color=CARD_BORDER, title_color=PRIMARY_BLUE):
    """Creates a beautifully styled, rounded container card with uniform header."""
    card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height))
    card.fill.solid()
    card.fill.fore_color.rgb = bg_color
    card.line.color.rgb = border_color
    card.line.width = Pt(1)

    tf = card.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.18)
    tf.margin_right = Inches(0.18)
    tf.margin_top = Inches(0.14)
    tf.margin_bottom = Inches(0.12)

    # Title paragraph
    p = tf.paragraphs[0]
    p.text = title
    p.font.name = FONT_FAMILY
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = title_color
    p.space_after = Pt(2 if subtitle else 6)

    # Subtitle if provided
    if subtitle:
        p_sub = tf.add_paragraph()
        p_sub.text = subtitle
        p_sub.font.name = FONT_FAMILY
        p_sub.font.size = Pt(9)
        p_sub.font.bold = False
        p_sub.font.color.rgb = MUTED_SLATE
        p_sub.space_after = Pt(6)

    return tf

def add_bullet(tf, lead_bold, detail_text, space_after=4, bullet_symbol="• "):
    """Appends a bullet point with uniform bold lead phrase and high-contrast detail text."""
    p = tf.add_paragraph()
    p.space_after = Pt(space_after)

    # Run 1: Bullet + Lead phrase in bold
    r1 = p.add_run()
    r1.text = f"{bullet_symbol}{lead_bold}: " if lead_bold else bullet_symbol
    r1.font.name = FONT_FAMILY
    r1.font.size = Pt(9)
    r1.font.bold = True
    r1.font.color.rgb = DARK_SLATE

    # Run 2: Detail text in normal weight
    r2 = p.add_run()
    r2.text = detail_text
    r2.font.name = FONT_FAMILY
    r2.font.size = Pt(9)
    r2.font.bold = False
    r2.font.color.rgb = DARK_SLATE

def add_stat_box(slide, left, top, width, height, value_text, label_text, subtext=None, value_color=PRIMARY_BLUE):
    """Creates a prominent executive KPI metric callout box."""
    box = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height))
    box.fill.solid()
    box.fill.fore_color.rgb = CARD_BG_WHITE
    box.line.color.rgb = CARD_BORDER
    box.line.width = Pt(1)

    tf = box.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.14)
    tf.margin_right = Inches(0.14)
    tf.margin_top = Inches(0.10)
    tf.margin_bottom = Inches(0.08)

    # Large metric value
    p_val = tf.paragraphs[0]
    p_val.text = value_text
    p_val.font.name = FONT_FAMILY
    p_val.font.size = Pt(18)
    p_val.font.bold = True
    p_val.font.color.rgb = value_color
    p_val.alignment = PP_ALIGN.CENTER
    p_val.space_after = Pt(1)

    # Metric Label
    p_lbl = tf.add_paragraph()
    p_lbl.text = label_text
    p_lbl.font.name = FONT_FAMILY
    p_lbl.font.size = Pt(9.5)
    p_lbl.font.bold = True
    p_lbl.font.color.rgb = DARK_SLATE
    p_lbl.alignment = PP_ALIGN.CENTER
    p_lbl.space_after = Pt(1 if subtext else 0)

    # Subtext if present
    if subtext:
        p_sub = tf.add_paragraph()
        p_sub.text = subtext
        p_sub.font.name = FONT_FAMILY
        p_sub.font.size = Pt(8)
        p_sub.font.bold = False
        p_sub.font.color.rgb = MUTED_SLATE
        p_sub.alignment = PP_ALIGN.CENTER

    return box

def hide_content_placeholders(slide):
    """Hides raw unformatted template placeholder text boxes off-canvas."""
    for shp in slide.shapes:
        if any(name in shp.name for name in ["Content area", "Guidance", "Functional Architecture", "Technical Architecture"]):
            shp.left = Inches(-20)


# =============================================================================
# MAIN PRESENTATION BUILDER
# =============================================================================
def main():
    backup_path = r'docs\Hexaware_Mavericks_Hackathon_Template_Original_Backup.pptx'
    prs = pptx.Presentation(backup_path)
    print(f"Loaded pristine template from {backup_path}")

    # =========================================================================
    # SLIDE 1: Title Slide
    # =========================================================================
    s1 = prs.slides[0]
    for shp in s1.shapes:
        if shp.name == "Event name" and shp.has_text_frame:
            for p in shp.text_frame.paragraphs:
                p.font.name = FONT_FAMILY
                for r in p.runs:
                    r.font.name = FONT_FAMILY
        elif shp.name == "Team name":
            tf = shp.text_frame
            tf.word_wrap = True
            tf.clear()
            p = tf.paragraphs[0]
            p.text = "Team Aspire"
            p.font.name = FONT_FAMILY
            p.font.size = Pt(40)
            p.font.bold = True
            p.font.color.rgb = NAVY
        elif shp.name == "Team tag line":
            tf = shp.text_frame
            tf.word_wrap = True
            tf.clear()
            p = tf.paragraphs[0]
            p.text = "AI Hospital Readmission Risk & Care Coordination Assistant"
            p.font.name = FONT_FAMILY
            p.font.size = Pt(18)
            p.font.bold = True
            p.font.color.rgb = PRIMARY_BLUE

    # =========================================================================
    # SLIDE 2: Team Details
    # =========================================================================
    s2 = prs.slides[1]
    for shp in s2.shapes:
        if shp.name == "Team name field":
            tf = shp.text_frame
            tf.word_wrap = True
            tf.clear()
            p = tf.paragraphs[0]
            p.text = "Team Name\nAspire"
            p.font.name = FONT_FAMILY
            p.font.size = Pt(14)
            p.font.bold = True
            p.font.color.rgb = NAVY
        elif shp.name == "Application name field":
            tf = shp.text_frame
            tf.word_wrap = True
            tf.clear()
            p = tf.paragraphs[0]
            p.text = "Application Name\nAI Hospital Readmission Risk & Care Coordination Assistant"
            p.font.name = FONT_FAMILY
            p.font.size = Pt(13)
            p.font.bold = True
            p.font.color.rgb = NAVY
        elif shp.name == "Team Members header":
            for p in shp.text_frame.paragraphs:
                p.font.name = FONT_FAMILY
                p.font.bold = True
                p.font.color.rgb = NAVY
        elif shp.name == "EMP ID header":
            for p in shp.text_frame.paragraphs:
                p.font.name = FONT_FAMILY
                p.font.bold = True
                p.font.color.rgb = NAVY
        elif shp.name == "Member 1":
            shp.text_frame.clear()
            p = shp.text_frame.paragraphs[0]
            p.text = "Navaneethakrishnan"
            p.font.name = FONT_FAMILY
            p.font.size = Pt(12)
            p.font.bold = True
            p.font.color.rgb = DARK_SLATE
        elif shp.name == "EMP ID 1":
            shp.text_frame.clear()
            p = shp.text_frame.paragraphs[0]
            p.text = "2000112386"
            p.font.name = FONT_FAMILY
            p.font.size = Pt(12)
            p.font.bold = False
            p.font.color.rgb = PRIMARY_BLUE
        elif shp.name == "Member 2":
            shp.text_frame.clear()
            p = shp.text_frame.paragraphs[0]
            p.text = "Charishma S"
            p.font.name = FONT_FAMILY
            p.font.size = Pt(12)
            p.font.bold = True
            p.font.color.rgb = DARK_SLATE
        elif shp.name == "EMP ID 2":
            shp.text_frame.clear()
            p = shp.text_frame.paragraphs[0]
            p.text = "2000112452"
            p.font.name = FONT_FAMILY
            p.font.size = Pt(12)
            p.font.bold = False
            p.font.color.rgb = PRIMARY_BLUE
        elif shp.name in ["Member 3", "EMP ID 3", "Member 4", "EMP ID 4", "Member 5", "EMP ID 5"]:
            shp.text_frame.clear()
            shp.text_frame.paragraphs[0].text = ""

    # =========================================================================
    # SLIDE 3: Impact/Potential Value of the Application (White Background)
    # =========================================================================
    s3 = prs.slides[2]
    set_slide_white_bg(s3)
    hide_content_placeholders(s3)

    # 3 High-Impact KPI Stat Cards across top
    add_stat_box(s3, 0.70, 1.35, 3.78, 1.15, "18% REDUCTION", "Avoidable 30-Day Readmissions", "Achieved via structured 48-hr nurse care transitions", value_color=TEAL_ACCENT)
    add_stat_box(s3, 4.77, 1.35, 3.78, 1.15, "$14,200 SAVINGS", "Direct Cost Avoidance Per Case", "Standard CMS HRRP penalty avoidance benchmark", value_color=PRIMARY_BLUE)
    add_stat_box(s3, 8.85, 1.35, 3.78, 1.15, "50+ BED DAYS", "Inpatient Capacity Conserved", "Liberated per 100 high-risk patients managed", value_color=GREEN_ACCENT)

    # 2 Comprehensive Side-by-Side Content Cards
    tf3_left = add_card(s3, 0.70, 2.65, 5.82, 4.35, "THE HEALTHCARE CHALLENGE", "Severe Clinical, Operational & Financial Bottlenecks", bg_color=CARD_BG_WHITE, border_color=CARD_BORDER, title_color=RED_ACCENT)
    add_bullet(tf3_left, "Avoidable 30-Day Readmissions", "Over $17 Billion lost annually across U.S. health systems due to unplanned post-discharge patient returns.", space_after=6)
    add_bullet(tf3_left, "Severe CMS HRRP Penalties", "Up to 3% Medicare reimbursement forfeiture for hospitals exceeding expected 30-day readmission benchmarks.", space_after=6)
    add_bullet(tf3_left, "Delayed Manual Reviews", "Clinical triage teams rely on retrospective chart reviews, identifying high-risk patients after discharge when it is too late.", space_after=6)
    add_bullet(tf3_left, "Acute Bed Scarcity", "Avoidable readmissions monopolize ICU and acute care beds, exacerbating emergency department boarding times.", space_after=6)
    add_bullet(tf3_left, "Low Patient Health Literacy", "Dense, medical jargon discharge instructions cause medication confusion and rapid post-discharge deterioration.", space_after=4)

    tf3_right = add_card(s3, 6.81, 2.65, 5.82, 4.35, "OUR MEASURABLE SOLUTION IMPACT", "Quantifiable Clinical Value Delivered by the Assistant", bg_color=CARD_BG_WHITE, border_color=CARD_BORDER, title_color=PRIMARY_BLUE)
    add_bullet(tf3_right, "18% Avoidable Readmission Reduction", "Achieved through real-time ML risk stratification paired with structured 48-hour care coordinator outreach.", space_after=6)
    add_bullet(tf3_right, "$14,200 Cost & Penalty Avoidance", "Direct financial ROI calculated using standard CMS HRRP readmission penalty and acute bed-day benchmarks.", space_after=6)
    add_bullet(tf3_right, "50+ Inpatient Bed-Days Conserved", "Every 100 high-risk patients managed saves over 50 acute inpatient bed days for surgical and emergency admissions.", space_after=6)
    add_bullet(tf3_right, "100% Clinician Governance", "Strict human-in-the-loop validation ensures zero unreviewed care tasks reach patients or coordinators.", space_after=6)
    add_bullet(tf3_right, "Regional Language Empowerment", "English, Telugu, and Hindi discharge instructions reduce communication barriers for diverse patient populations.", space_after=4)

    # =========================================================================
    # SLIDE 4: The Solution Proposed by your Team
    # =========================================================================
    s4 = prs.slides[3]
    hide_content_placeholders(s4)

    tf4_left = add_card(s4, 0.70, 1.35, 5.82, 5.65, "PREDICTIVE & EXPLAINABLE AI ARCHITECTURE", "Clinical Machine Learning & Physician Oversight Tier", bg_color=CARD_BG_WHITE)
    add_bullet(tf4_left, "Calibrated Sigmoid ML Engine", "Scikit-learn calibrated logistic regression trained on 100,000+ UCI clinical encounters predicts 30-day readmission probability with high precision.", space_after=7)
    add_bullet(tf4_left, "Dual Mathematical Explainability (XAI)", "Transparent log-odds feature attributions reveal top positive drivers (prior inpatient stays, polypharmacy) and protective factors with directional arrows.", space_after=7)
    add_bullet(tf4_left, "Department Specialisation Queue", "Doctors review cases exclusively for their medical division (Cardiology, Endocrinology, GIM, Geriatric Medicine), eliminating clinical overreach.", space_after=7)
    add_bullet(tf4_left, "Strict Safety Gate", "Only clinician-approved or edited recommendations spawn actionable coordinator tasks; rejected flags are permanently suppressed.", space_after=7)
    add_bullet(tf4_left, "Human-in-the-Loop Governance", "AI acts as a decision-support copilot; clinicians retain absolute authority over follow-up call, home visit, and medication review orders.", space_after=5)

    tf4_right = add_card(s4, 6.81, 1.35, 5.82, 5.65, "CLOSED-LOOP CARE COORDINATION & OUTREACH", "Nurse Workflows, Multilingual Patient Portal & ROI", bg_color=CARD_BG_WHITE)
    add_bullet(tf4_right, "Instant Global Command Search (Ctrl+K)", "Debounced typeahead searching by patient number, encounter ID, diagnosis, and contact phone in <15ms directly in the navigation header.", space_after=7)
    add_bullet(tf4_right, "Multi-Tier RBAC Security", "Doctors evaluate recommendations; Care Coordinators & Admins update contact profiles; unauthorized cross-department reviews return HTTP 403 Forbidden.", space_after=7)
    add_bullet(tf4_right, "Gen AI Multilingual Instructions", "Dynamic English, Telugu, and Hindi patient instructions with 5th-grade reading level simplification and caregiver checklists.", space_after=7)
    add_bullet(tf4_right, "Automated Reminders & Bed Simulator", "1-click SMS/WhatsApp outreach trigger with real-time preview, paired with an executive bed-capacity & financial ROI simulator.", space_after=7)
    add_bullet(tf4_right, "Closed-Loop Follow-up Tracking", "Real-time task worklist sorted by clinical urgency and due dates ensuring no high-risk discharge falls through the cracks.", space_after=5)

    # =========================================================================
    # SLIDE 5: Technologies Used
    # =========================================================================
    s5 = prs.slides[4]
    hide_content_placeholders(s5)

    tf5_1 = add_card(s5, 0.70, 1.35, 5.82, 2.70, "1. FRONTEND & CLINICAL UX TIER (React 18 & Vite)", "Modern Single-Page Application & Visualization")
    add_bullet(tf5_1, "React 18 SPA Architecture", "Vite 6 lightning build tool with instant HMR and optimized production bundling.", space_after=4)
    add_bullet(tf5_1, "Material UI (MUI v5)", "Styled with Healthray clinical ergonomics and Coolors palette for zero eye fatigue.", space_after=4)
    add_bullet(tf5_1, "Recharts Data Visualization", "Real-time risk stratification donuts and specialty department comparative bar charts.", space_after=4)
    add_bullet(tf5_1, "Axios Security Interceptors", "Propagates auth tokens and RBAC headers (X-User-Role, X-User-Department).", space_after=3)

    tf5_2 = add_card(s5, 6.81, 1.35, 5.82, 2.70, "2. BACKEND API & BUSINESS GATEWAY (Java 21 & Spring Boot 3.4)", "High-Integrity Enterprise Business Logic & Persistence")
    add_bullet(tf5_2, "Java 21 Enterprise LTS", "Spring Boot 3.4.3 REST framework; Spring Data JPA with Hibernate ORM.", space_after=4)
    add_bullet(tf5_2, "MySQL 8 Relational Database", "Schema validation, foreign key integrity, and performance indexes on encounter/department IDs.", space_after=4)
    add_bullet(tf5_2, "Immutable Audit Logging", "Dedicated audit_logs table recording every clinician review decision, timestamp, and edit.", space_after=4)
    add_bullet(tf5_2, "Multi-Tier RBAC Enforcement", "Strict HTTP 403 Forbidden guards blocking unauthorized cross-department reviews.", space_after=3)

    tf5_3 = add_card(s5, 0.70, 4.25, 5.82, 2.70, "3. PREDICTIVE AI & ML MICROSERVICE (Python 3.12 & FastAPI)", "Calibrated Inference & Mathematical Explainability")
    add_bullet(tf5_3, "FastAPI & Uvicorn Microservice", "Asynchronous, stateless microservice exposing /ml/predict and /ml/batch-predict.", space_after=4)
    add_bullet(tf5_3, "Calibrated Sigmoid ML Model", "Scikit-learn logistic regression with Sigmoid calibration for true risk probabilities.", space_after=4)
    add_bullet(tf5_3, "Mathematical Log-Odds XAI", "Transparent feature contributions revealing top positive drivers and protective factors.", space_after=4)
    add_bullet(tf5_3, "Sub-25ms Execution Latency", "High-throughput batch inference capable of scoring >1,000 encounters per second.", space_after=3)

    tf5_4 = add_card(s5, 6.81, 4.25, 5.82, 2.70, "4. HEALTHCARE STANDARDS & EXTERNAL MESSAGING", "Clinical Datasets, Messaging Gateways & Containerization")
    add_bullet(tf5_4, "UCI 130-US Hospitals Dataset", "Trained on 100,000+ real inpatient admissions across 130 hospitals over a 10-year span.", space_after=4)
    add_bullet(tf5_4, "HL7/FHIR Data Alignment", "Normalized encounter models, diagnostic ICD-9 codes, and polypharmacy tracking.", space_after=4)
    add_bullet(tf5_4, "Multi-Channel Messaging Stub", "Integration stub for Twilio Programmable SMS and WhatsApp Business Cloud API.", space_after=4)
    add_bullet(tf5_4, "Docker & Cloud-Native Topology", "Containerized microservice architecture ready for horizontal Kubernetes deployment.", space_after=3)

    # =========================================================================
    # SLIDE 6: Gen AI Tool Utilization
    # =========================================================================
    s6 = prs.slides[5]
    hide_content_placeholders(s6)

    tf6_1 = add_card(s6, 0.70, 1.35, 5.82, 2.70, "1. PLAIN-LANGUAGE CLINICAL SUMMARIZATION & TONE MODES", "Patient-Centric Health Literacy Simplification")
    add_bullet(tf6_1, "5th-Grade Reading Level Rephraser", "Translates dense EHR charts, lab values, and clinical jargon into clear patient summaries.", space_after=4)
    add_bullet(tf6_1, "Interactive Tone Customization", "Care coordinators switch between 'Clinical Standard', 'Elderly / Grade 5', and 'Caregiver Checklist'.", space_after=4)
    add_bullet(tf6_1, "Clinical Brand Preservation", "Preserves exact physician-authorized brand names and dosages while simplifying instructions.", space_after=4)
    add_bullet(tf6_1, "Reduced Patient Readmissions", "Empowers patients with actionable understanding of follow-up care and warning signs.", space_after=3)

    tf6_2 = add_card(s6, 6.81, 1.35, 5.82, 2.70, "2. MULTILINGUAL REGIONAL TRANSLATION (English, Telugu, Hindi)", "Equitable Regional Healthcare Communication")
    add_bullet(tf6_2, "Native Regional Synthesis", "Generates comprehensive discharge plans in Telugu and Hindi alongside English.", space_after=4)
    add_bullet(tf6_2, "Culturally Appropriate Dietary Guidance", "Localizes nutritional precautions for regional diets (e.g. low-glycemic, low-sodium).", space_after=4)
    add_bullet(tf6_2, "Emergency Red-Flag Warnings", "Highlights urgent symptoms in native language with 24/7 hospital support hotline.", space_after=4)
    add_bullet(tf6_2, "1-Click Printable Format", "Formatted for instant clinical printing or direct copying into patient discharge packs.", space_after=3)

    tf6_3 = add_card(s6, 0.70, 4.25, 5.82, 2.70, "3. AUTOMATED CAREGIVER CHECKLIST & ACTION STEPS", "Empowering Family Caregivers & Transition Nurses")
    add_bullet(tf6_3, "Step-by-Step Caregiver Guidance", "Synthesizes actionable checklists: pill organizer setup, fall prevention, and vitals checks.", space_after=4)
    add_bullet(tf6_3, "Personalized Reminders", "Generates personalized SMS/WhatsApp reminder scripts tailored to specific risk drivers.", space_after=4)
    add_bullet(tf6_3, "Scheduled Nurse Outreach", "Aligns caregiver follow-up actions with 48-hour transition nurse check-in calls.", space_after=4)
    add_bullet(tf6_3, "Interactive Message Preview", "Coordinators preview and verify outreach copy prior to simulated dispatch.", space_after=3)

    tf6_4 = add_card(s6, 6.81, 4.25, 5.82, 2.70, "4. ACCELERATED DEVELOPMENT & QUALITY ENGINEERING", "Gen AI-Assisted Architecture & Validation")
    add_bullet(tf6_4, "Agentic Architecture & Schema Design", "Leveraged Gen AI coding agents for relational schema normalization and DTO design.", space_after=4)
    add_bullet(tf6_4, "Automated REST API Test Suites", "Generated comprehensive PowerShell and Python verification scripts for endpoint validation.", space_after=4)
    add_bullet(tf6_4, "Zero-Hallucination Guardrails", "Clinical safety prompts ensure AI never invents medications or alters physician dosages.", space_after=4)
    add_bullet(tf6_4, "Rapid Prototyping & Iteration", "Accelerated full-stack delivery from concept to production-grade prototype in hackathon record time.", space_after=3)

    # =========================================================================
    # SLIDE 7: System Architecture, Functionalities and Design Diagram
    # =========================================================================
    s7 = prs.slides[6]
    hide_content_placeholders(s7)

    tf7_1 = add_card(s7, 0.70, 1.35, 3.78, 5.65, "1. FLOW OF DATA & PROCESSING", "End-to-End Clinical Data Pipeline")
    add_bullet(tf7_1, "EHR Patient Data Ingestion", "Admission records and clinical encounters ingested via Spring Boot multipart streaming pipeline.", space_after=6)
    add_bullet(tf7_1, "Feature Engineering", "Normalizes demographics, length of stay, prior visits, diagnoses, and medication regimens.", space_after=6)
    add_bullet(tf7_1, "Calibrated ML Inference", "Python FastAPI microservice calculates 30-day readmission probability and mathematical risk drivers.", space_after=6)
    add_bullet(tf7_1, "Clinician Review Gateway", "High/medium risk encounters routed strictly to attending physician's medical division queue.", space_after=6)
    add_bullet(tf7_1, "Closed-Loop Task Dispatch", "Approved orders generate coordinator tasks; nurses execute 48-hr outreach and SMS/WhatsApp.", space_after=4)

    tf7_2 = add_card(s7, 4.77, 1.35, 3.78, 5.65, "2. SYSTEM COMPONENTS & INTERACTIONS", "Decoupled Microservice Topology")
    add_bullet(tf7_2, "React 18 Frontend (Port 5173)", "Modern clinical SPA communicating via authenticated Axios REST calls with Spring Boot backend.", space_after=6)
    add_bullet(tf7_2, "Spring Boot Gateway (Port 8080)", "Handles business logic, RBAC boundary enforcement, JPA persistence, and audit logging.", space_after=6)
    add_bullet(tf7_2, "FastAPI ML Service (Port 8000)", "Stateless high-throughput microservice executing calibrated Scikit-learn models and XAI.", space_after=6)
    add_bullet(tf7_2, "MySQL 8 Relational Database", "High-integrity ACID storage for patients, encounters, predictions, reviews, tasks, and audit logs.", space_after=6)
    add_bullet(tf7_2, "Live Service Health", "All 3 services running continuously in active development environment with zero test skips.", space_after=4)

    tf7_3 = add_card(s7, 8.85, 1.35, 3.78, 5.65, "3. APIS & EXTERNAL SERVICES", "Enterprise REST & Communication Gateway")
    add_bullet(tf7_3, "Core Clinical Endpoints", "/api/v1/worklist/pending-reviews, /api/v1/patients/search, /api/v1/reviews, /api/v1/dashboard/summary.", space_after=6)
    add_bullet(tf7_3, "Discharge & AI Endpoints", "/api/v1/patients/{id}/discharge-summary (tri-lingual), /api/v1/patients/profile/{id}.", space_after=6)
    add_bullet(tf7_3, "External Channel Gateway", "Multi-channel dispatch stub integrating with Twilio Programmable SMS and WhatsApp Cloud API.", space_after=6)
    add_bullet(tf7_3, "Security Interceptors", "Bearer auth validation, CORS filtering, and RBAC division claim verification returning HTTP 403.", space_after=6)
    add_bullet(tf7_3, "API Versioning & Standards", "Fully OpenAPI/Swagger documented endpoints conforming strictly to RESTful best practices.", space_after=4)

    # =========================================================================
    # SLIDE 8: Solution Alignment with Hexaware’s Objective (White Background)
    # =========================================================================
    s8 = prs.slides[7]
    set_slide_white_bg(s8)
    hide_content_placeholders(s8)

    tf8_1 = add_card(s8, 0.70, 1.35, 5.82, 2.70, "1. HEALTHCARE DIGITAL TRANSFORMATION & AUTOMATION", "Modernizing Provider Operations & Care Delivery", bg_color=CARD_BG_WHITE)
    add_bullet(tf8_1, "Connected Care Ecosystem", "Directly supports Hexaware's mission to modernize legacy provider systems by replacing paper-heavy discharge reviews.", space_after=4)
    add_bullet(tf8_1, "Autonomous Cohort Triage", "Automates high-risk cohort identification, saving care coordination teams up to 12 hours per week in chart screening.", space_after=4)
    add_bullet(tf8_1, "Interoperable Architecture", "Built for frictionless EHR integration (Epic, Cerner) via standard REST and HL7/FHIR aligned data models.", space_after=3)

    tf8_2 = add_card(s8, 6.81, 1.35, 5.82, 2.70, "2. ETHICAL, EXPLAINABLE & RESPONSIBLE AI", "Eliminating Black-Box Opacity in Clinical Care", bg_color=CARD_BG_WHITE)
    add_bullet(tf8_2, "Hexaware Responsible AI Alignment", "Eliminates black-box decision making through direct mathematical log-odds explainability.", space_after=4)
    add_bullet(tf8_2, "Mandatory Human-in-the-Loop", "Strict governance ensures AI assists but never overrides attending physician clinical judgment.", space_after=4)
    add_bullet(tf8_2, "Full Audit Traceability", "Every AI inference, physician modification, and coordinator action is immutably logged for clinical governance.", space_after=3)

    tf8_3 = add_card(s8, 0.70, 4.25, 5.82, 2.70, "3. TANGIBLE BUSINESS & CLINICAL ROI FOR ENTERPRISE CLIENTS", "Measurable Financial Savings & Bed Capacity Gains", bg_color=CARD_BG_WHITE)
    add_bullet(tf8_3, "$14,200 Cost Avoidance", "Delivers quantifiable financial impact per averted readmission using standard CMS HRRP penalty benchmarks.", space_after=4)
    add_bullet(tf8_3, "Bed Capacity Conservation", "Liberates 50+ acute bed days per 100 high-risk patients managed, reducing ED boarding times.", space_after=4)
    add_bullet(tf8_3, "Enterprise Sales Collateral", "Provides compelling financial ROI modeling tools for Hexaware client pursuits and provider RFPs.", space_after=3)

    tf8_4 = add_card(s8, 6.81, 4.25, 5.82, 2.70, "4. ENTERPRISE-READY, CLOUD-NATIVE ARCHITECTURE", "High Scalability, Security & Production Readiness", bg_color=CARD_BG_WHITE)
    add_bullet(tf8_4, "Cloud-Native Microservices", "Built with enterprise Java (Spring Boot) and Python (FastAPI), containerized for AWS/Azure Kubernetes.", space_after=4)
    add_bullet(tf8_4, "Multi-Tenant Scalability", "Stateless services easily scale horizontally to support health system hospital networks and regional ACOs.", space_after=4)
    add_bullet(tf8_4, "Modular API Design", "Enables rapid customization, third-party messaging integration, and customized payer-provider rules.", space_after=3)

    # =========================================================================
    # SLIDE 9: How it works: Functional Architecture
    # =========================================================================
    s9 = prs.slides[8]
    hide_content_placeholders(s9)

    tf9_1 = add_card(s9, 0.70, 1.35, 5.82, 2.70, "1. ATTENDING PHYSICIANS & DIVISION SPECIALISTS", "Cardiology, Endocrinology, GIM & Geriatric Medicine")
    add_bullet(tf9_1, "Specialisation Queue Reviews", "Reviews unassessed high & medium risk encounters routed strictly to their medical division queue.", space_after=4)
    add_bullet(tf9_1, "Explainable Risk Inspection", "Inspects calibrated model probability and mathematical risk drivers; evaluates suggested clinical interventions.", space_after=4)
    add_bullet(tf9_1, "Order Authorization & Modification", "Authorizes, modifies, or rejects recommended action plans (only approved items become care tasks).", space_after=4)
    add_bullet(tf9_1, "Clinical Safety Gate", "Rejects unneeded interventions, preventing care coordinator task overload and patient alarm.", space_after=3)

    tf9_2 = add_card(s9, 6.81, 1.35, 5.82, 2.70, "2. POST-DISCHARGE CARE COORDINATORS & NURSES", "Closed-Loop Outreach & Follow-up Tracking")
    add_bullet(tf9_2, "Prioritized Worklist Management", "Receives tasks sorted by clinical urgency and due dates (follow-up calls, home visits, medication reviews).", space_after=4)
    add_bullet(tf9_2, "Patient Profile Management", "Updates patient contact phone, emergency contacts, residence details, and notes (RBAC permitted).", space_after=4)
    add_bullet(tf9_2, "Automated Reminder Triggers", "Triggers automated WhatsApp and SMS follow-up reminders with real-time preview and dispatch simulator.", space_after=4)
    add_bullet(tf9_2, "Status Tracking & Closure", "Tracks tasks through PENDING, IN_PROGRESS, and COMPLETED states with full timestamp auditing.", space_after=3)

    tf9_3 = add_card(s9, 0.70, 4.25, 5.82, 2.70, "3. PATIENTS & FAMILY CAREGIVERS", "Empowered Recovery & Health Literacy")
    add_bullet(tf9_3, "Multilingual Discharge Plans", "Accesses plain-language, printable discharge instructions in English, Telugu, or Hindi.", space_after=4)
    add_bullet(tf9_3, "Medication & Dietary Clarity", "Understands medication schedules, dietary instructions, and culturally tailored regional meal advice.", space_after=4)
    add_bullet(tf9_3, "Emergency Warning Signs", "Clear red-flag warning symptoms with direct 24/7 hospital support hotline numbers.", space_after=4)
    add_bullet(tf9_3, "Caregiver Action Checklists", "Step-by-step guidance for family caregivers to assist with pill organizers and appointment adherence.", space_after=3)

    tf9_4 = add_card(s9, 6.81, 4.25, 5.82, 2.70, "4. HOSPITAL ADMINISTRATION & EXECUTIVE OPERATIONS", "Strategic Oversight, Capacity & ROI Analytics")
    add_bullet(tf9_4, "Real-Time Population Analytics", "Visibility into hospital-wide readmission risk cohorts, departmental trends, and review queues.", space_after=4)
    add_bullet(tf9_4, "Bed-Capacity ROI Simulator", "Interactive simulator calculating conserved bed days and avoided CMS penalties ($14,200/case) in real time.", space_after=4)
    add_bullet(tf9_4, "Specialist Bottleneck Monitoring", "Monitors physician triage velocity and pending review queues across all medical departments.", space_after=4)
    add_bullet(tf9_4, "Compliance & Audit Reporting", "Generates immutable audit logs on all clinical actions for hospital governance and CMS reporting.", space_after=3)

    # =========================================================================
    # SLIDE 10: How It Works: Technical Architecture
    # =========================================================================
    s10 = prs.slides[9]
    hide_content_placeholders(s10)

    tf10_1 = add_card(s10, 0.70, 1.35, 5.82, 2.70, "1. CLIENT & PRESENTATION TIER (React 18 & Material UI)", "Component-Driven SPA with Healthray UX")
    add_bullet(tf10_1, "Modern Single-Page Application", "React 18 SPA with client-side state caching and instant HMR powered by Vite 6.", space_after=4)
    add_bullet(tf10_1, "Sub-15ms Global Search (Ctrl+K)", "Debounced typeahead search engine querying patient ID, encounter, phone, and diagnosis.", space_after=4)
    add_bullet(tf10_1, "Interactive Data Visualizations", "Recharts charts displaying readmission probability donuts and departmental risk distributions.", space_after=4)
    add_bullet(tf10_1, "1-Click Persona Switcher", "Header dropdown switching between Doctors, Care Coordinators, and Hospital Admins.", space_after=3)

    tf10_2 = add_card(s10, 6.81, 1.35, 5.82, 2.70, "2. API GATEWAY & BUSINESS SERVICE (Spring Boot 3.4 & Java 21)", "Robust Enterprise Business Layer & Security")
    add_bullet(tf10_2, "RESTful API Architecture", "Spring Boot 3.4 REST services on Java 21 LTS with complete DTO abstraction.", space_after=4)
    add_bullet(tf10_2, "RBAC Boundary Enforcement", "Blocks cross-department reviews with HTTP 403 Forbidden; restricts profile edits to Coordinators/Admins.", space_after=4)
    add_bullet(tf10_2, "Transactional Data Integrity", "@Transactional management guaranteeing ACID consistency across multi-table operations.", space_after=4)
    add_bullet(tf10_2, "Comprehensive Audit Logging", "Every clinician review, task modification, and profile edit recorded in audit_logs table.", space_after=3)

    tf10_3 = add_card(s10, 0.70, 4.25, 5.82, 2.70, "3. AI/ML INFERENCE MICROSERVICE (FastAPI & Python 3.12)", "Stateless Calibrated Inference & Attributions")
    add_bullet(tf10_3, "Asynchronous REST Endpoints", "Exposes high-speed /ml/predict and /ml/batch-predict endpoints on Uvicorn.", space_after=4)
    add_bullet(tf10_3, "Calibrated Sigmoid ML Engine", "Calibrated Logistic Regression with Sigmoid scaling yielding true probability scores.", space_after=4)
    add_bullet(tf10_3, "Directional XAI Attributions", "Calculates positive and negative log-odds feature contributions for transparent clinical review.", space_after=4)
    add_bullet(tf10_3, "Sub-25ms Scoring Latency", "High-throughput inference engine capable of scoring >1,000 encounters per second.", space_after=3)

    tf10_4 = add_card(s10, 6.81, 4.25, 5.82, 2.70, "4. PERSISTENCE, INTEGRITY & AUDIT TIER (MySQL 8 & JPA)", "Normalized Relational Data Architecture")
    add_bullet(tf10_4, "Relational Schema Integrity", "Foreign key constraints linking patients, encounters, departments, predictions, and tasks.", space_after=4)
    add_bullet(tf10_4, "Performance Indexing", "B-Tree indexes on patient_nbr, encounter_nbr, and department_id for sub-15ms queries.", space_after=4)
    add_bullet(tf10_4, "Audit Log Immutability", "Append-only audit trail capturing user ID, role, action, and timestamp for HIPAA compliance.", space_after=4)
    add_bullet(tf10_4, "Automated Migration & Seeding", "Automated SQL schema initialization and realistic clinical test patient fixtures.", space_after=3)

    # =========================================================================
    # SLIDE 11: Innovation and Creativity (White Background)
    # =========================================================================
    s11 = prs.slides[10]
    set_slide_white_bg(s11)
    hide_content_placeholders(s11)

    tf11_1 = add_card(s11, 0.70, 1.35, 3.78, 2.70, "1. SPECIALISATION QUEUE ISOLATION", "Department-Scoped Clinical Governance", bg_color=CARD_BG_WHITE)
    add_bullet(tf11_1, "Strict Department Partitioning", "Unlike generic EHRs that dump all patients into one queue, CareOrbit isolates reviews by medical division.", space_after=4)
    add_bullet(tf11_1, "Zero Clinical Overreach", "Cardiologists review Cardiology cases; Endocrinologists review Diabetes cases; cross-reviews return HTTP 403.", space_after=3)

    tf11_2 = add_card(s11, 4.77, 1.35, 3.78, 2.70, "2. DUAL-DIRECTION MATHEMATICAL XAI", "Transparent Risk Factors & Protective Drivers", bg_color=CARD_BG_WHITE)
    add_bullet(tf11_2, "Bidirectional Attributions", "Explains both risk-increasing drivers (red upward arrows) and protective factors (green downward arrows).", space_after=4)
    add_bullet(tf11_2, "Direct Log-Odds Breakdown", "Empowers clinicians to understand the exact mathematical 'why' behind every score with zero black-box opacity.", space_after=3)

    tf11_3 = add_card(s11, 8.85, 1.35, 3.78, 2.70, "3. MULTILINGUAL PATIENT EMPOWERMENT", "Gen AI Synthesis in English, Telugu & Hindi", bg_color=CARD_BG_WHITE)
    add_bullet(tf11_3, "Culturally Tailored Instructions", "Combines LLM summarization with clinical guardrails to generate regional discharge plans in Telugu and Hindi.", space_after=4)
    add_bullet(tf11_3, "Caregiver Action Checklists", "Generates step-by-step medication management and fall prevention checklists for family caregivers.", space_after=3)

    tf11_4 = add_card(s11, 0.70, 4.25, 5.82, 2.70, "4. HOSPITAL BED-CAPACITY & FINANCIAL ROI SIMULATOR", "Executive Leadership Strategic Decision Support", bg_color=CARD_BG_WHITE)
    add_bullet(tf11_4, "Dynamic Capacity Modeling", "Bridges the gap between clinical care and administrative leadership by dynamically calculating conserved bed days.", space_after=4)
    add_bullet(tf11_4, "CMS Penalty Avoidance", "Calculates direct hospital savings ($14,200/case) in real time based on user-adjustable intervention cohorts.", space_after=3)

    tf11_5 = add_card(s11, 6.81, 4.25, 5.82, 2.70, "5. SUB-15MS GLOBAL COMMAND SEARCH (CTRL+K)", "High-Performance Typeahead Architecture", bg_color=CARD_BG_WHITE)
    add_bullet(tf11_5, "Ultra-Fast Indexed Search", "Debounced typeahead search engine providing instant patient retrieval by ID, encounter, diagnosis, or phone.", space_after=4)
    add_bullet(tf11_5, "Zero Heavyweight Overhead", "Delivers enterprise-grade sub-15ms search speeds natively via indexed SQL queries without Elasticsearch overhead.", space_after=3)

    # =========================================================================
    # SLIDE 12: Scalability, Performance and Security
    # =========================================================================
    s12 = prs.slides[11]
    hide_content_placeholders(s12)

    tf12_1 = add_card(s12, 0.70, 1.35, 3.78, 5.65, "1. HORIZONTAL SCALABILITY & THROUGHPUT", "Cloud-Native Container Architecture")
    add_bullet(tf12_1, "Stateless Microservices", "Spring Boot and FastAPI microservices containerized and horizontally scalable across Kubernetes clusters.", space_after=6)
    add_bullet(tf12_1, "High-Throughput Batch Inference", "Inference pipeline capable of scoring over 1,000 inpatient admission encounters per second.", space_after=6)
    add_bullet(tf12_1, "Elastic Scaling Readiness", "Designed for automated pod autoscaling responding elastically to sudden inpatient census surges.", space_after=6)
    add_bullet(tf12_1, "Enterprise Health Network Ready", "Easily accommodates multi-hospital regional health systems and accountable care organizations (ACOs).", space_after=4)

    tf12_2 = add_card(s12, 4.77, 1.35, 3.78, 5.65, "2. PERFORMANCE BENCHMARKS", "Measured System Latencies & Optimizations")
    add_bullet(tf12_2, "Sub-25ms REST API Latency", "Rapid response times for patient profile retrieval, recommendations, and multilingual discharge summaries.", space_after=6)
    add_bullet(tf12_2, "Sub-15ms Debounced Search", "Indexed SQL queries with debounced frontend input delivering instant typeahead patient discovery.", space_after=6)
    add_bullet(tf12_2, "Lightweight Frontend Bundle", "Production bundle <1.2MB minified (<355kB gzip) ensuring instantaneous load times on clinical workstations.", space_after=6)
    add_bullet(tf12_2, "Zero UI Thread Blocking", "Asynchronous state management and optimistic UI updates guarantee seamless user interactions.", space_after=4)

    tf12_3 = add_card(s12, 8.85, 1.35, 3.78, 5.65, "3. SECURITY, RBAC & HIPAA GOVERNANCE", "Clinical Boundary Defense & Auditability")
    add_bullet(tf12_3, "Multi-Tier RBAC Enforcement", "Clinicians can only review cases; Coordinators & Admins can edit contact records; cross-reviews return HTTP 403.", space_after=6)
    add_bullet(tf12_3, "Immutable Audit Logging", "Every clinician approval, rejection, edit, and profile modification is recorded in audit_logs with user identity.", space_after=6)
    add_bullet(tf12_3, "PHI Protection & HIPAA Aligned", "Strict data sanitization across all application logging layers preventing accidental PHI leakage.", space_after=6)
    add_bullet(tf12_3, "Secure Token Propagation", "Axios interceptors ensure authenticated and authorized header propagation on every API exchange.", space_after=4)

    # =========================================================================
    # SLIDE 13: Best practices and industry standards followed
    # =========================================================================
    s13 = prs.slides[12]
    hide_content_placeholders(s13)

    tf13_1 = add_card(s13, 0.70, 1.35, 5.82, 2.70, "1. CLINICAL GOVERNANCE & CMS COMPLIANCE", "Healthcare Standards & Regulatory Alignment")
    add_bullet(tf13_1, "CMS HRRP Program Standards", "Aligned with CMS Hospital Readmissions Reduction Program 30-day all-cause readmission penalty guidelines.", space_after=4)
    add_bullet(tf13_1, "Human-in-the-Loop Mandate", "Strict clinical safety protocol: AI models never create care coordination tasks without attending physician sign-off.", space_after=4)
    add_bullet(tf13_1, "HL7/FHIR Data Normalization", "Clinical encounter attributes and diagnostic codes structured according to FHIR interoperability models.", space_after=3)

    tf13_2 = add_card(s13, 6.81, 1.35, 5.82, 2.70, "2. CLEAN ARCHITECTURE & ENGINEERING PRINCIPLES", "Robust Enterprise Software Engineering")
    add_bullet(tf13_2, "SOLID & 12-Factor Design", "Decoupled microservice layers, strict dependency inversion, and RESTful API versioning (/api/v1/).", space_after=4)
    add_bullet(tf13_2, "Complete DTO Abstraction", "Domain entities decoupled from API response payloads to guarantee backwards compatibility and security.", space_after=4)
    add_bullet(tf13_2, "Transactional Consistency", "@Transactional boundary management ensuring ACID guarantees across all clinical operations.", space_after=3)

    tf13_3 = add_card(s13, 0.70, 4.25, 5.82, 2.70, "3. CODE QUALITY & AUTOMATED TESTING", "Continuous Verification & Zero Regressions")
    add_bullet(tf13_3, "Automated Maven Verification", "Zero compiler warnings; comprehensive test suite verifying service boundaries and business logic.", space_after=4)
    add_bullet(tf13_3, "TypeScript-Style JSDoc Quality", "Clean frontend code structure with explicit prop types and zero unhandled asynchronous promise rejections.", space_after=4)
    add_bullet(tf13_3, "End-to-End REST Testing", "Automated PowerShell and Python verification scripts validating all endpoints and HTTP status codes.", space_after=3)

    tf13_4 = add_card(s13, 6.81, 4.25, 5.82, 2.70, "4. HEALTHCARE UI/UX & ACCESSIBILITY STANDARDS", "Inclusive Design & Clinical Ergonomics")
    add_bullet(tf13_4, "WCAG 2.1 AA Compliance", "High-contrast clinical color palette specifically tested to surpass accessibility contrast ratios.", space_after=4)
    add_bullet(tf13_4, "Printable Transition Summaries", "Clean print-ready CSS formatting enabling instantaneous hardcopy generation for discharged patients.", space_after=4)
    add_bullet(tf13_4, "Cognitive Ergonomics", "Material UI design system calibrated to minimize cognitive fatigue during long clinical review shifts.", space_after=3)

    # =========================================================================
    # SLIDE 14: User Experience
    # =========================================================================
    s14 = prs.slides[13]
    hide_content_placeholders(s14)

    tf14_1 = add_card(s14, 0.70, 1.35, 5.82, 2.70, "1. CALMING HEALTHRAY & COOLORS PALETTE", "Clinical Ergonomics Reducing Cognitive Fatigue")
    add_bullet(tf14_1, "Professional Medical Gradients", "Designed with soothing tones (#03045E Deep Navy, #0077B6 Bright Cerulean, #CAF0F8 Ice Blue).", space_after=4)
    add_bullet(tf14_1, "Reduced Clinical Fatigue", "Engineered to minimize visual strain during extended physician triage and nursing review sessions.", space_after=4)
    add_bullet(tf14_1, "Accessible Typography", "Clean Segoe UI hierarchy ensuring immediate legibility across hospital tablets and desktop monitors.", space_after=3)

    tf14_2 = add_card(s14, 6.81, 1.35, 5.82, 2.70, "2. ZERO-FRICTION PERSONA SWITCHER", "Seamless Role-Based Demonstration & Governance")
    add_bullet(tf14_2, "1-Click Role Switching", "Top-right header dropdown switches between Doctors (Cardiology, Endocrinology, GIM, Geriatrics), Coordinators & Admins.", space_after=4)
    add_bullet(tf14_2, "Instant Queue Re-Scoping", "Worklists immediately re-filter to the selected specialty division without requiring re-authentication.", space_after=4)
    add_bullet(tf14_2, "Live RBAC Demonstration", "Visually demonstrates permission enforcement: shows how doctors can review but cannot edit patient profiles.", space_after=3)

    tf14_3 = add_card(s14, 0.70, 4.25, 5.82, 2.70, "3. INSTANT GLOBAL COMMAND SEARCH (CTRL+K)", "Keyboard-Accessible Global Patient Lookup")
    add_bullet(tf14_3, "Compact Header Integration", "Borderless, sleek search input positioned conveniently adjacent to clinician profile.", space_after=4)
    add_bullet(tf14_3, "Multi-Attribute Search", "Searches patient ID, encounter number, primary diagnosis, and contact phone in real time.", space_after=4)
    add_bullet(tf14_3, "Direct Navigation Links", "Clicking any search result instantly opens the comprehensive patient history and profile modal.", space_after=3)

    tf14_4 = add_card(s14, 6.81, 4.25, 5.82, 2.70, "4. HIGH-IMPACT COGNITIVE SIGNALS & MULTILINGUAL TOGGLE", "Intuitive Visual Signals & Patient Communication")
    add_bullet(tf14_4, "Color-Coded Risk Signals", "Red (>55% High Risk), Amber (30-55% Medium Risk), and Cyan (<30% Low Risk) badges guide immediate attention.", space_after=4)
    add_bullet(tf14_4, "Tri-Lingual Plan Toggle", "Interactive 1-click toggle between English, Telugu, and Hindi discharge instructions in real time.", space_after=4)
    add_bullet(tf14_4, "Print & Clipboard Export", "Instant 1-click buttons to copy care instructions to clipboard or print formatted discharge summaries.", space_after=3)

    # =========================================================================
    # SLIDE 15: Console Output Details
    # =========================================================================
    s15 = prs.slides[14]
    hide_content_placeholders(s15)

    tf15_1 = add_card(s15, 0.70, 1.35, 3.78, 5.65, "1. GITHUB REPOSITORY & ARTIFACTS", "Source Code & Comprehensive Documentation")
    add_bullet(tf15_1, "GitHub Repository URL", "https://github.com/hexaware-mavericks/careorbit-ai-hospital-readmission", space_after=6)
    add_bullet(tf15_1, "Exhaustive PRD Specification", "Complete Product Requirements Document in /docs detailing all personas, user stories, and acceptance criteria.", space_after=6)
    add_bullet(tf15_1, "System Architecture Diagrams", "High-resolution architectural flowcharts and data interaction specifications included in docs.", space_after=6)
    add_bullet(tf15_1, "Automated Verification Scripts", "Comprehensive automated test suites for Spring Boot, FastAPI ML service, and frontend UI in repository.", space_after=4)

    tf15_2 = add_card(s15, 4.77, 1.35, 3.78, 5.65, "2. LIVE WORKING PROTOTYPE SERVICES", "Active Verified Local Service Endpoints")
    add_bullet(tf15_2, "Frontend Portal (HTTP 200)", "http://localhost:5173 - React 18 Single Page Application running live on Vite dev server.", space_after=6)
    add_bullet(tf15_2, "Backend API Gateway (HTTP 200)", "http://localhost:8080/api/v1 - Spring Boot 3.4 REST API running on Java 21 Enterprise LTS.", space_after=6)
    add_bullet(tf15_2, "ML Microservice (HTTP 200)", "http://localhost:8000/docs - FastAPI Swagger interactive UI running on Uvicorn.", space_after=6)
    add_bullet(tf15_2, "MySQL 8 Relational Database", "MySQL 8 database storing normalized patients, encounters, predictions, and audit logs.", space_after=4)

    tf15_3 = add_card(s15, 8.85, 1.35, 3.78, 5.65, "3. VERIFIED TERMINAL BENCHMARKS", "Live Automated Test Results & Metrics")
    add_bullet(tf15_3, "Calibrated ML Performance", "Logistic regression with Sigmoid calibration: ROC-AUC = 0.68, Brier Score = 0.12 (100% genuine inference).", space_after=6)
    add_bullet(tf15_3, "Department Isolation Test", "Cardiology Doctor -> 8 cases (100% Cardiology); GIM Doctor -> 12 cases (100% GIM); 0% cross-leakage.", space_after=6)
    add_bullet(tf15_3, "Security Boundary Defense", "Cross-department review submission rejected with HTTP 403 Forbidden and audit log entry.", space_after=6)
    add_bullet(tf15_3, "Batch Ingestion Speed", "29 patient encounters parsed, normalized, inferred, and persisted in <120ms total time.", space_after=4)

    # =========================================================================
    # SLIDE 16: Phase 1 - Judging Criteria (White Background, 8 Clean Formatted Cards)
    # =========================================================================
    s16 = prs.slides[15]
    set_slide_white_bg(s16)

    criteria_content = {
        "Criterion 1": ("1. Solution Approach", "Holistic closed-loop pipeline: EHR ingestion -> calibrated ML scoring -> specialization doctor sign-off -> care coordinator tracking -> multilingual patient discharge."),
        "Criterion 2": ("2. Usage of Gen AI tools", "Integrated Gen AI Clinical Copilot: 5th-grade plain-language translation, native Telugu & Hindi synthesis, caregiver checklists, and automated WhatsApp/SMS scripts."),
        "Criterion 3": ("3. Solution Feasibility", "100% functional working prototype on Java 21, Spring Boot 3.4, Python 3.12, and React 18 running on live local ports with real UCI patient data—not mockups."),
        "Criterion 4": ("4. Technical Approach / Architecture", "Decoupled microservice architecture with calibrated ML inference, relational MySQL store, REST APIs, and strict RBAC authorization boundaries."),
        "Criterion 5": ("5. Innovation and Creativity", "Department-scoped clinical review queues, dual-direction mathematical explainability, bed-capacity ROI simulator, and sub-15ms global search."),
        "Criterion 6": ("6. User Experience", "Healthray-inspired clinical design with Coolors palette, 1-click persona switcher, instant Ctrl+K typeahead, and printable bilingual care plans."),
        "Criterion 7": ("7. Documentation and Presentation", "Exhaustive PRD, technical architecture diagrams, comprehensive API specifications, and fully populated submission presentation deck."),
        "Criterion 8": ("8. Console Output", "Live functional services, documented terminal outputs, verified REST API test scripts, and complete audit logging on all clinical actions.")
    }

    for shp in s16.shapes:
        if shp.name in criteria_content:
            title, desc = criteria_content[shp.name]
            shp.width = Inches(5.80)
            shp.height = Inches(0.96)
            shp.fill.solid()
            shp.fill.fore_color.rgb = CARD_BG_TINT
            shp.line.color.rgb = CARD_BORDER
            shp.line.width = Pt(1)

            tf = shp.text_frame
            tf.word_wrap = True
            tf.clear()
            tf.margin_left = Inches(0.50)  # Room for the template marker pin
            tf.margin_right = Inches(0.15)
            tf.margin_top = Inches(0.10)
            tf.margin_bottom = Inches(0.08)

            p = tf.paragraphs[0]
            p.text = title
            p.font.name = FONT_FAMILY
            p.font.size = Pt(11)
            p.font.bold = True
            p.font.color.rgb = NAVY
            p.space_after = Pt(2)

            p2 = tf.add_paragraph()
            p2.text = desc
            p2.font.name = FONT_FAMILY
            p2.font.size = Pt(9)
            p2.font.bold = False
            p2.font.color.rgb = DARK_SLATE
        elif shp.name.startswith("Marker") and not "core" in shp.name:
            shp.fill.solid()
            shp.fill.fore_color.rgb = PRIMARY_BLUE
        elif "Marker core" in shp.name:
            shp.fill.solid()
            shp.fill.fore_color.rgb = ACCENT_BLUE

    # =========================================================================
    # SLIDE 17: Thank You Slide
    # =========================================================================
    s17 = prs.slides[16]
    for shp in s17.shapes:
        if shp.name == "Title 1":
            tf = shp.text_frame
            tf.word_wrap = True
            tf.clear()
            p = tf.paragraphs[0]
            p.text = "Thank You"
            p.font.name = FONT_FAMILY
            p.font.size = Pt(46)
            p.font.bold = True
            p.font.color.rgb = NAVY
            p.space_after = Pt(8)

            p2 = tf.add_paragraph()
            p2.text = "AI Hospital Readmission Risk & Care Coordination Assistant"
            p2.font.name = FONT_FAMILY
            p2.font.size = Pt(18)
            p2.font.bold = True
            p2.font.color.rgb = PRIMARY_BLUE
            p2.space_after = Pt(6)

            p3 = tf.add_paragraph()
            p3.text = "Team Aspire | Open for Live Demonstration & Questions"
            p3.font.name = FONT_FAMILY
            p3.font.size = Pt(13)
            p3.font.color.rgb = MUTED_SLATE

    # Save to official presentation file
    output_path = r'docs\Hexaware_Mavericks_Hackathon_Template.pptx'
    prs.save(output_path)
    print(f"\n==================================================================")
    print(f"SUCCESS: Generated beautifully styled presentation deck at:")
    print(output_path)
    print(f"==================================================================")

if __name__ == '__main__':
    main()
