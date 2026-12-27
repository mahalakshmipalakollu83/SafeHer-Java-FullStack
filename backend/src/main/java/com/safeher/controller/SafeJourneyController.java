
package com.safeher.controller;

import com.safeher.entity.SafeJourney;
import com.safeher.service.SafeJourneyService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/journeys")
public class SafeJourneyController {

    private final SafeJourneyService journeyService;

    public SafeJourneyController(
            SafeJourneyService journeyService) {

        this.journeyService = journeyService;
    }

    public record JourneyRequest(

            @NotBlank
            @Size(max = 255)
            String startLocation,

            @NotBlank
            @Size(max = 255)
            String destination,

            @NotNull
            @Future
            LocalDateTime expectedArrival

    ) {}

    @PostMapping
    public ResponseEntity<SafeJourney> startJourney(
            Authentication authentication,
            @Valid @RequestBody JourneyRequest request) {

        SafeJourney journey = journeyService.startJourney(
                authentication.getName(),
                request.startLocation(),
                request.destination(),
                request.expectedArrival());

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(journey);
    }

    @GetMapping
    public List<SafeJourney> getJourneys(
            Authentication authentication) {

        return journeyService.getJourneys(
                authentication.getName());
    }

    @GetMapping("/{journeyId}")
    public SafeJourney getJourney(
            Authentication authentication,
            @PathVariable Long journeyId) {

        return journeyService.getJourney(
                authentication.getName(),
                journeyId);
    }

    @PutMapping("/{journeyId}/complete")
    public SafeJourney completeJourney(
            Authentication authentication,
            @PathVariable Long journeyId) {

        return journeyService.completeJourney(
                authentication.getName(),
                journeyId);
    }
}
