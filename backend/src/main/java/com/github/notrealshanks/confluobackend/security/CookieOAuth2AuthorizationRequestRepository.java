package com.github.notrealshanks.confluobackend.security;

import java.util.Collection;
import java.util.Date;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.security.oauth2.client.web.AuthorizationRequestRepository;
import org.springframework.security.oauth2.core.endpoint.OAuth2AuthorizationRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.util.WebUtils;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * Stateless, HMAC-signed cookie repository for OAuth2 authorization requests.
 * Avoids JSESSIONID loss across reverse proxies, container restarts, and STATELESS security configs.
 */
@Component
public class CookieOAuth2AuthorizationRequestRepository
        implements AuthorizationRequestRepository<OAuth2AuthorizationRequest> {

    public static final String OAUTH2_AUTH_REQUEST_COOKIE = "confluo_oauth2_auth_req";
    private static final long COOKIE_TTL_SECONDS = 600L;

    private final SecretKey key;
    private final String frontendUrl;
    private final String cookieSecureConfig;

    @Autowired
    public CookieOAuth2AuthorizationRequestRepository(
            @Value("${jwt.secret}") String base64Secret,
            @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl,
            @Value("${app.cookie.secure:auto}") String cookieSecureConfig) {
        this.key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(base64Secret));
        this.frontendUrl = frontendUrl == null ? "http://localhost:5173" : frontendUrl;
        this.cookieSecureConfig = cookieSecureConfig;
    }

    @Override
    public OAuth2AuthorizationRequest loadAuthorizationRequest(HttpServletRequest request) {
        Cookie cookie = WebUtils.getCookie(request, OAUTH2_AUTH_REQUEST_COOKIE);
        if (cookie == null || cookie.getValue() == null || cookie.getValue().isBlank()) {
            return null;
        }
        return deserialize(cookie.getValue());
    }

    @Override
    public void saveAuthorizationRequest(
            OAuth2AuthorizationRequest authorizationRequest,
            HttpServletRequest request,
            HttpServletResponse response) {
        if (authorizationRequest == null) {
            removeAuthorizationRequestCookies(request, response);
            return;
        }

        String token = serialize(authorizationRequest);
        boolean secure = isSecure(request);
        ResponseCookie cookie = ResponseCookie.from(OAUTH2_AUTH_REQUEST_COOKIE, token)
                .httpOnly(true)
                .secure(secure)
                .sameSite("Lax")
                .path("/")
                .maxAge(COOKIE_TTL_SECONDS)
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    @Override
    public OAuth2AuthorizationRequest removeAuthorizationRequest(
            HttpServletRequest request,
            HttpServletResponse response) {
        OAuth2AuthorizationRequest authRequest = loadAuthorizationRequest(request);
        if (authRequest != null) {
            removeAuthorizationRequestCookies(request, response);
        }
        return authRequest;
    }

    public void removeAuthorizationRequestCookies(HttpServletRequest request, HttpServletResponse response) {
        boolean secure = isSecure(request);
        ResponseCookie expired = ResponseCookie.from(OAUTH2_AUTH_REQUEST_COOKIE, "")
                .httpOnly(true)
                .secure(secure)
                .sameSite("Lax")
                .path("/")
                .maxAge(0)
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, expired.toString());
    }

    private String serialize(OAuth2AuthorizationRequest req) {
        Date now = new Date();
        Date exp = new Date(now.getTime() + COOKIE_TTL_SECONDS * 1000L);

        Map<String, String> additionalParams = toStringMap(req.getAdditionalParameters());
        Map<String, String> attributes = toStringMap(req.getAttributes());

        return Jwts.builder()
                .subject("oauth2_auth_req")
                .claim("authorizationUri", req.getAuthorizationUri())
                .claim("clientId", req.getClientId())
                .claim("redirectUri", req.getRedirectUri())
                .claim("state", req.getState())
                .claim("authorizationRequestUri", req.getAuthorizationRequestUri())
                .claim("scopes", List.copyOf(req.getScopes()))
                .claim("additionalParameters", additionalParams)
                .claim("attributes", attributes)
                .issuedAt(now)
                .expiration(exp)
                .signWith(key)
                .compact();
    }

    @SuppressWarnings("unchecked")
    private OAuth2AuthorizationRequest deserialize(String token) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();

            if (!"oauth2_auth_req".equals(claims.getSubject())) {
                return null;
            }

            String authorizationUri = claims.get("authorizationUri", String.class);
            String clientId = claims.get("clientId", String.class);
            String redirectUri = claims.get("redirectUri", String.class);
            String state = claims.get("state", String.class);
            String authorizationRequestUri = claims.get("authorizationRequestUri", String.class);

            if (authorizationUri == null || clientId == null || state == null) {
                return null;
            }

            Set<String> scopes = new LinkedHashSet<>();
            Object rawScopes = claims.get("scopes");
            if (rawScopes instanceof Collection<?> collection) {
                for (Object item : collection) {
                    if (item instanceof String s) {
                        scopes.add(s);
                    }
                }
            }

            Map<String, Object> additionalParameters = toObjectMap(claims.get("additionalParameters", Map.class));
            Map<String, Object> attributes = toObjectMap(claims.get("attributes", Map.class));

            OAuth2AuthorizationRequest.Builder builder = OAuth2AuthorizationRequest.authorizationCode()
                    .authorizationUri(authorizationUri)
                    .clientId(clientId)
                    .redirectUri(redirectUri)
                    .scopes(scopes)
                    .state(state)
                    .additionalParameters(additionalParameters)
                    .attributes(attributes);

            if (authorizationRequestUri != null && !authorizationRequestUri.isBlank()) {
                builder.authorizationRequestUri(authorizationRequestUri);
            }

            return builder.build();
        } catch (JwtException | IllegalArgumentException e) {
            return null;
        }
    }

    private boolean isSecure(HttpServletRequest request) {
        if ("true".equalsIgnoreCase(cookieSecureConfig)) {
            return true;
        }
        if ("false".equalsIgnoreCase(cookieSecureConfig)) {
            return false;
        }
        if (request != null) {
            if (request.isSecure()) {
                return true;
            }
            String proto = request.getHeader("X-Forwarded-Proto");
            if (proto != null && proto.toLowerCase().contains("https")) {
                return true;
            }
            String host = request.getServerName();
            if ("localhost".equalsIgnoreCase(host) || "127.0.0.1".equals(host)) {
                return false;
            }
        }
        return frontendUrl != null && frontendUrl.toLowerCase().contains("https://");
    }

    private static Map<String, String> toStringMap(Map<String, Object> source) {
        Map<String, String> target = new LinkedHashMap<>();
        if (source == null) {
            return target;
        }
        for (Map.Entry<String, Object> entry : source.entrySet()) {
            if (entry.getKey() != null && entry.getValue() != null) {
                target.put(entry.getKey(), String.valueOf(entry.getValue()));
            }
        }
        return target;
    }

    private static Map<String, Object> toObjectMap(Map<?, ?> source) {
        Map<String, Object> target = new LinkedHashMap<>();
        if (source == null) {
            return target;
        }
        for (Map.Entry<?, ?> entry : source.entrySet()) {
            if (entry.getKey() != null && entry.getValue() != null) {
                target.put(String.valueOf(entry.getKey()), entry.getValue());
            }
        }
        return target;
    }
}
