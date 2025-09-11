package com.example.User;


import lombok.Getter;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
public enum Permission {

    // Permissions pour les administrateurs
    ADMIN_READ("admin:read"),
    ADMIN_CREATE("admin:create"),
    ADMIN_UPDATE("admin:update"),
    ADMIN_DELETE("admin:delete"),

    // Permissions pour les managers
    MANAGER_READ("manager:read"),
    MANAGER_CREATE("manager:create"),
    MANAGER_UPDATE("manager:update"),
    MANAGER_DELETE("manager:delete"),

    // Permissions pour les membres (anciennement "Personal")
    MEMBER_READ("member:read"),
    MEMBER_CREATE("member:create"),
    MEMBER_UPDATE("member:update"),
    MEMBER_DELETE("member:delete");

    @Getter
    private final String permission;
}
