package com.resumemaker.dto.folder;

import com.resumemaker.entity.Folder;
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
public class FolderResponse {

    private UUID id;
    private String name;
    private int resumeCount;
    private LocalDateTime createdAt;

    public static FolderResponse fromEntity(Folder folder) {
        return FolderResponse.builder()
                .id(folder.getId())
                .name(folder.getName())
                .resumeCount(folder.getResumes() != null ? folder.getResumes().size() : 0)
                .createdAt(folder.getCreatedAt())
                .build();
    }
}
