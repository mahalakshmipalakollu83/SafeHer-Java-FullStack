
package com.safeher.repository;

import com.safeher.entity.SafeJourney;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import jakarta.persistence.LockModeType;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface SafeJourneyRepository
        extends JpaRepository<SafeJourney, Long> {

    List<SafeJourney> findByUserIdOrderByStartTimeDesc(
            Long userId);

    Optional<SafeJourney> findByJourneyIdAndUserId(
            Long journeyId, Long userId);

    List<SafeJourney> findByStatusAndExpectedArrivalBefore(
            String status, LocalDateTime currentTime);

    boolean existsByUserIdAndStatus(
            Long userId, String status);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT j FROM SafeJourney j WHERE j.journeyId = :id")
    Optional<SafeJourney> findByIdForUpdate(
            @Param("id") Long journeyId);
}
