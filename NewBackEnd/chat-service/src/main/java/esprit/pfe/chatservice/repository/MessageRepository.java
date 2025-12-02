package esprit.pfe.chatservice.repository;

import esprit.pfe.chatservice.model.Message;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {

    // conversation privée
    List<Message> findBySenderIdAndReceiverIdOrSenderIdAndReceiverIdOrderByTimestampAsc(
            String senderId1, String receiverId1,
            String senderId2, String receiverId2
    );

    // ✅ messages d'une équipe
    List<Message> findByTeamIdOrderByTimestampAsc(String teamId);
}
