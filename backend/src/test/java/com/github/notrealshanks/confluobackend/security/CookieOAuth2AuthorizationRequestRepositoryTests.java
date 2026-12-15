package com.github.notrealshanks.confluobackend.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Map;
import java.util.Set;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.oauth2.core.endpoint.OAuth2AuthorizationRequest;

import jakarta.servlet.http.Cookie;

class CookieOAuth2AuthorizationRequestRepositoryTests {

    private static final String TEST_SECRET = Base64.getEncoder()
            .encodeToString("test-oauth-cookie-secret-key-at-least-32-bytes!".getBytes(StandardCharsets.UTF_8));

    @Test
    void roundTripsAuthorizationRequestThroughSignedCookieAndClearsOnRemove() {
        var repo = new CookieOAuth2AuthorizationRequestRepository(TEST_SECRET, "http://localhost:5173", "auto");

        OAuth2AuthorizationRequest authRequest = OAuth2AuthorizationRequest.authorizationCode()
                .authorizationUri("https://github.com/login/oauth/authorize")
                .clientId("gh-client-123")
                .redirectUri("http://localhost:8080/login/oauth2/code/github")
                .scopes(Set.of("read:user", "user:email"))
                .state("state-xyz")
                .attributes(Map.of("registration_id", "github"))
                .additionalParameters(Map.of("allow_signup", "true"))
                .build();

        var saveReq = new MockHttpServletRequest("GET", "/oauth2/authorization/github");
        var saveRes = new MockHttpServletResponse();
        repo.saveAuthorizationRequest(authRequest, saveReq, saveRes);

        String setCookie = saveRes.getHeader("Set-Cookie");
        assertNotNull(setCookie);
        assertTrue(setCookie.contains(CookieOAuth2AuthorizationRequestRepository.OAUTH2_AUTH_REQUEST_COOKIE + "="));
        assertTrue(setCookie.contains("SameSite=Lax"));

        String cookieValue = extractCookieValue(setCookie);
        var callbackReq = new MockHttpServletRequest("GET", "/login/oauth2/code/github");
        callbackReq.setCookies(new Cookie(
                CookieOAuth2AuthorizationRequestRepository.OAUTH2_AUTH_REQUEST_COOKIE, cookieValue));
        var callbackRes = new MockHttpServletResponse();

        OAuth2AuthorizationRequest loaded = repo.removeAuthorizationRequest(callbackReq, callbackRes);
        assertNotNull(loaded);
        assertEquals("gh-client-123", loaded.getClientId());
        assertEquals("state-xyz", loaded.getState());
        assertEquals("http://localhost:8080/login/oauth2/code/github", loaded.getRedirectUri());
        assertEquals("github", loaded.getAttribute("registration_id"));
        assertEquals("true", loaded.getAdditionalParameters().get("allow_signup"));
        assertTrue(loaded.getScopes().contains("user:email"));

        String clearedCookie = callbackRes.getHeader("Set-Cookie");
        assertNotNull(clearedCookie);
        assertTrue(clearedCookie.contains("Max-Age=0"));
    }

    @Test
    void rejectsTamperedAuthorizationRequestCookie() {
        var repo = new CookieOAuth2AuthorizationRequestRepository(TEST_SECRET, "http://localhost:5173", "auto");

        var req = new MockHttpServletRequest("GET", "/login/oauth2/code/github");
        req.setCookies(new Cookie(
                CookieOAuth2AuthorizationRequestRepository.OAUTH2_AUTH_REQUEST_COOKIE,
                "invalid.jwt.payload"));

        assertNull(repo.loadAuthorizationRequest(req));
    }

    private static String extractCookieValue(String setCookieHeader) {
        String prefix = CookieOAuth2AuthorizationRequestRepository.OAUTH2_AUTH_REQUEST_COOKIE + "=";
        int start = setCookieHeader.indexOf(prefix) + prefix.length();
        int end = setCookieHeader.indexOf(';', start);
        return end == -1 ? setCookieHeader.substring(start) : setCookieHeader.substring(start, end);
    }
}
