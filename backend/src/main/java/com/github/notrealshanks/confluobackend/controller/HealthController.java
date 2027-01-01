package com.github.notrealshanks.confluobackend.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Lightweight unauthenticated liveness endpoint for platform health probes
 * (e.g., Fly.io HTTP checks) and uptime monitoring. Returns no sensitive state.
 */
@RestController
public class HealthController {

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of(
                "status", "ok",
                "service", "confluo-backend"
        );
    }
}
