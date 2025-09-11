package com.example.Demo;


import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Contrôleur de démonstration pour tester les endpoints sécurisés.
 * Permet de vérifier que le serveur fonctionne et que la sécurité est appliquée.
 */
@RestController // Indique que cette classe est un contrôleur REST et renverra des réponses JSON ou texte
@RequestMapping("/api/v1/demo-controller") // Chemin de base pour tous les endpoints de ce contrôleur
@CrossOrigin(origins = "*") // Autorise les requêtes venant de n'importe quel domaine (utile pour front-end)
public class DemoController {

    /**
     * Endpoint GET de démonstration.
     * @return une réponse HTTP 200 OK avec un simple texte.
     * Exemple d'URL : http://localhost:8081/api/v1/demo-controller
     */
    @GetMapping
    public ResponseEntity<String> sayHello() {
        // Retourne un message simple pour vérifier que l'endpoint fonctionne
        return ResponseEntity.ok("Hello from secured endpoint");
    }
}
