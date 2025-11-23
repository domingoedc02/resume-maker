package com.resumemaker.controller;

import com.resumemaker.dto.ApiResponse;
import com.resumemaker.dto.resume.ResumeResponse;
import com.resumemaker.service.ImportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/resumes")
@RequiredArgsConstructor
@Tag(name = "Import", description = "Resume import endpoints")
public class ImportController {

    private final ImportService importService;

    @PostMapping(value = "/import/pdf", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Import resume from PDF file")
    public ResponseEntity<ApiResponse<ResumeResponse>> importFromPdf(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "name", required = false) String name) {

        ResumeResponse response = importService.importFromPdf(file, name);
        return ResponseEntity.ok(ApiResponse.success("Resume imported successfully", response));
    }
}
