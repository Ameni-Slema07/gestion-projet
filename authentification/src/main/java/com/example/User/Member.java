package com.example.User;

import jakarta.persistence.*;
import lombok.*;
import com.example.auth.RegisterRequest;
import org.springframework.security.crypto.password.PasswordEncoder;

@Data
@AllArgsConstructor
@NoArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Entity
@DiscriminatorValue("Member")
public class Member extends User {

    private String department;
    private String uploadedFile;

    // Constructeur statique pour créer un Member
    public static Member createMember(RegisterRequest request, PasswordEncoder passwordEncoder) {
        Member member = new Member();
        member.setFirstname(request.getFirstname());
        member.setLastname(request.getLastname());
        member.setEmail(request.getEmail());
        member.setPassword(passwordEncoder.encode(request.getPassword()));
        member.setRole(request.getRole());
        member.setUploadedFile(request.getUploadedFile());
        member.setDepartment(request.getDepartment());
        return member;
    }
}
