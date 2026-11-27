package com.hms.readmission.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "encounters")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Encounter {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "encounter_nbr", length = 50)
    private String encounterNbr;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "department_id")
    private Department department;

    @Column(name = "admission_type", length = 50)
    private String admissionType;

    @Column(name = "discharge_disposition", length = 50)
    private String dischargeDisposition;

    @Column(name = "admission_source", length = 50)
    private String admissionSource;

    @Column(name = "time_in_hospital")
    private Integer timeInHospital;

    @Column(name = "num_lab_procedures")
    private Integer numLabProcedures;

    @Column(name = "num_procedures")
    private Integer numProcedures;

    @Column(name = "num_medications")
    private Integer numMedications;

    @Column(name = "number_outpatient")
    private Integer numberOutpatient;

    @Column(name = "number_emergency")
    private Integer numberEmergency;

    @Column(name = "number_inpatient")
    private Integer numberInpatient;

    @Column(name = "number_diagnoses")
    private Integer numberDiagnoses;

    @Column(name = "primary_diagnosis_code", length = 50)
    private String primaryDiagnosisCode;

    @Column(name = "primary_diagnosis_group", length = 100)
    private String primaryDiagnosisGroup;

    @Column(name = "diabetes_med", length = 20)
    private String diabetesMed;

    @Column(name = "change_status", length = 20)
    private String changeStatus;

    @Column(name = "created_at")
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
