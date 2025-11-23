package com.resumemaker.dto.resume;

import com.resumemaker.entity.PaperSize;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ResumeRequest {

    @NotBlank(message = "Resume name is required")
    private String name;

    @NotBlank(message = "Template ID is required")
    private String templateId;

    private PaperSize paperSize;
    private String content;
    private String sectionOrder;
    private String hiddenSections;
    private UUID folderId;
    private List<UUID> tagIds;
    private boolean isComplete;
    private Integer currentStep;
}
