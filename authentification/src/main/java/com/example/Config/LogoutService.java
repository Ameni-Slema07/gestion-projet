package com.example.Config;


import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import com.example.Token.TokenRepo;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.logout.LogoutHandler;
import org.springframework.stereotype.Service;

/**
 * Service de gestion du logout (déconnexion sécurisée).
 * Lorsqu’un utilisateur se déconnecte, son token JWT est marqué comme expiré et révoqué.
 */
@Service
@RequiredArgsConstructor
public class LogoutService implements LogoutHandler {

    private final TokenRepo tokenRepository;

    /**
     * Méthode exécutée lors du logout.
     * Elle récupère le token JWT de l’utilisateur dans le header "Authorization",
     * le marque comme expiré/révoqué dans la base, et vide le contexte de sécurité.
     */
    @Override
    public void logout(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication
    ) {
        // Récupération du header contenant le JWT
        final String authHeader = request.getHeader("Authorization");
        final String jwt;

        // Vérification si le header est valide et commence bien par "Bearer "
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return;
        }

        // Extraction du token (on supprime "Bearer ")
        jwt = authHeader.substring(7);

        // Vérifier si le token existe dans la base
        var storedToken = tokenRepository.findByToken(jwt).orElse(null);

        if (storedToken != null) {
            // Invalider le token
            storedToken.setExpired(true);
            storedToken.setRevoked(true);

            // Sauvegarder l’état mis à jour du token
            tokenRepository.save(storedToken);

            // Supprimer l’utilisateur du contexte de sécurité
            SecurityContextHolder.clearContext();
        }
    }
}
