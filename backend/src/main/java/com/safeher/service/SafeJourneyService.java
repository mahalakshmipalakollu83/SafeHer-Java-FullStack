
package com.safeher.service;

import com.safeher.entity.SafeJourney;
import com.safeher.repository.SafeJourneyRepository;
import com.safeher.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class SafeJourneyService {

    private final SafeJourneyRepository journeyRepository;
    private final UserRepository userRepository;

    public SafeJourneyService(
            SafeJourneyRepository journeyRepository,
            UserRepository userRepository) {

        this.journeyRepository = journeyRepository;
        this.userRepository = userRepository;
    }

    private Long getUserId(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "User not found"))
                .getUserId();
    }

    public SafeJourney startJourney(
            String email,
            String startLocation,
            String destination,
            LocalDateTime expectedArrival) {

        Long userId = getUserId(email);

        if (expectedArrival == null ||
                !expectedArrival.isAfter(LocalDateTime.now())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Expected arrival must be in the future");
        }

        if (startLocation == null ||
                startLocation.isBlank() ||
                destination == null ||
                destination.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Start location and destination are required");
        }

        if (journeyRepository.existsByUserIdAndStatus(
                userId, "ACTIVE")) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An active journey already exists");
        }

        SafeJourney journey = new SafeJourney();

        journey.setUserId(userId);
        journey.setStartLocation(startLocation.trim());
        journey.setDestination(destination.trim());
        journey.setExpectedArrival(expectedArrival);
        journey.setStatus("ACTIVE");
        journey.setAlertSent(false);

        return journeyRepository.save(journey);
    }

    public List<SafeJourney> getJourneys(String email) {

        return journeyRepository
                .findByUserIdOrderByStartTimeDesc(
                        getUserId(email));
    }

    public SafeJourney getJourney(
            String email, Long journeyId) {

        return journeyRepository
                .findByJourneyIdAndUserId(
                        journeyId, getUserId(email))
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Journey not found"));
    }

    public SafeJourney completeJourney(
            String email, Long journeyId) {

        Long userId = getUserId(email);

        SafeJourney journey = journeyRepository
                .findByIdForUpdate(journeyId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Journey not found"));

        if (!journey.getUserId().equals(userId)) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Journey not found");
        }

        if (!"ACTIVE".equals(journey.getStatus()) &&
                !"OVERDUE".equals(journey.getStatus())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Journey cannot be completed");
        }

        journey.setActualArrival(LocalDateTime.now());
        journey.setStatus("ARRIVED");

        return journeyRepository.save(journey);
    }
}
