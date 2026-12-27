
package com.safeher.controller;

import com.safeher.entity.SosAlert;
import com.safeher.service.SosAlertService;
import com.safeher.service.SosNotificationHandler;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/sos")
public class SosAlertController {

    private final SosAlertService sosAlertService;
    private final SosNotificationHandler notificationHandler;

    public SosAlertController(
            SosAlertService sosAlertService,
            SosNotificationHandler notificationHandler) {

        this.sosAlertService = sosAlertService;
        this.notificationHandler = notificationHandler;
    }

    public record SosRequest(
            BigDecimal latitude,
            BigDecimal longitude,
            @Size(max = 500) String message
    ) {}

    @PostMapping
    public ResponseEntity<SosAlert> createAlert(
            Authentication authentication,
            @Valid @RequestBody SosRequest request) {

        SosAlert alert = sosAlertService.createAlert(
                authentication.getName(),
                request.latitude(),
                request.longitude(),
                request.message());

        SosAlert updatedAlert =
                notificationHandler.notifyContacts(alert);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(updatedAlert);
    }

    @GetMapping
    public List<SosAlert> getAlerts(
            Authentication authentication) {

        return sosAlertService.getAlerts(
                authentication.getName());
    }

    @GetMapping("/{alertId}")
    public SosAlert getAlert(
            Authentication authentication,
            @PathVariable Long alertId) {

        return sosAlertService.getAlert(
                authentication.getName(),
                alertId);
    }
}
