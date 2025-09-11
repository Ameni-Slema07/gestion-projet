package com.example.Controller;

import lombok.RequiredArgsConstructor;
import com.example.User.Member;
import com.example.auth.AuthenticationService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1/member")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class MemberController {

    private final AuthenticationService authService;

    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('ADMIN','USER','MANAGER')")
    public List<Member> getAllMembers() {
        return authService.getMembers(); // utiliser la bonne méthode
    }



    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','USER','MANAGER')")
    public Optional<Member> getMember(@PathVariable Integer id) {
        return authService.getMemberById(id);
    }

    @PostMapping("/create")
    @PreAuthorize("hasRole('ADMIN')")
    public Member createMember(@RequestBody Member member) {
        return authService.saveOrUpdateMember(member);
    }

    @PutMapping("/update/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Member updateMember(@PathVariable Integer id, @RequestBody Member member) {
        member.setUser_ky(id);
        return authService.saveOrUpdateMember(member);
    }

    @DeleteMapping("/delete/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteMember(@PathVariable Integer id) {
        authService.deleteMember(id);
    }
}
