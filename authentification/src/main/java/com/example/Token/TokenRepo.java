package com.example.Token;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TokenRepo extends JpaRepository<Token, Long> {

    @Query(value = """
      select t from Token t inner join User u
      on t.user.user_ky = u.user_ky
      where u.user_ky = :user_ky and (t.expired = false or t.revoked = false)
      """)
    List<Token> findAllValidTokenByUser(@Param("user_ky") Integer user_ky);

    Optional<Token> findByToken(String token);
}
