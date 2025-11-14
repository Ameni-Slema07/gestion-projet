package com.example.auth;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import com.example.user.User;
import com.example.user.Member;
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

    // =================== AUTHENTICATION ===================

    // 🔹 Inscription utilisateur
    @PostMapping("/register")
    public ResponseEntity<AuthenticationResponse> register(@RequestBody RegisterRequest request) {
        AuthenticationResponse response = service.register(request);
        return ResponseEntity.ok(response);
    }

    // 🔹 Connexion
    @PostMapping("/login")
    public ResponseEntity<AuthenticationResponse> login(@RequestBody AuthenticationRequest request) {
        AuthenticationResponse response = service.authenticate(request);
        return ResponseEntity.ok(response);
    }

    // 🔹 Rafraîchissement du token
    @PostMapping("/refresh-token")
    public void refreshToken(HttpServletRequest request, HttpServletResponse response) throws IOException {
        service.refreshToken(request, response);
    }

    // 🔹 Récupérer les détails de l'utilisateur connecté
    @GetMapping("/user-details")
    public ResponseEntity<UserDetails> getUserDetails() {
        UserDetails userDetails = service.getCurrentUserDetails();
        return ResponseEntity.ok(userDetails);
    }

    // =================== MEMBERS ===================

    // 🔹 Ajouter un membre
    @PostMapping("/register-member")
    public ResponseEntity<AuthenticationResponse> registerMember(@RequestBody RegisterRequest request) {
        AuthenticationResponse response = service.registerMember(request);
        return ResponseEntity.ok(response);
    }

    // 🔹 Liste de tous les membres
    @GetMapping("/all-members")
    public ResponseEntity<List<Member>> getMembers() {
        List<Member> members = service.getMembers();
        return ResponseEntity.ok(members);
    }

    // 🔹 Supprimer un membre
    @DeleteMapping("/delete-member/{memberId}")
    public ResponseEntity<Void> deleteMember(@PathVariable Integer memberId) {
        service.deleteMember(memberId);
        return ResponseEntity.noContent().build();
    }

    // 🔹 Voir un membre
    @GetMapping("/view-member/{memberId}")
    public ResponseEntity<Member> getMember(@PathVariable Integer memberId) {
        Optional<Member> member = service.getMemberById(memberId);
        return member.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // 🔹 Mettre à jour un membre
    @PutMapping("/edit-member/{memberId}")
    public ResponseEntity<Member> updateMember(@RequestBody Member member, @PathVariable Integer memberId) {
        member.setUser_ky(memberId); // Assure que l'ID est défini pour la mise à jour
        Member updatedMember = service.saveOrUpdateMember(member);
        return ResponseEntity.ok(updatedMember);
    }

    // =================== USERS ===================

    @GetMapping("/all-users")
    public ResponseEntity<List<User>> getUsers() {
        List<User> users = service.getAllUsers();
        return ResponseEntity.ok(users);
    }

    @GetMapping("/details/{email}")
    public ResponseEntity<User> getUserDetailsByEmail(@PathVariable String email) {
        User user = service.findUserByEmail(email);
        return user != null ? ResponseEntity.ok(user) : ResponseEntity.notFound().build();
    }

    // =================== RESET PASSWORD ===================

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
