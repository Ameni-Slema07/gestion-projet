package com.example.user;


import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import static com.example.user.Permission.*;


@RequiredArgsConstructor
public enum Role {

    USER(Collections.emptySet()),

    ADMIN(
            Set.of(
                    ADMIN_READ,
                    ADMIN_CREATE,
                    ADMIN_UPDATE,
                    ADMIN_DELETE,
                    MANAGER_READ,
                    MANAGER_CREATE,
                    MANAGER_UPDATE,
                    MANAGER_DELETE,
                    MEMBER_READ,
                    MEMBER_CREATE,
                    MEMBER_UPDATE,
                    MEMBER_DELETE
            )
    ),

    MANAGER(
            Set.of(
                    MANAGER_READ,
                    MANAGER_CREATE,
                    MANAGER_UPDATE,
                    MANAGER_DELETE,
                    MEMBER_READ,
                    MEMBER_CREATE,
                    MEMBER_UPDATE,
                    MEMBER_DELETE
            )
    ),

    MEMBER(
            Set.of(
                    MEMBER_READ,
                    MEMBER_CREATE,
                    MEMBER_UPDATE,
                    MEMBER_DELETE
            )
    );

    @Getter
    private final Set<Permission> permissions;

    /**
     * Retourne la liste des autorités (permissions + rôle) utilisées par Spring Security
     */
    public List<SimpleGrantedAuthority> getAuthorities() {
        // Convertit chaque permission en SimpleGrantedAuthority
        var authorities = getPermissions()
                .stream()
                .map(permission -> new SimpleGrantedAuthority(permission.getPermission()))
                .collect(Collectors.toList());



        // Ajoute le rôle lui-même en tant qu'autorité (ex : ROLE_ADMIN)
        authorities.add(new SimpleGrantedAuthority("ROLE_" + this.name()));
        return authorities;
    }
}
