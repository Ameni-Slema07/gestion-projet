
package esprit.pfe.chatservice.repository;

import esprit.pfe.chatservice.model.ChatRoom;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ChatRoomRepository extends JpaRepository<ChatRoom, String> {
    Optional<ChatRoom> findByTeamId(String teamId);
    List<ChatRoom> findByMemberIdsContaining(String userId);
}
