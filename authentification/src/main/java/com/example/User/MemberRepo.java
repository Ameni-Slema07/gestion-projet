package com.example.User;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
@Repository
public interface MemberRepo extends JpaRepository<Member, Integer> {
    Optional<Member> findByEmail(String email);
}
