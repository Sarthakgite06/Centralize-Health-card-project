package com.healthcard.chc.dto;

import com.healthcard.chc.entity.MedicineInfo;
import com.healthcard.chc.entity.Patient;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

// Response DTO
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ApiResponse {
    private boolean success;
    private String msg;
    private Object data;

    public static ApiResponse success(String msg, Object data) {
        return new ApiResponse(true, msg, data);
    }

    public static ApiResponse error(String msg) {
        return new ApiResponse(false, msg, null);
    }
}

// Medical Record Request DTO
@Data
@NoArgsConstructor
@AllArgsConstructor
class MedicalRecordRequest {
    private Long doctorRegNo;
    private List<MedicineInfo> medicineInfoEntities;
    private Patient patientEntity;
}

// Medical Record Response DTO
@Data
@NoArgsConstructor
@AllArgsConstructor
class MedicalRecordResponse {
    private Long medicalRecordId;
    private Long doctorRegNo;
    private String createdDate;
    private List<MedicineInfo> medicineInfoEntities;
}

// Medical History Response DTO
@Data
@NoArgsConstructor
@AllArgsConstructor
class MedicalHistoryResponse {
    private Patient patientEntity;
    private List<MedicalRecordResponse> medicalRecordResponseDTOList;
}