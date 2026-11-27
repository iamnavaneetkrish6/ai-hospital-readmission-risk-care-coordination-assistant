package com.hms.readmission.service;

import com.hms.readmission.dto.DischargeSummaryDTO;
import com.hms.readmission.entity.Encounter;
import com.hms.readmission.entity.Prediction;
import com.hms.readmission.repository.EncounterRepository;
import com.hms.readmission.repository.PredictionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DischargeService {

    private final EncounterRepository encounterRepository;
    private final PredictionRepository predictionRepository;

    public DischargeSummaryDTO getDischargeSummary(Long encounterId) {
        Encounter encounter = encounterRepository.findById(encounterId)
                .orElseThrow(() -> new IllegalArgumentException("Encounter not found: " + encounterId));

        Prediction prediction = predictionRepository.findByEncounterId(encounterId).orElse(null);
        String diagGroup = encounter.getPrimaryDiagnosisGroup() != null ? encounter.getPrimaryDiagnosisGroup() : "General Internal Medicine";
        String dischargeDateStr = LocalDate.now().format(DateTimeFormatter.ofPattern("dd MMMM yyyy"));

        // Build Localized content (English, Telugu, Hindi)
        List<DischargeSummaryDTO.MedicationItem> englishMeds = new ArrayList<>();
        List<DischargeSummaryDTO.MedicationItem> teluguMeds = new ArrayList<>();
        List<DischargeSummaryDTO.MedicationItem> hindiMeds = new ArrayList<>();

        if ("Yes".equalsIgnoreCase(encounter.getDiabetesMed())) {
            englishMeds.add(DischargeSummaryDTO.MedicationItem.builder()
                    .medicationName("Metformin Hydrochloride")
                    .dosage("500 mg")
                    .schedule("Twice daily with meals (Breakfast & Dinner)")
                    .purpose("Regulates blood glucose levels")
                    .specialNotes("Do not skip meals after taking. Stay well hydrated.")
                    .build());
            teluguMeds.add(DischargeSummaryDTO.MedicationItem.builder()
                    .medicationName("మెట్‌ఫార్మిన్ (Metformin)")
                    .dosage("500 mg")
                    .schedule("రోజుకు రెండుసార్లు భోజనంతో పాటు (ఉదయం & రాత్రి)")
                    .purpose("రక్తంలో చక్కెర స్థాయిని నియంత్రించడానికి")
                    .specialNotes("మందు తీసుకున్న తర్వాత భోజనం మానేయవద్దు. తగినంత నీరు త్రాగండి.")
                    .build());
            hindiMeds.add(DischargeSummaryDTO.MedicationItem.builder()
                    .medicationName("मेटफॉर्मिन हाइड्रोक्लोराइड (Metformin)")
                    .dosage("500 mg")
                    .schedule("दिन में दो बार भोजन के साथ (सुबह और रात)")
                    .purpose("रक्त शर्करा (शुगर) को नियंत्रित करने के लिए")
                    .specialNotes("दवा लेने के बाद भोजन न छोड़ें। पर्याप्त पानी पिएं।")
                    .build());
        }

        if ("Circulatory".equalsIgnoreCase(diagGroup)) {
            englishMeds.add(DischargeSummaryDTO.MedicationItem.builder()
                    .medicationName("Lisinopril")
                    .dosage("10 mg")
                    .schedule("Once daily in the morning")
                    .purpose("Blood pressure management and cardiovascular protection")
                    .specialNotes("Take at the same time each day. Check blood pressure regularly.")
                    .build());
            teluguMeds.add(DischargeSummaryDTO.MedicationItem.builder()
                    .medicationName("లిసినోప్రిల్ (Lisinopril)")
                    .dosage("10 mg")
                    .schedule("ఉదయం పూట రోజుకు ఒకసారి")
                    .purpose("రక్తపోటు నియంత్రణ మరియు గుండె సంరక్షణ కోసం")
                    .specialNotes("ప్రతిరోజూ నిర్ణీత సమయానికే వేసుకోండి. బీపీ నిరంతరం పరీక్షించండి.")
                    .build());
            hindiMeds.add(DischargeSummaryDTO.MedicationItem.builder()
                    .medicationName("लिसिनोप्रिल (Lisinopril)")
                    .dosage("10 mg")
                    .schedule("सुबह एक बार")
                    .purpose("रक्तचाप (BP) नियंत्रण और हृदय की सुरक्षा")
                    .specialNotes("रोजाना एक ही समय पर लें। नियमित रूप से बीपी मापें।")
                    .build());
        }

        englishMeds.add(DischargeSummaryDTO.MedicationItem.builder()
                .medicationName("Aspirin (Cardioprotective)")
                .dosage("81 mg")
                .schedule("Once daily with lunch")
                .purpose("Prevents arterial clot formation")
                .specialNotes("Take with food to minimize stomach irritation.")
                .build());
        teluguMeds.add(DischargeSummaryDTO.MedicationItem.builder()
                .medicationName("యాస్పిరిన్ (Aspirin)")
                .dosage("81 mg")
                .schedule("మధ్యాహ్న భోజనంతో పాటు రోజుకు ఒకసారి")
                .purpose("రక్తం గడ్డకట్టకుండా కాపాడటానికి")
                .specialNotes("కడుపులో మంట రాకుండా ఆహారంతో పాటు తీసుకోండి.")
                .build());
        hindiMeds.add(DischargeSummaryDTO.MedicationItem.builder()
                .medicationName("एस्पिरिन (Aspirin 81 mg)")
                .dosage("81 mg")
                .schedule("दोपहर के भोजन के साथ दिन में एक बार")
                .purpose("रक्त के थक्कों को बनने से रोकने के लिए")
                .specialNotes("पेट की जलन से बचने के लिए हमेशा भोजन के साथ लें।")
                .build());

        List<String> englishWarnings = List.of(
                "Shortness of breath, chest tightness, or pain spreading to the left arm or jaw",
                "Fasting blood glucose consistently exceeding 250 mg/dL or falling below 70 mg/dL",
                "Sudden progressive swelling in the ankles, feet, or rapid unexplained weight gain",
                "Persistent high fever (> 101°F) or signs of infection at surgical/catheter sites",
                "Severe dizziness, lightheadedness, or confusion"
        );

        List<String> teluguWarnings = List.of(
                "శ్వాస తీసుకోవడంలో తీవ్రమైన ఇబ్బంది, ఛాతీలో ఒత్తిడి లేదా ఎడమ చేతికి నొప్పి వ్యాపించడం",
                "రక్తంలో చక్కెర స్థాయి 250 mg/dL కంటే ఎక్కువగా పెరగడం లేదా 70 mg/dL కంటే తగ్గడం",
                "కాళ్లలో లేదా పాదాలలో అకస్మాత్తుగా వాపు రావడం లేదా శరీర బరువు వేగంగా పెరగడం",
                "తీవ్రమైన జ్వరం (101°F కంటే ఎక్కువ) లేదా శరీరంలో ఇన్ఫెక్షన్ లక్షణాలు కనిపించడం",
                "తీవ్రమైన మైకం, తలతిరగడం లేదా స్పృహ తప్పే పరిస్థితి"
        );

        List<String> hindiWarnings = List.of(
                "सांस लेने में अत्यधिक तकलीफ, छाती में भारीपन या बाएं हाथ/जबड़े में दर्द फैलना",
                "खाली पेट ब्लड शुगर का 250 mg/dL से अधिक होना या 70 mg/dL से नीचे गिरना",
                "पैरों या टखनों में अचानक सूजन आना या बिना कारण तेजी से वजन बढ़ना",
                "तेज बुखार (101°F से अधिक) या किसी भी प्रकार के संक्रमण के लक्षण",
                "अत्यधिक चक्कर आना, बेहोशी या भ्रम की स्थिति होना"
        );

        List<DischargeSummaryDTO.AppointmentItem> englishAppts = List.of(
                DischargeSummaryDTO.AppointmentItem.builder()
                        .clinicOrDoctor("Primary Care & Follow-up Clinic")
                        .timeframe("Within 7 days of discharge")
                        .instructions("Bring this discharge paper, insurance card, and all medicine bottles.")
                        .build(),
                DischargeSummaryDTO.AppointmentItem.builder()
                        .clinicOrDoctor("Post-Discharge Nurse Coordinator Call")
                        .timeframe("Within 48 hours")
                        .instructions("Please answer call from hospital line +1-555-0199 for care transition check-in.")
                        .build()
        );

        List<DischargeSummaryDTO.AppointmentItem> teluguAppts = List.of(
                DischargeSummaryDTO.AppointmentItem.builder()
                        .clinicOrDoctor("ప్రాథమిక వైద్యుల తనిఖీ కేంద్రం (Primary Clinic)")
                        .timeframe("డిశ్చార్జ్ అయిన 7 రోజులలోపు")
                        .instructions("ఈ డిశ్చార్జ్ పత్రం మరియు మీ అన్ని మందుల డబ్బాలను వెంట తీసుకురండి.")
                        .build(),
                DischargeSummaryDTO.AppointmentItem.builder()
                        .clinicOrDoctor("సంరక్షక నర్సు ఫోన్ కాల్ (Care Transition Call)")
                        .timeframe("48 గంటల లోపు")
                        .instructions("ఆసుపత్రి ఫోన్ నంబర్ నుండి వచ్చే కాల్‌ను స్వీకరించండి; మీ ఆరోగ్యం గురించి చర్చిస్తారు.")
                        .build()
        );

        List<DischargeSummaryDTO.AppointmentItem> hindiAppts = List.of(
                DischargeSummaryDTO.AppointmentItem.builder()
                        .clinicOrDoctor("प्राथमिक स्वास्थ्य एवं फॉलो-अप ओपीडी (Primary Clinic)")
                        .timeframe("डिस्चार्ज के 7 दिनों के भीतर")
                        .instructions("यह डिस्चार्ज सारांश और अपनी सभी दवाइयों के डिब्बे साथ लाएं।")
                        .build(),
                DischargeSummaryDTO.AppointmentItem.builder()
                        .clinicOrDoctor("पोस्ट-डिस्चार्ज केयर कोऑर्डिनेटर फोन चेक-इन")
                        .timeframe("48 घंटे के भीतर")
                        .instructions("अस्पताल के नंबर +1-555-0199 से आने वाले कॉल को अवश्य उठाएं।")
                        .build()
        );

        List<String> englishRecovery = List.of(
                "Follow a low-sodium, heart-healthy diabetic diet with balanced carbohydrates",
                "Take 15-20 minute light walking sessions daily as tolerated; avoid heavy lifting",
                "Record your morning blood pressure and blood glucose in your daily home log",
                "Do not adjust your medication dosages without direct physician authorization"
        );

        List<String> teluguRecovery = List.of(
                "ఉప్పు పరిమాణం తక్కువగా ఉండే బలవర్ధకమైన ఆహారం మరియు సమతుల్య పోషకాలు తీసుకోండి",
                "రోజుకు 15-20 నిమిషాలు నడవడం మంచిది; బరువైన పనులు లేదా బరువులు ఎత్తవద్దు",
                "ప్రతిరోజూ ఉదయం రక్తపోటు మరియు షుగర్ లెవెల్స్ నోట్ బుక్‌లో రాసుకోండి",
                "వైద్యుల అనుమతి లేకుండా ఎట్టి పరిస్థితుల్లోనూ మందుల మోతాదును మార్చవద్దు"
        );

        List<String> hindiRecovery = List.of(
                "कम नमक वाला, हृदय और मधुमेह के अनुकूल पौष्टिक संतुलित आहार लें",
                "प्रतिदिन 15-20 मिनट हल्का टहलें; कोई भी भारी वजन उठाने से बचें",
                "रोजाना सुबह अपना ब्लड प्रेशर और ब्लड शुगर डायरी में नोट करें",
                "डॉक्टर की सलाह के बिना अपनी दवाओं की खुराक में कोई बदलाव न करें"
        );

        DischargeSummaryDTO.LocalizedContent english = DischargeSummaryDTO.LocalizedContent.builder()
                .languageName("English")
                .careSummary("You have been successfully treated and stabilized for " + diagGroup + " after a hospital stay of " + encounter.getTimeInHospital() + " days. Your readmission risk has been estimated and an individualized transition plan is activated. Follow the instructions below to ensure a smooth recovery at home.")
                .medications(englishMeds)
                .warningSigns(englishWarnings)
                .followupAppointments(englishAppts)
                .recoveryInstructions(englishRecovery)
                .emergencyHotline("+1-555-HELP-911 (Toll-Free 24/7)")
                .build();

        DischargeSummaryDTO.LocalizedContent telugu = DischargeSummaryDTO.LocalizedContent.builder()
                .languageName("తెలుగు (Telugu)")
                .careSummary("మీరు " + diagGroup + " కొరకు ఆసుపత్రిలో " + encounter.getTimeInHospital() + " రోజులు విజయవంతంగా చికిత్స పొంది స్థిరపడ్డారు. మీ ఆరోగ్య పురోగతిని పర్యవేక్షించడానికి సంరక్షణ ప్రణాళిక సిద్ధం చేయబడింది. ఇంట్లో సురక్షితంగా కోలుకోవడానికి క్రింది సూచనలను ఖచ్చితంగా పాటించండి.")
                .medications(teluguMeds)
                .warningSigns(teluguWarnings)
                .followupAppointments(teluguAppts)
                .recoveryInstructions(teluguRecovery)
                .emergencyHotline("+1-555-HELP-911 (24/7 అత్యవసర సహాయం)")
                .build();

        DischargeSummaryDTO.LocalizedContent hindi = DischargeSummaryDTO.LocalizedContent.builder()
                .languageName("हिन्दी (Hindi)")
                .careSummary("अस्पताल में " + encounter.getTimeInHospital() + " दिनों के उपचार के बाद " + diagGroup + " के लिए आपकी स्थिति स्थिर है और आपको डिस्चार्ज किया जा रहा है। पुनः भर्ती के जोखिम को रोकने के लिए व्यक्तिगत देखभाल योजना बनाई गई है। घर पर सुरक्षित स्वास्थ्य लाभ के लिए नीचे दिए गए निर्देशों का पालन करें।")
                .medications(hindiMeds)
                .warningSigns(hindiWarnings)
                .followupAppointments(hindiAppts)
                .recoveryInstructions(hindiRecovery)
                .emergencyHotline("+1-555-HELP-911 (24/7 आपातकालीन हेल्पलाइन)")
                .build();

        return DischargeSummaryDTO.builder()
                .patientNbr(encounter.getPatient().getPatientNbr())
                .encounterNbr(encounter.getEncounterNbr())
                .ageBracket(encounter.getPatient().getAgeBracket())
                .gender(encounter.getPatient().getGender())
                .primaryDiagnosisGroup(diagGroup)
                .admissionType(encounter.getAdmissionType())
                .timeInHospitalDays(encounter.getTimeInHospital())
                .dischargeDate(dischargeDateStr)
                .contactPhone(encounter.getPatient().getContactPhone())
                .english(english)
                .telugu(telugu)
                .hindi(hindi)
                .build();
    }
}
