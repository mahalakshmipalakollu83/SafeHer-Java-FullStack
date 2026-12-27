package com.safeher.repository;

import com.safeher.entity.EmergencyContact;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EmergencyContactRepository
        extends JpaRepository<EmergencyContact, Long> {

    List<EmergencyContact> findByUserId(Long userId);

    Optional<EmergencyContact> findByContactIdAndUserId(
            Long contactId, Long userId);

    long countByUserId(Long userId);
}