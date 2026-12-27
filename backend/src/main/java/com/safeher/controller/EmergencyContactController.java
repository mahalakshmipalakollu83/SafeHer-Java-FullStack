package com.safeher.controller;

import com.safeher.entity.EmergencyContact;
import com.safeher.service.EmergencyContactService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/contacts")
public class EmergencyContactController {

    private final EmergencyContactService contactService;

    public EmergencyContactController(
            EmergencyContactService contactService) {
        this.contactService = contactService;
    }

    public record ContactRequest(

        @NotBlank
        @Size(max = 100)
        String contactName,

        @Size(max = 50)
        String relationship,

        @NotBlank
        @Pattern(regexp = "\\+?[0-9]{10,14}")
        String phoneNumber,

        @NotBlank
        @Email
        @Size(max = 150)
        String email

    ) {}

    private EmergencyContact toContact(ContactRequest request) {

        EmergencyContact contact = new EmergencyContact();

        contact.setContactName(request.contactName().trim());
        contact.setRelationship(request.relationship());
        contact.setPhoneNumber(request.phoneNumber());
        contact.setEmail(request.email().trim());

        return contact;
    }

    @PostMapping
    public ResponseEntity<EmergencyContact> addContact(
            Authentication authentication,
            @Valid @RequestBody ContactRequest request) {

        EmergencyContact contact = contactService.addContact(
                authentication.getName(), toContact(request));

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(contact);
    }

    @GetMapping
    public List<EmergencyContact> getContacts(
            Authentication authentication) {

        return contactService.getContacts(
                authentication.getName());
    }

    @PutMapping("/{contactId}")
    public EmergencyContact updateContact(
            Authentication authentication,
            @PathVariable Long contactId,
            @Valid @RequestBody ContactRequest request) {

        return contactService.updateContact(
                authentication.getName(),
                contactId,
                toContact(request));
    }

    @DeleteMapping("/{contactId}")
    public ResponseEntity<Map<String, String>> deleteContact(
            Authentication authentication,
            @PathVariable Long contactId) {

        contactService.deleteContact(
                authentication.getName(), contactId);

        return ResponseEntity.ok(
                Map.of("message", "Contact deleted successfully!"));
    }
}