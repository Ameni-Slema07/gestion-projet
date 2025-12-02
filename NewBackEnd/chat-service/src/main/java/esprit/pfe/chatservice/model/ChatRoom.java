package esprit.pfe.chatservice.model;

import lombok.Data;
import jakarta.persistence.Id;
import jakarta.persistence.Entity;
import jakarta.persistence.ElementCollection;
import java.util.List;

@Data
@Entity
public class ChatRoom {

    @Id
    private String id;

    private String name;
    private String teamId;

    @ElementCollection
    private List<String> memberIds;
}