package com.example.auth;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import com.example.User.User;
import com.example.User.Member;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthenticationService service;
    private final PasswordResetService passwordResetService;

    // 🔹 Inscription d'un utilisateur
    @PostMapping("/register")
    public ResponseEntity<AuthenticationResponse> register(@RequestBody RegisterRequest request) {
        return ResponseEntity.ok(service.register(request));
    }

    // 🔹 Mise à jour d'un utilisateur
    @PutMapping("/update/{userId}")
    public ResponseEntity<AuthenticationResponse> updateUser(
            @PathVariable Integer userId,
            @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(service.updateUser(userId, request));
    }

    // 🔹 Connexion
    @PostMapping("/login")
    public ResponseEntity<AuthenticationResponse> authenticate(@RequestBody AuthenticationRequest request) {
        return ResponseEntity.ok(service.authenticate(request));
    }

    // 🔹 Rafraîchissement du token
    @PostMapping("/refresh-token")
    public void refreshToken(HttpServletRequest request, HttpServletResponse response) throws IOException {
        service.refreshToken(request, response);
    }

    // 🔹 Détails de l'utilisateur connecté
    @GetMapping("/user-details")
    public ResponseEntity<UserDetails> getUserDetails() {
        UserDetails userDetails = service.getCurrentUserDetails();
        return ResponseEntity.ok(userDetails);
    }

    // =================== CRUD Members ===================

    // 🔹 Ajouter un membre
    @PostMapping("/register-member")
    public ResponseEntity<AuthenticationResponse> registerMember(@RequestBody RegisterRequest request) {
        return ResponseEntity.ok(service.registerMember(request));
    }

    // 🔹 Liste de tous les membres
    @GetMapping("/all-members")
    public List<Member> getMembers() {
        return service.getMembers();
    }

    // 🔹 Supprimer un membre
    @DeleteMapping("/delete-member/{memberId}")
    public void deleteMember(@PathVariable("memberId") Integer memberId) {
        service.deleteMember(memberId);
    }

    // 🔹 Voir un membre
    @GetMapping("/view-member/{memberId}")
    public Optional<Member> getMember(@PathVariable("memberId") Integer memberId) {
        return service.getMemberById(memberId);
    }

    // 🔹 Mettre à jour un membre
    @PutMapping("/edit-member/{memberId}")
    public ResponseEntity<Member> updateMember(@RequestBody Member member, @PathVariable("memberId") Integer memberId) {
        member.setUser_ky(memberId);
        ; // Assure que l'ID est défini pour la mise à jour
        Member updated = service.saveOrUpdateMember(member);
        return ResponseEntity.ok(updated);
    }

    // =================== Utilisateurs ===================

    @GetMapping("/all-users")
    public List<User> getUsers() {
        return service.getAllUsers();
    }

    @GetMapping("/details/{email}")
    public ResponseEntity<User> getUserDetailsByEmail(@PathVariable String email) {
        User user = service.findUserByEmail(email);
        return user != null ? ResponseEntity.ok(user) : ResponseEntity.notFound().build();
    }

    // =================== Reset Password ===================

    @PostMapping("/request-password-reset")
    public ResponseEntity<String> requestPasswordReset(@RequestBody Map<String, String> emailRequest) {
        String email = emailRequest.get("email");
        passwordResetService.requestPasswordReset(email);
        return ResponseEntity.ok("Password reset email sent");
    }

    @PostMapping("/reset-password")
    public ResponseEntity<String> resetPassword(@RequestParam String token, @RequestBody Map<String, String> passwordRequest) {
        String newPassword = passwordRequest.get("newPassword");
        passwordResetService.resetPassword(token, newPassword);
        return ResponseEntity.ok("Password has been reset");
    }
}
