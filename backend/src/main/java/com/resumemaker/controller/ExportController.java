package com.resumemaker.controller;

import com.resumemaker.service.ExportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/resumes")
@RequiredArgsConstructor
@Tag(name = "Export", description = "Resume export endpoints")
public class ExportController {

    private final ExportService exportService;

    @GetMapping("/{id}/export/pdf")
    @Operation(summary = "Export resume as PDF")
    public ResponseEntity<byte[]> exportPdf(@PathVariable UUID id) {
        byte[] pdfBytes = exportService.generatePdf(id);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", "resume.pdf");
        headers.setContentLength(pdfBytes.length);

        return ResponseEntity.ok()
                .headers(headers)
                .body(pdfBytes);
    }

    @GetMapping("/{id}/export/docx")
    @Operation(summary = "Export resume as DOCX")
    public ResponseEntity<byte[]> exportDocx(@PathVariable UUID id) {
        byte[] docxBytes = exportService.generateDocx(id);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"));
        headers.setContentDispositionFormData("attachment", "resume.docx");
        headers.setContentLength(docxBytes.length);

        return ResponseEntity.ok()
                .headers(headers)
                .body(docxBytes);
    }
}
