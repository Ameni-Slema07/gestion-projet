package com.example.Config;


import lombok.RequiredArgsConstructor;
import com.example.User.MemberRepo;
import com.example.User.UserRepo;
import com.example.User.User;
import com.example.User.Member;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@RequiredArgsConstructor
public class ApplicationConfig {

    private final UserRepo userRepo;
    private final MemberRepo memberRepo;

    /**
     * Charge un utilisateur par email pour l'authentification Spring Security
     * Vérifie d'abord dans UserRepo, puis dans MemberRepo
     */
    @Bean
    public UserDetailsService userDetailsService() {
        return email -> {
            // Cherche dans les utilisateurs
            return userRepo.findByEmail(email)
                    // Sinon cherche dans les membres
                    .or(() -> memberRepo.findByEmail(email))
                    .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));
        };
    }

    /**
     * Provider d'authentification utilisant DaoAuthenticationProvider
     * pour Spring Security
     */
    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService());
        authProvider.setPasswordEncoder(passwordEncoder());
        return authProvider;
    }

    /**
     * Gestionnaire d'authentification Spring Security
     */
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    /**
     * Encodeur de mot de passe BCrypt pour sécuriser les mots de passe
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
