package com.resumemaker.dto.resume;

import com.resumemaker.entity.ResumeVersion;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ResumeVersionResponse {

    private UUID id;
    private Integer versionNumber;
    private String content;
    private String templateId;
    private LocalDateTime createdAt;

    public static ResumeVersionResponse fromEntity(ResumeVersion version) {
        return ResumeVersionResponse.builder()
                .id(version.getId())
                .versionNumber(version.getVersionNumber())
                .content(version.getContent())
                .templateId(version.getTemplateId())
                .createdAt(version.getCreatedAt())
                .build();
    }

    public static ResumeVersionResponse summary(ResumeVersion version) {
        return ResumeVersionResponse.builder()
                .id(version.getId())
                .versionNumber(version.getVersionNumber())
                .templateId(version.getTemplateId())
                .createdAt(version.getCreatedAt())
                .build();
    }
}
