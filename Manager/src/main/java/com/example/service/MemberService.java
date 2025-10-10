package com.example.service;

import com.example.entities.Member;
import com.example.repository.MemberRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MemberService {

    private final MemberRepository memberRepository;

    public MemberService(MemberRepository memberRepository) {
        this.memberRepository = memberRepository;
    }

    public List<Member> getAllMembers() {
        return memberRepository.findAll();
    }

    public Member getMemberById(Long id) {
        return memberRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Membre non trouvé"));
    }

    public Member createMember(Member member) {
        return memberRepository.save(member);
    }

    public Member updateMember(Long id, Member memberDetails) {
        Member member = getMemberById(id);
        member.setName(memberDetails.getName());
        member.setEmail(memberDetails.getEmail());
        member.setRole(memberDetails.getRole());
        member.setTeam(memberDetails.getTeam());
        member.setStatus(memberDetails.getStatus());
        return memberRepository.save(member);
    }

    public List<Member> getMembersByRole(String role) {
        return memberRepository.findAllByRole(role);
    }

    public void deleteMember(Long id) {
        memberRepository.deleteById(id);
    }
}
