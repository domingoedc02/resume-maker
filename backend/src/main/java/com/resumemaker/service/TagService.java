package com.resumemaker.service;

import com.resumemaker.dto.tag.TagRequest;
import com.resumemaker.dto.tag.TagResponse;
import com.resumemaker.entity.Tag;
import com.resumemaker.entity.User;
import com.resumemaker.exception.DuplicateResourceException;
import com.resumemaker.exception.ResourceNotFoundException;
import com.resumemaker.repository.TagRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class TagService {

    private final TagRepository tagRepository;
    private final UserService userService;

    private static final String[] DEFAULT_COLORS = {
            "#ef4444", "#f97316", "#f59e0b", "#84cc16", "#22c55e",
            "#14b8a6", "#06b6d4", "#3b82f6", "#6366f1", "#a855f7"
    };

    public List<TagResponse> getUserTags() {
        User user = userService.getCurrentUser();
        return tagRepository.findByUserOrderByNameAsc(user).stream()
                .map(TagResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public TagResponse getTag(UUID id) {
        User user = userService.getCurrentUser();
        Tag tag = tagRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Tag", "id", id));
        return TagResponse.fromEntity(tag);
    }

    @Transactional
    public TagResponse createTag(TagRequest request) {
        User user = userService.getCurrentUser();

        if (tagRepository.existsByNameAndUser(request.getName(), user)) {
            throw new DuplicateResourceException("Tag", "name", request.getName());
        }

        String color = request.getColor();
        if (color == null || color.isBlank()) {
            // Assign a random default color
            color = DEFAULT_COLORS[(int) (Math.random() * DEFAULT_COLORS.length)];
        }

        Tag tag = Tag.builder()
                .name(request.getName())
                .color(color)
                .user(user)
                .build();

        tag = tagRepository.save(tag);
        log.info("Tag created: {} by user: {}", tag.getId(), user.getEmail());

        return TagResponse.fromEntity(tag);
    }

    @Transactional
    public TagResponse updateTag(UUID id, TagRequest request) {
        User user = userService.getCurrentUser();
        Tag tag = tagRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Tag", "id", id));

        if (!tag.getName().equals(request.getName()) &&
                tagRepository.existsByNameAndUser(request.getName(), user)) {
            throw new DuplicateResourceException("Tag", "name", request.getName());
        }

        tag.setName(request.getName());
        if (request.getColor() != null && !request.getColor().isBlank()) {
            tag.setColor(request.getColor());
        }
        tag = tagRepository.save(tag);

        return TagResponse.fromEntity(tag);
    }

    @Transactional
    public void deleteTag(UUID id) {
        User user = userService.getCurrentUser();
        Tag tag = tagRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Tag", "id", id));

        // Remove tag from all resumes
        tag.getResumes().forEach(resume -> resume.getTags().remove(tag));

        tagRepository.delete(tag);
        log.info("Tag deleted: {} by user: {}", id, user.getEmail());
    }
}
