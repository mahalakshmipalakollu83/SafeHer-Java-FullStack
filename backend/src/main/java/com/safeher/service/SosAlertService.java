package com.safeher.service;

import com.safeher.entity.SosAlert;
import com.safeher.repository.SosAlertRepository;
import com.safeher.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@Transactional
public class SosAlertService {

    private final SosAlertRepository sosAlertRepository;
    private final UserRepository userRepository;

    public SosAlertService(
            SosAlertRepository sosAlertRepository,
            UserRepository userRepository) {

        this.sosAlertRepository = sosAlertRepository;
        this.userRepository = userRepository;
    }

    private Long getUserId(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"))
                .getUserId();
    }

    public SosAlert createAlert(
            String email,
            BigDecimal latitude,
            BigDecimal longitude,
            String message) {

        if ((latitude == null) != (longitude == null)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Both coordinates must be provided together");
        }

        if (latitude != null &&
                (latitude.compareTo(new BigDecimal("-90")) < 0 ||
                 latitude.compareTo(new BigDecimal("90")) > 0 ||
                 longitude.compareTo(new BigDecimal("-180")) < 0 ||
                 longitude.compareTo(new BigDecimal("180")) > 0)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid GPS coordinates");
        }

        SosAlert alert = new SosAlert();

        alert.setUserId(getUserId(email));

        if (latitude != null) {
            alert.setLatitude(
                    latitude.setScale(8, RoundingMode.HALF_UP));
            alert.setLongitude(
                    longitude.setScale(8, RoundingMode.HALF_UP));
        }

        alert.setMessage(
                message == null || message.isBlank()
                ? "Emergency! I need help."
                : message.trim());

        alert.setStatus("PENDING");

        return sosAlertRepository.save(alert);
    }

    public List<SosAlert> getAlerts(String email) {

        return sosAlertRepository
                .findByUserIdOrderByCreatedAtDesc(
                        getUserId(email));
    }

    public SosAlert getAlert(String email, Long alertId) {

        return sosAlertRepository
                .findByAlertIdAndUserId(
                        alertId, getUserId(email))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "SOS alert not found"));
    }
}