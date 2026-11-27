package com.hms.readmission.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "patients")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Patient {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "patient_nbr", unique = true, nullable = false, length = 50)
    private String patientNbr;

    @Column(length = 20)
    private String gender;

    @Column(name = "age_bracket", length = 30)
    private String ageBracket;

    @Column(name = "contact_phone", length = 30)
    private String contactPhone;

    @Column(name = "is_demo")
    @Builder.Default
    private Boolean isDemo = false;
}
