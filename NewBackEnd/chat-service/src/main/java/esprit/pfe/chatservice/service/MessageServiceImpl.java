package esprit.pfe.chatservice.service;

import esprit.pfe.chatservice.model.ChatMessage;
import esprit.pfe.chatservice.model.Message;
import esprit.pfe.chatservice.model.MessageStatus;
import esprit.pfe.chatservice.repository.MessageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MessageServiceImpl implements MessageService {

    private final MessageRepository messageRepository;

    @Override
    public Message save(Message message) {
        if (message.getTimestamp() == null) {
            message.setTimestamp(LocalDateTime.now());
        }
        if (message.getStatus() == null) {
            message.setStatus(MessageStatus.SENT);
        }
        return messageRepository.save(message);
    }

    @Override
    public List<Message> getConversation(String senderId, String receiverId) {
        return messageRepository
                .findBySenderIdAndReceiverIdOrSenderIdAndReceiverIdOrderByTimestampAsc(
                        senderId, receiverId,
                        receiverId, senderId
                );
    }

    // ✅ NOUVEAU
    @Override
    public List<Message> getTeamMessages(String teamId) {
        return messageRepository.findByTeamIdOrderByTimestampAsc(teamId);
    }

    // ✅ pratique pour WebSocket (ChatMessage)
    @Override
    public Message saveFromChatMessage(ChatMessage chatMessage) {
        Message message = Message.builder()
                .content(chatMessage.getContent())
                .senderId(chatMessage.getSenderId())
                .receiverId(chatMessage.getReceiverId())
                .teamId(chatMessage.getTeamId())
                .timestamp(chatMessage.getTimestamp() != null
                        ? chatMessage.getTimestamp()
                        : LocalDateTime.now())
                .status(chatMessage.getStatus() != null
                        ? chatMessage.getStatus()
                        : MessageStatus.SENT)
                .type(chatMessage.getType())
                .build();

        return save(message);
    }
}
