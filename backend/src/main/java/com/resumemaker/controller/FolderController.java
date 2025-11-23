package com.resumemaker.controller;

import com.resumemaker.dto.ApiResponse;
import com.resumemaker.dto.folder.FolderRequest;
import com.resumemaker.dto.folder.FolderResponse;
import com.resumemaker.service.FolderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/folders")
@RequiredArgsConstructor
public class FolderController {

    private final FolderService folderService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<FolderResponse>>> getFolders() {
        List<FolderResponse> folders = folderService.getUserFolders();
        return ResponseEntity.ok(ApiResponse.success(folders));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<FolderResponse>> getFolder(@PathVariable UUID id) {
        FolderResponse response = folderService.getFolder(id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<FolderResponse>> createFolder(@Valid @RequestBody FolderRequest request) {
        FolderResponse response = folderService.createFolder(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Folder created successfully", response));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<FolderResponse>> updateFolder(
            @PathVariable UUID id,
            @Valid @RequestBody FolderRequest request) {
        FolderResponse response = folderService.updateFolder(id, request);
        return ResponseEntity.ok(ApiResponse.success("Folder updated successfully", response));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteFolder(@PathVariable UUID id) {
        folderService.deleteFolder(id);
        return ResponseEntity.ok(ApiResponse.success("Folder deleted successfully"));
    }
}
