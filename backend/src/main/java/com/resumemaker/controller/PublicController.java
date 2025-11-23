package com.resumemaker.controller;

import com.resumemaker.dto.ApiResponse;
import com.resumemaker.dto.resume.ResumeResponse;
import com.resumemaker.service.ExportService;
import com.resumemaker.service.ResumeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
@Tag(name = "Public", description = "Public resume access endpoints")
public class PublicController {

    private final ResumeService resumeService;
    private final ExportService exportService;

    @GetMapping("/resumes/{slug}")
    @Operation(summary = "Get public resume by slug")
    public ResponseEntity<ApiResponse<ResumeResponse>> getPublicResume(@PathVariable String slug) {
        ResumeResponse response = resumeService.getPublicResume(slug);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/resumes/{slug}/download/pdf")
    @Operation(summary = "Download public resume as PDF")
    public ResponseEntity<byte[]> downloadPublicPdf(@PathVariable String slug) {
        byte[] pdfBytes = exportService.generatePublicPdf(slug);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", "resume.pdf");
        headers.setContentLength(pdfBytes.length);

        return ResponseEntity.ok()
                .headers(headers)
                .body(pdfBytes);
    }
}
