package com.github.notrealshanks.confluobackend.controller;

import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;

import com.github.notrealshanks.confluobackend.service.LiveblocksAuthService;
import com.github.notrealshanks.confluobackend.service.ProjectService;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
public class PresenceController {
    private final ProjectService projects;
    private final LiveblocksAuthService liveblocks;

    @GetMapping("/api/projects/{projectId}/presence")
    public ResponseEntity<List<String>> presence(Authentication auth, @PathVariable String projectId) {
        projects.requireAccess(auth.getName(), projectId);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(liveblocks.activeNames(projectId));
    }
}
