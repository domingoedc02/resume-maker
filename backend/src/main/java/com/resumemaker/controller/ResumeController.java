package com.resumemaker.controller;

import com.resumemaker.dto.ApiResponse;
import com.resumemaker.dto.resume.ResumeRequest;
import com.resumemaker.dto.resume.ResumeResponse;
import com.resumemaker.dto.resume.ResumeVersionResponse;
import com.resumemaker.service.ResumeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/resumes")
@RequiredArgsConstructor
public class ResumeController {

    private final ResumeService resumeService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ResumeResponse>>> getResumes(
            @RequestParam(required = false) UUID folderId,
            @RequestParam(required = false) UUID tagId) {

        List<ResumeResponse> resumes;
        if (tagId != null) {
            resumes = resumeService.getResumesByTag(tagId);
        } else if (folderId != null) {
            resumes = resumeService.getResumesByFolder(folderId);
        } else {
            resumes = resumeService.getUserResumes();
        }

        return ResponseEntity.ok(ApiResponse.success(resumes));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ResumeResponse>> getResume(@PathVariable UUID id) {
        ResumeResponse response = resumeService.getResume(id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ResumeResponse>> createResume(@Valid @RequestBody ResumeRequest request) {
        ResumeResponse response = resumeService.createResume(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Resume created successfully", response));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ResumeResponse>> updateResume(
            @PathVariable UUID id,
            @Valid @RequestBody ResumeRequest request) {
        ResumeResponse response = resumeService.updateResume(id, request);
        return ResponseEntity.ok(ApiResponse.success("Resume updated successfully", response));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteResume(@PathVariable UUID id) {
        resumeService.deleteResume(id);
        return ResponseEntity.ok(ApiResponse.success("Resume deleted successfully"));
    }

    @PostMapping("/{id}/duplicate")
    public ResponseEntity<ApiResponse<ResumeResponse>> duplicateResume(@PathVariable UUID id) {
        ResumeResponse response = resumeService.duplicateResume(id);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Resume duplicated successfully", response));
    }

    @PutMapping("/{id}/rename")
    public ResponseEntity<ApiResponse<ResumeResponse>> renameResume(
            @PathVariable UUID id,
            @RequestParam String name) {
        ResumeResponse response = resumeService.renameResume(id, name);
        return ResponseEntity.ok(ApiResponse.success("Resume renamed successfully", response));
    }

    @PutMapping("/{id}/sharing")
    public ResponseEntity<ApiResponse<ResumeResponse>> updateSharing(
            @PathVariable UUID id,
            @RequestParam boolean isPublic,
            @RequestParam(required = false) String slug,
            @RequestParam(defaultValue = "false") boolean allowDownload) {
        ResumeResponse response = resumeService.updateSharing(id, isPublic, slug, allowDownload);
        return ResponseEntity.ok(ApiResponse.success("Sharing settings updated", response));
    }

    // Version history endpoints
    @GetMapping("/{id}/versions")
    public ResponseEntity<ApiResponse<List<ResumeVersionResponse>>> getVersionHistory(@PathVariable UUID id) {
        List<ResumeVersionResponse> versions = resumeService.getVersionHistory(id);
        return ResponseEntity.ok(ApiResponse.success(versions));
    }

    @GetMapping("/{id}/versions/{versionNumber}")
    public ResponseEntity<ApiResponse<ResumeVersionResponse>> getVersion(
            @PathVariable UUID id,
            @PathVariable Integer versionNumber) {
        ResumeVersionResponse version = resumeService.getVersion(id, versionNumber);
        return ResponseEntity.ok(ApiResponse.success(version));
    }

    @PostMapping("/{id}/versions/{versionNumber}/restore")
    public ResponseEntity<ApiResponse<ResumeResponse>> restoreVersion(
            @PathVariable UUID id,
            @PathVariable Integer versionNumber) {
        ResumeResponse response = resumeService.restoreVersion(id, versionNumber);
        return ResponseEntity.ok(ApiResponse.success("Resume restored to version " + versionNumber, response));
    }
}
