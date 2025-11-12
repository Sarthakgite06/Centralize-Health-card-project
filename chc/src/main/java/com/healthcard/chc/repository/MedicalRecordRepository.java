package com.healthcard.chc.repository;

import com.healthcard.chc.entity.MedicalRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicalRecordRepository extends JpaRepository<MedicalRecord, Long> {

    @Query("SELECT mr FROM MedicalRecord mr JOIN mr.patient p " +
            "WHERE p.healthCardNo = :healthCardNo AND p.userName = :userName " +
            "ORDER BY mr.createdDate DESC")
    List<MedicalRecord> findByPatientHealthCardAndUserName(
            @Param("healthCardNo") Long healthCardNo,
            @Param("userName") String userName
    );
}