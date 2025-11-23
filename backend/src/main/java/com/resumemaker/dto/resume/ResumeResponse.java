package com.resumemaker.dto.resume;

import com.resumemaker.dto.folder.FolderResponse;
import com.resumemaker.dto.tag.TagResponse;
import com.resumemaker.dto.user.UserSummaryResponse;
import com.resumemaker.entity.PaperSize;
import com.resumemaker.entity.Resume;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ResumeResponse {

    private UUID id;
    private String name;
    private String templateId;
    private PaperSize paperSize;
    private boolean isPublic;
    private String publicSlug;
    private boolean allowDownload;
    private boolean isComplete;
    private Integer currentStep;
    private String content;
    private String sectionOrder;
    private String hiddenSections;
    private FolderResponse folder;
    private List<TagResponse> tags;
    private UserSummaryResponse user;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static ResumeResponse fromEntity(Resume resume) {
        return ResumeResponse.builder()
                .id(resume.getId())
                .name(resume.getName())
                .templateId(resume.getTemplateId())
                .paperSize(resume.getPaperSize())
                .isPublic(resume.isPublic())
                .publicSlug(resume.getPublicSlug())
                .allowDownload(resume.isAllowPublicDownload())
                .isComplete(resume.isComplete())
                .currentStep(resume.getCurrentStep())
                .content(resume.getContent())
                .sectionOrder(resume.getSectionOrder())
                .hiddenSections(resume.getHiddenSections())
                .folder(resume.getFolder() != null ? FolderResponse.fromEntity(resume.getFolder()) : null)
                .tags(resume.getTags().stream()
                        .map(TagResponse::fromEntity)
                        .collect(Collectors.toList()))
                .user(UserSummaryResponse.fromEntity(resume.getUser()))
                .createdAt(resume.getCreatedAt())
                .updatedAt(resume.getUpdatedAt())
                .build();
    }

    public static ResumeResponse summary(Resume resume) {
        return ResumeResponse.builder()
                .id(resume.getId())
                .name(resume.getName())
                .templateId(resume.getTemplateId())
                .isComplete(resume.isComplete())
                .createdAt(resume.getCreatedAt())
                .updatedAt(resume.getUpdatedAt())
                .build();
    }
}
