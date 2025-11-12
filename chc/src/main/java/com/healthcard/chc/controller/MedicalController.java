package com.healthcard.chc.controller;

import com.healthcard.chc.dto.ApiResponse;
import com.healthcard.chc.entity.MedicalRecord;
import com.healthcard.chc.entity.MedicineInfo;
import com.healthcard.chc.entity.Patient;
import com.healthcard.chc.service.MedicalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.format.DateTimeFormatter;
import java.util.*;

@RestController
@CrossOrigin(origins = "*")
public class MedicalController {

    @Autowired
    private MedicalService medicalService;

    // Doctor Controller
    @PostMapping("/doctor/createMedicineRecord")
    public ResponseEntity<?> createMedicineRecord(
            @RequestParam String userName,
            @RequestParam Long healthCardNo,
            @RequestBody Map<String, Object> requestBody) {
        try {
            Long doctorRegNo = Long.valueOf(requestBody.get("doctorRegNo").toString());

            // Parse patient entity
            @SuppressWarnings("unchecked")
            Map<String, Object> patientMap = (Map<String, Object>) requestBody.get("patientEntity");
            Patient patient = new Patient();
            patient.setUserName(userName);
            patient.setHealthCardNo(healthCardNo);
            patient.setAge(Integer.valueOf(patientMap.get("age").toString()));
            patient.setWeight(Integer.valueOf(patientMap.get("weight").toString()));
            patient.setBloodPressure(patientMap.get("bloodPressure").toString());

            // Parse medicines
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> medicinesData =
                    (List<Map<String, Object>>) requestBody.get("medicineInfoEntities");

            List<MedicineInfo> medicines = new ArrayList<>();
            for (Map<String, Object> medData : medicinesData) {
                MedicineInfo medicine = new MedicineInfo();
                medicine.setMedicineName(medData.get("medicineName").toString());
                medicine.setDays(Integer.valueOf(medData.get("days").toString()));

                if (medData.get("remark") != null) {
                    medicine.setRemark(medData.get("remark").toString());
                }

                // Parse dosage
                @SuppressWarnings("unchecked")
                Map<String, Boolean> dosageMap =
                        (Map<String, Boolean>) medData.get("dosageEntity");
                if (dosageMap != null) {
                    com.healthcard.chc.entity.Dosage dosage = new com.healthcard.chc.entity.Dosage();
                    dosage.setMorning(dosageMap.getOrDefault("morning", false));
                    dosage.setAfternoon(dosageMap.getOrDefault("afternoon", false));
                    dosage.setNight(dosageMap.getOrDefault("night", false));
                    medicine.setDosageEntity(dosage);
                }

                medicines.add(medicine);
            }

            MedicalRecord record = medicalService.createMedicineRecord(
                    doctorRegNo, patient, medicines
            );

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Medical record created successfully", record));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to create medical record: " + e.getMessage()));
        }
    }

    // CHC Controller
    @GetMapping("/chc/getPatientMedicalHistory")
    public ResponseEntity<?> getPatientMedicalHistory(
            @RequestParam Long healthCardNo,
            @RequestParam String userName) {
        try {
            List<MedicalRecord> records = medicalService.getPatientMedicalHistory(
                    healthCardNo, userName
            );

            if (records.isEmpty()) {
                return ResponseEntity.ok(createEmptyHistoryResponse(healthCardNo, userName));
            }

            // Convert to response format
            Map<String, Object> response = new HashMap<>();
            response.put("patientEntity", records.get(0).getPatient());

            List<Map<String, Object>> recordsList = new ArrayList<>();
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

            for (MedicalRecord record : records) {
                Map<String, Object> recordMap = new HashMap<>();
                recordMap.put("medicalRecordId", record.getMedicalRecordId());
                recordMap.put("doctorRegNo", record.getDoctorRegNo());
                recordMap.put("createdDate", record.getCreatedDate().format(formatter));
                recordMap.put("medicineInfoEntities", record.getMedicineInfoList());
                recordsList.add(recordMap);
            }

            response.put("medicalRecordResponseDTOList", recordsList);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to fetch medical history: " + e.getMessage()));
        }
    }

    private Map<String, Object> createEmptyHistoryResponse(Long healthCardNo, String userName) {
        Map<String, Object> response = new HashMap<>();

        Patient patient = new Patient();
        patient.setHealthCardNo(healthCardNo);
        patient.setUserName(userName);

        response.put("patientEntity", patient);
        response.put("medicalRecordResponseDTOList", new ArrayList<>());

        return response;
    }
}