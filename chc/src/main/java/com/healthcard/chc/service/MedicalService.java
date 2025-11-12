package com.healthcard.chc.service;

import com.healthcard.chc.entity.MedicalRecord;
import com.healthcard.chc.entity.MedicineInfo;
import com.healthcard.chc.entity.Patient;
import com.healthcard.chc.repository.MedicalRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MedicalService {

    @Autowired
    private MedicalRecordRepository medicalRecordRepository;

    @Transactional
    public MedicalRecord createMedicineRecord(Long doctorRegNo, Patient patient,
                                              List<MedicineInfo> medicines) {
        MedicalRecord record = new MedicalRecord();
        record.setDoctorRegNo(doctorRegNo);
        record.setPatient(patient);

        // Add medicines to record
        for (MedicineInfo medicine : medicines) {
            record.addMedicine(medicine);
        }

        return medicalRecordRepository.save(record);
    }

    public List<MedicalRecord> getPatientMedicalHistory(Long healthCardNo, String userName) {
        return medicalRecordRepository.findByPatientHealthCardAndUserName(healthCardNo, userName);
    }
}