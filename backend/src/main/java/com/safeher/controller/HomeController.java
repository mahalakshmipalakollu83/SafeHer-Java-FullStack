package com.safeher.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HomeController {

    @GetMapping("/")
    public String home() {
        return "Welcome to SafeHer - Women's Safety Platform";
    }

    @GetMapping("/api/health")
    public String health() {
        return "SafeHer Backend is Running Successfully!";
    }
}