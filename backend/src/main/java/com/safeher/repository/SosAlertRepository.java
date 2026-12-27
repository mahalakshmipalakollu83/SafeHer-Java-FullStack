package com.safeher.repository;

import com.safeher.entity.SosAlert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SosAlertRepository
        extends JpaRepository<SosAlert, Long> {

    List<SosAlert> findByUserIdOrderByCreatedAtDesc(
            Long userId);

    Optional<SosAlert> findByAlertIdAndUserId(
            Long alertId, Long userId);

    long countByUserId(Long userId);
}