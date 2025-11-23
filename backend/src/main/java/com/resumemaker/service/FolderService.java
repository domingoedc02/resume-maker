package com.resumemaker.service;

import com.resumemaker.dto.folder.FolderRequest;
import com.resumemaker.dto.folder.FolderResponse;
import com.resumemaker.entity.Folder;
import com.resumemaker.entity.User;
import com.resumemaker.exception.DuplicateResourceException;
import com.resumemaker.exception.ResourceNotFoundException;
import com.resumemaker.repository.FolderRepository;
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
public class FolderService {

    private final FolderRepository folderRepository;
    private final UserService userService;

    public List<FolderResponse> getUserFolders() {
        User user = userService.getCurrentUser();
        return folderRepository.findByUserOrderByNameAsc(user).stream()
                .map(FolderResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public FolderResponse getFolder(UUID id) {
        User user = userService.getCurrentUser();
        Folder folder = folderRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Folder", "id", id));
        return FolderResponse.fromEntity(folder);
    }

    @Transactional
    public FolderResponse createFolder(FolderRequest request) {
        User user = userService.getCurrentUser();

        if (folderRepository.existsByNameAndUser(request.getName(), user)) {
            throw new DuplicateResourceException("Folder", "name", request.getName());
        }

        Folder folder = Folder.builder()
                .name(request.getName())
                .user(user)
                .build();

        folder = folderRepository.save(folder);
        log.info("Folder created: {} by user: {}", folder.getId(), user.getEmail());

        return FolderResponse.fromEntity(folder);
    }

    @Transactional
    public FolderResponse updateFolder(UUID id, FolderRequest request) {
        User user = userService.getCurrentUser();
        Folder folder = folderRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Folder", "id", id));

        if (!folder.getName().equals(request.getName()) &&
                folderRepository.existsByNameAndUser(request.getName(), user)) {
            throw new DuplicateResourceException("Folder", "name", request.getName());
        }

        folder.setName(request.getName());
        folder = folderRepository.save(folder);

        return FolderResponse.fromEntity(folder);
    }

    @Transactional
    public void deleteFolder(UUID id) {
        User user = userService.getCurrentUser();
        Folder folder = folderRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Folder", "id", id));

        // Move resumes out of folder before deleting
        folder.getResumes().forEach(resume -> resume.setFolder(null));

        folderRepository.delete(folder);
        log.info("Folder deleted: {} by user: {}", id, user.getEmail());
    }
}
