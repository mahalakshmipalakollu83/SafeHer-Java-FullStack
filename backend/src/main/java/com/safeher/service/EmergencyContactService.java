package com.safeher.service;

import com.safeher.entity.EmergencyContact;
import com.safeher.repository.EmergencyContactRepository;
import com.safeher.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;

@Service
@Transactional
public class EmergencyContactService {

    private final EmergencyContactRepository contactRepository;
    private final UserRepository userRepository;

    public EmergencyContactService(
            EmergencyContactRepository contactRepository,
            UserRepository userRepository) {

        this.contactRepository = contactRepository;
        this.userRepository = userRepository;
    }

    private Long getUserId(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "User not found"))
                .getUserId();
    }

    public EmergencyContact addContact(
            String email, EmergencyContact contact) {

        Long userId = getUserId(email);

        EmergencyContact newContact = new EmergencyContact();

        newContact.setUserId(userId);
        newContact.setContactName(contact.getContactName());
        newContact.setRelationship(contact.getRelationship());
        newContact.setPhoneNumber(contact.getPhoneNumber());
        newContact.setEmail(contact.getEmail());

        return contactRepository.save(newContact);
    }

    public List<EmergencyContact> getContacts(String email) {

        return contactRepository.findByUserId(getUserId(email));
    }

    public EmergencyContact updateContact(
            String email, Long contactId,
            EmergencyContact updatedContact) {

        EmergencyContact contact = contactRepository
                .findByContactIdAndUserId(contactId, getUserId(email))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Contact not found"));

        contact.setContactName(updatedContact.getContactName());
        contact.setRelationship(updatedContact.getRelationship());
        contact.setPhoneNumber(updatedContact.getPhoneNumber());
        contact.setEmail(updatedContact.getEmail());

        return contactRepository.save(contact);
    }

    public void deleteContact(String email, Long contactId) {

        EmergencyContact contact = contactRepository
                .findByContactIdAndUserId(contactId, getUserId(email))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Contact not found"));

        contactRepository.delete(contact);
    }
}