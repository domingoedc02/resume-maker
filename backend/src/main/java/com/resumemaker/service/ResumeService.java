package com.resumemaker.service;

import com.resumemaker.dto.resume.ResumeRequest;
import com.resumemaker.dto.resume.ResumeResponse;
import com.resumemaker.dto.resume.ResumeVersionResponse;
import com.resumemaker.entity.*;
import com.resumemaker.exception.BadRequestException;
import com.resumemaker.exception.ResourceNotFoundException;
import com.resumemaker.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final ResumeVersionRepository resumeVersionRepository;
    private final FolderRepository folderRepository;
    private final TagRepository tagRepository;
    private final UserService userService;

    @Transactional(readOnly = true)
    public List<ResumeResponse> getUserResumes() {
        User user = userService.getCurrentUser();
        return resumeRepository.findByUserWithTagsAndFolderOrderByUpdatedAtDesc(user).stream()
                .map(ResumeResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ResumeResponse> getResumesByFolder(UUID folderId) {
        User user = userService.getCurrentUser();
        if (folderId == null) {
            return resumeRepository.findByUserAndFolderIsNullWithTags(user).stream()
                    .map(ResumeResponse::fromEntity)
                    .collect(Collectors.toList());
        }
        return resumeRepository.findByUserAndFolderIdWithTagsOrderByUpdatedAtDesc(user, folderId).stream()
                .map(ResumeResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ResumeResponse> getResumesByTag(UUID tagId) {
        User user = userService.getCurrentUser();
        return resumeRepository.findByUserAndTagIdWithTags(user, tagId).stream()
                .map(ResumeResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ResumeResponse getResume(UUID id) {
        User user = userService.getCurrentUser();
        Resume resume = resumeRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Resume", "id", id));
        return ResumeResponse.fromEntity(resume);
    }

    @Transactional
    public ResumeResponse createResume(ResumeRequest request) {
        User user = userService.getCurrentUser();

        Resume resume = Resume.builder()
                .name(request.getName())
                .templateId(request.getTemplateId())
                .paperSize(request.getPaperSize() != null ? request.getPaperSize() : PaperSize.A4)
                .content(request.getContent())
                .sectionOrder(request.getSectionOrder())
                .hiddenSections(request.getHiddenSections())
                .isComplete(request.isComplete())
                .currentStep(request.getCurrentStep() != null ? request.getCurrentStep() : 0)
                .user(user)
                .build();

        if (request.getFolderId() != null) {
            Folder folder = folderRepository.findByIdAndUser(request.getFolderId(), user)
                    .orElseThrow(() -> new ResourceNotFoundException("Folder", "id", request.getFolderId()));
            resume.setFolder(folder);
        }

        if (request.getTagIds() != null && !request.getTagIds().isEmpty()) {
            Set<Tag> tags = request.getTagIds().stream()
                    .map(tagId -> tagRepository.findByIdAndUser(tagId, user)
                            .orElseThrow(() -> new ResourceNotFoundException("Tag", "id", tagId)))
                    .collect(Collectors.toSet());
            resume.setTags(tags);
        }

        resume = resumeRepository.save(resume);
        log.info("Resume created: {} by user: {}", resume.getId(), user.getEmail());

        return ResumeResponse.fromEntity(resume);
    }

    @Transactional
    public ResumeResponse updateResume(UUID id, ResumeRequest request) {
        User user = userService.getCurrentUser();
        Resume resume = resumeRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Resume", "id", id));

        // Save version before updating
        saveVersion(resume);

        resume.setName(request.getName());
        resume.setTemplateId(request.getTemplateId());
        if (request.getPaperSize() != null) {
            resume.setPaperSize(request.getPaperSize());
        }
        resume.setContent(request.getContent());
        resume.setSectionOrder(request.getSectionOrder());
        resume.setHiddenSections(request.getHiddenSections());
        resume.setComplete(request.isComplete());
        if (request.getCurrentStep() != null) {
            resume.setCurrentStep(request.getCurrentStep());
        }

        if (request.getFolderId() != null) {
            Folder folder = folderRepository.findByIdAndUser(request.getFolderId(), user)
                    .orElseThrow(() -> new ResourceNotFoundException("Folder", "id", request.getFolderId()));
            resume.setFolder(folder);
        } else {
            resume.setFolder(null);
        }

        if (request.getTagIds() != null) {
            Set<Tag> tags = request.getTagIds().stream()
                    .map(tagId -> tagRepository.findByIdAndUser(tagId, user)
                            .orElseThrow(() -> new ResourceNotFoundException("Tag", "id", tagId)))
                    .collect(Collectors.toSet());
            resume.setTags(tags);
        }

        resume = resumeRepository.save(resume);
        log.info("Resume updated: {} by user: {}", resume.getId(), user.getEmail());

        return ResumeResponse.fromEntity(resume);
    }

    @Transactional
    public void deleteResume(UUID id) {
        User user = userService.getCurrentUser();
        Resume resume = resumeRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Resume", "id", id));

        resumeRepository.delete(resume);
        log.info("Resume deleted: {} by user: {}", id, user.getEmail());
    }

    @Transactional
    public ResumeResponse duplicateResume(UUID id) {
        User user = userService.getCurrentUser();
        Resume original = resumeRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Resume", "id", id));

        Resume duplicate = Resume.builder()
                .name(original.getName() + " (Copy)")
                .templateId(original.getTemplateId())
                .paperSize(original.getPaperSize())
                .content(original.getContent())
                .sectionOrder(original.getSectionOrder())
                .hiddenSections(original.getHiddenSections())
                .isComplete(original.isComplete())
                .currentStep(original.getCurrentStep())
                .user(user)
                .folder(original.getFolder())
                .tags(new HashSet<>(original.getTags()))
                .build();

        duplicate = resumeRepository.save(duplicate);
        log.info("Resume duplicated: {} -> {} by user: {}", id, duplicate.getId(), user.getEmail());

        return ResumeResponse.fromEntity(duplicate);
    }

    @Transactional
    public ResumeResponse renameResume(UUID id, String newName) {
        User user = userService.getCurrentUser();
        Resume resume = resumeRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Resume", "id", id));

        resume.setName(newName);
        resume = resumeRepository.save(resume);

        return ResumeResponse.fromEntity(resume);
    }

    private void saveVersion(Resume resume) {
        Integer maxVersion = resumeVersionRepository.findMaxVersionNumberByResume(resume);
        int newVersion = (maxVersion != null ? maxVersion : 0) + 1;

        ResumeVersion version = ResumeVersion.builder()
                .resume(resume)
                .versionNumber(newVersion)
                .content(resume.getContent())
                .templateId(resume.getTemplateId())
                .build();

        resumeVersionRepository.save(version);
    }

    // Public resume access
    public ResumeResponse getPublicResume(String slug) {
        Resume resume = resumeRepository.findByPublicSlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Resume", "slug", slug));

        if (!resume.isPublic()) {
            throw new ResourceNotFoundException("Resume", "slug", slug);
        }

        return ResumeResponse.fromEntity(resume);
    }

    @Transactional
    public ResumeResponse updateSharing(UUID id, boolean isPublic, String customSlug, boolean allowDownload) {
        User user = userService.getCurrentUser();
        Resume resume = resumeRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Resume", "id", id));

        resume.setPublic(isPublic);
        resume.setAllowPublicDownload(allowDownload);

        if (isPublic && customSlug != null && !customSlug.isBlank()) {
            String slug = customSlug.toLowerCase().replaceAll("[^a-z0-9-]", "-");
            if (resumeRepository.existsByPublicSlug(slug) && !slug.equals(resume.getPublicSlug())) {
                throw new BadRequestException("This URL is already taken");
            }
            resume.setPublicSlug(slug);
        } else if (isPublic && resume.getPublicSlug() == null) {
            resume.setPublicSlug(UUID.randomUUID().toString().substring(0, 8));
        }

        resume = resumeRepository.save(resume);
        return ResumeResponse.fromEntity(resume);
    }

    // Version history
    public List<ResumeVersionResponse> getVersionHistory(UUID resumeId) {
        User user = userService.getCurrentUser();
        Resume resume = resumeRepository.findByIdAndUser(resumeId, user)
                .orElseThrow(() -> new ResourceNotFoundException("Resume", "id", resumeId));

        return resumeVersionRepository.findByResumeOrderByVersionNumberDesc(resume)
                .stream()
                .map(ResumeVersionResponse::summary)
                .collect(Collectors.toList());
    }

    public ResumeVersionResponse getVersion(UUID resumeId, Integer versionNumber) {
        User user = userService.getCurrentUser();
        Resume resume = resumeRepository.findByIdAndUser(resumeId, user)
                .orElseThrow(() -> new ResourceNotFoundException("Resume", "id", resumeId));

        ResumeVersion version = resumeVersionRepository.findByResumeAndVersionNumber(resume, versionNumber)
                .orElseThrow(() -> new ResourceNotFoundException("ResumeVersion", "versionNumber", versionNumber));

        return ResumeVersionResponse.fromEntity(version);
    }

    @Transactional
    public ResumeResponse restoreVersion(UUID resumeId, Integer versionNumber) {
        User user = userService.getCurrentUser();
        Resume resume = resumeRepository.findByIdAndUser(resumeId, user)
                .orElseThrow(() -> new ResourceNotFoundException("Resume", "id", resumeId));

        ResumeVersion version = resumeVersionRepository.findByResumeAndVersionNumber(resume, versionNumber)
                .orElseThrow(() -> new ResourceNotFoundException("ResumeVersion", "versionNumber", versionNumber));

        // Save current state as a new version before restoring
        saveVersion(resume);

        // Restore the content and template from the selected version
        resume.setContent(version.getContent());
        resume.setTemplateId(version.getTemplateId());

        resume = resumeRepository.save(resume);
        log.info("Resume {} restored to version {} by user: {}", resumeId, versionNumber, user.getEmail());

        return ResumeResponse.fromEntity(resume);
    }
}
