package esprit.pfe.chatservice.service;

import esprit.pfe.chatservice.model.ChatRoom;
import java.util.List;
import java.util.Optional;

public interface ChatService {
    Optional<ChatRoom> getChatRoom(String teamId, boolean createIfNotExists);
    ChatRoom createChatRoom(String teamId, String name);
    ChatRoom saveChatRoom(ChatRoom chatRoom);
    void addMember(String teamId, String userId);
    void removeMember(String teamId, String userId);
    List<ChatRoom> getUserChatRooms(String userId);
    void deleteChatRoom(String teamId);
}