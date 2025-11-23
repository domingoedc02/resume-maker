package com.resumemaker.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Entity
@Table(name = "resumes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Resume extends BaseEntity {

    @Column(nullable = false)
    private String name;

    @Column(name = "template_id", nullable = false)
    private String templateId;

    @Enumerated(EnumType.STRING)
    @Column(name = "paper_size", nullable = false)
    @Builder.Default
    private PaperSize paperSize = PaperSize.A4;

    @Column(name = "is_public", nullable = false)
    @Builder.Default
    private boolean isPublic = false;

    @Column(name = "public_slug", unique = true)
    private String publicSlug;

    @Column(name = "allow_public_download", nullable = false)
    @Builder.Default
    private boolean allowPublicDownload = false;

    @Column(name = "is_complete", nullable = false)
    @Builder.Default
    private boolean isComplete = false;

    @Column(name = "current_step")
    @Builder.Default
    private Integer currentStep = 0;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private String content;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "section_order", columnDefinition = "jsonb")
    private String sectionOrder;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "hidden_sections", columnDefinition = "jsonb")
    private String hiddenSections;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "folder_id")
    private Folder folder;

    @ManyToMany
    @JoinTable(
        name = "resume_tags",
        joinColumns = @JoinColumn(name = "resume_id"),
        inverseJoinColumns = @JoinColumn(name = "tag_id")
    )
    @Builder.Default
    private Set<Tag> tags = new HashSet<>();

    @OneToMany(mappedBy = "resume", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("versionNumber DESC")
    @Builder.Default
    private List<ResumeVersion> versions = new ArrayList<>();
}
