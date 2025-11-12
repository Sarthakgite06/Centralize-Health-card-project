package com.healthcard.chc.entity;

import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Embeddable
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Dosage {

    private Boolean morning = false;
    private Boolean afternoon = false;
    private Boolean night = false;
}