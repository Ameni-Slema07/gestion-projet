package esprit.pfe.chatservice.service;

import esprit.pfe.chatservice.model.ChatRoom;
import esprit.pfe.chatservice.repository.ChatRoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ChatServiceImpl implements ChatService {

    private final ChatRoomRepository chatRoomRepository;

    @Override
    public Optional<ChatRoom> getChatRoom(String teamId, boolean createIfNotExists) {
        Optional<ChatRoom> chatRoom = chatRoomRepository.findByTeamId(teamId);
        if (chatRoom.isPresent()) {
            return chatRoom;
        } else {
            if (createIfNotExists) {
                return Optional.of(createChatRoom(teamId, "Team " + teamId));
            } else {
                return Optional.empty();
            }
        }
    }

    @Override
    public ChatRoom createChatRoom(String teamId, String name) {
        ChatRoom chatRoom = new ChatRoom();
        chatRoom.setId(UUID.randomUUID().toString());
        chatRoom.setTeamId(teamId);
        chatRoom.setName(name);
        chatRoom.setMemberIds(new ArrayList<>());
        return chatRoomRepository.save(chatRoom);
    }

    @Override
    public ChatRoom saveChatRoom(ChatRoom chatRoom) {
        if (chatRoom.getId() == null || chatRoom.getId().isEmpty()) {
            chatRoom.setId(UUID.randomUUID().toString());
        }
        if (chatRoom.getMemberIds() == null) {
            chatRoom.setMemberIds(new ArrayList<>());
        }
        return chatRoomRepository.save(chatRoom);
    }

    @Override
    public void addMember(String teamId, String userId) {
        chatRoomRepository.findByTeamId(teamId).ifPresent(chatRoom -> {
            chatRoom.getMemberIds().add(userId);
            chatRoomRepository.save(chatRoom);
        });
    }

    @Override
    public void removeMember(String teamId, String userId) {
        chatRoomRepository.findByTeamId(teamId).ifPresent(chatRoom -> {
            chatRoom.getMemberIds().remove(userId);
            chatRoomRepository.save(chatRoom);
        });
    }

    @Override
    public void deleteChatRoom(String teamId) {
        chatRoomRepository.findByTeamId(teamId).ifPresent(chatRoomRepository::delete);
    }

    @Override
    public List<ChatRoom> getUserChatRooms(String userId) {
        return chatRoomRepository.findByMemberIdsContaining(userId);
    }
}
