package com.github.notrealshanks.confluobackend.controller;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.server.ResponseStatusException;
import com.github.notrealshanks.confluobackend.service.LiveblocksAuthService;
import com.github.notrealshanks.confluobackend.service.ProjectService;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class PresenceControllerTests {
    private final Authentication auth = mock(Authentication.class);
    private final ProjectService projects = mock(ProjectService.class);
    private final LiveblocksAuthService rooms = mock(LiveblocksAuthService.class);
    private final PresenceController controller = new PresenceController(projects, rooms);

    @Test
    void deniesNonMembersBeforeContactingLiveblocks() {
        when(auth.getName()).thenReturn("other");
        when(projects.requireAccess("other", "project")).thenThrow(new ResponseStatusException(HttpStatus.NOT_FOUND));
        assertThrows(ResponseStatusException.class, () -> controller.presence(auth, "project"));
        verifyNoInteractions(rooms);
    }

    @Test
    void membersCanSeeNamesWithoutCachingTheResponse() {
        when(auth.getName()).thenReturn("member");
        when(rooms.activeNames("project")).thenReturn(List.of("Alex"));
        var result = controller.presence(auth, "project");
        verify(projects).requireAccess("member", "project");
        assertEquals(List.of("Alex"), result.getBody());
        assertEquals("no-store", result.getHeaders().getCacheControl());
    }
}
