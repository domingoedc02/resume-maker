package com.resumemaker.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;
import com.resumemaker.entity.Resume;
import com.resumemaker.entity.User;
import com.resumemaker.exception.BadRequestException;
import com.resumemaker.exception.ResourceNotFoundException;
import com.resumemaker.repository.ResumeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.xwpf.usermodel.*;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class ExportService {

    private final ResumeRepository resumeRepository;
    private final UserService userService;
    private final ObjectMapper objectMapper;

    /**
     * Generate PDF from resume
     */
    public byte[] generatePdf(UUID resumeId) {
        User user = userService.getCurrentUser();
        Resume resume = resumeRepository.findByIdAndUser(resumeId, user)
                .orElseThrow(() -> new ResourceNotFoundException("Resume", "id", resumeId));

        try {
            String html = generateHtml(resume);
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();

            PdfRendererBuilder builder = new PdfRendererBuilder();
            builder.useFastMode();
            builder.withHtmlContent(html, null);
            builder.toStream(outputStream);
            builder.run();

            log.info("PDF generated for resume: {} by user: {}", resumeId, user.getEmail());
            return outputStream.toByteArray();
        } catch (Exception e) {
            log.error("Failed to generate PDF for resume: {}", resumeId, e);
            throw new BadRequestException("Failed to generate PDF: " + e.getMessage());
        }
    }

    /**
     * Generate PDF for public resume (no auth required)
     */
    public byte[] generatePublicPdf(String slug) {
        Resume resume = resumeRepository.findByPublicSlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Resume", "slug", slug));

        if (!resume.isPublic() || !resume.isAllowPublicDownload()) {
            throw new BadRequestException("This resume does not allow public downloads");
        }

        try {
            String html = generateHtml(resume);
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();

            PdfRendererBuilder builder = new PdfRendererBuilder();
            builder.useFastMode();
            builder.withHtmlContent(html, null);
            builder.toStream(outputStream);
            builder.run();

            log.info("Public PDF generated for resume slug: {}", slug);
            return outputStream.toByteArray();
        } catch (Exception e) {
            log.error("Failed to generate public PDF for slug: {}", slug, e);
            throw new BadRequestException("Failed to generate PDF: " + e.getMessage());
        }
    }

    /**
     * Generate DOCX from resume
     */
    public byte[] generateDocx(UUID resumeId) {
        User user = userService.getCurrentUser();
        Resume resume = resumeRepository.findByIdAndUser(resumeId, user)
                .orElseThrow(() -> new ResourceNotFoundException("Resume", "id", resumeId));

        try {
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            XWPFDocument document = createDocxDocument(resume);
            document.write(outputStream);
            document.close();

            log.info("DOCX generated for resume: {} by user: {}", resumeId, user.getEmail());
            return outputStream.toByteArray();
        } catch (Exception e) {
            log.error("Failed to generate DOCX for resume: {}", resumeId, e);
            throw new BadRequestException("Failed to generate DOCX: " + e.getMessage());
        }
    }

    /**
     * Generate HTML for PDF rendering
     */
    private String generateHtml(Resume resume) throws Exception {
        JsonNode content = objectMapper.readTree(resume.getContent());
        JsonNode personalInfo = content.get("personalInfo");

        StringBuilder html = new StringBuilder();
        html.append("<!DOCTYPE html>");
        html.append("<html><head>");
        html.append("<meta charset=\"UTF-8\"/>");
        html.append("<style>");
        html.append(getStyles(resume.getTemplateId()));
        html.append("</style>");
        html.append("</head><body>");

        // Header
        html.append("<div class=\"resume\">");
        html.append("<header class=\"header\">");
        html.append("<h1>").append(escapeHtml(getTextValue(personalInfo, "firstName")))
            .append(" ").append(escapeHtml(getTextValue(personalInfo, "lastName"))).append("</h1>");

        html.append("<div class=\"contact\">");
        appendIfPresent(html, personalInfo, "email");
        appendIfPresent(html, personalInfo, "phone");
        appendIfPresent(html, personalInfo, "location");
        appendIfPresent(html, personalInfo, "linkedIn");
        appendIfPresent(html, personalInfo, "website");
        html.append("</div>");
        html.append("</header>");

        // Summary
        String summary = getTextValue(personalInfo, "summary");
        if (!summary.isEmpty()) {
            html.append("<section class=\"section\">");
            html.append("<h2>Professional Summary</h2>");
            html.append("<p>").append(escapeHtml(summary)).append("</p>");
            html.append("</section>");
        }

        // Work Experience
        JsonNode workExperience = content.get("workExperience");
        if (workExperience != null && workExperience.isArray() && workExperience.size() > 0) {
            html.append("<section class=\"section\">");
            html.append("<h2>Work Experience</h2>");
            for (JsonNode exp : workExperience) {
                html.append("<div class=\"entry\">");
                html.append("<div class=\"entry-header\">");
                html.append("<h3>").append(escapeHtml(getTextValue(exp, "jobTitle"))).append("</h3>");
                html.append("<span class=\"date\">").append(formatDateRange(exp)).append("</span>");
                html.append("</div>");
                html.append("<p class=\"company\">").append(escapeHtml(getTextValue(exp, "companyName")));
                String location = getTextValue(exp, "location");
                if (!location.isEmpty()) {
                    html.append(" • ").append(escapeHtml(location));
                }
                html.append("</p>");
                String description = getTextValue(exp, "description");
                if (!description.isEmpty()) {
                    html.append("<div class=\"description\">").append(description).append("</div>");
                }
                html.append("</div>");
            }
            html.append("</section>");
        }

        // Education
        JsonNode education = content.get("education");
        if (education != null && education.isArray() && education.size() > 0) {
            html.append("<section class=\"section\">");
            html.append("<h2>Education</h2>");
            for (JsonNode edu : education) {
                html.append("<div class=\"entry\">");
                html.append("<div class=\"entry-header\">");
                html.append("<h3>").append(escapeHtml(getTextValue(edu, "degree")));
                String field = getTextValue(edu, "fieldOfStudy");
                if (!field.isEmpty()) {
                    html.append(" in ").append(escapeHtml(field));
                }
                html.append("</h3>");
                html.append("<span class=\"date\">").append(formatDateRange(edu)).append("</span>");
                html.append("</div>");
                html.append("<p class=\"company\">").append(escapeHtml(getTextValue(edu, "institution"))).append("</p>");
                html.append("</div>");
            }
            html.append("</section>");
        }

        // Skills
        JsonNode skills = content.get("skills");
        if (skills != null && skills.isArray() && skills.size() > 0) {
            html.append("<section class=\"section\">");
            html.append("<h2>Skills</h2>");
            html.append("<div class=\"skills\">");
            for (int i = 0; i < skills.size(); i++) {
                if (i > 0) html.append(" • ");
                html.append(escapeHtml(getTextValue(skills.get(i), "name")));
            }
            html.append("</div>");
            html.append("</section>");
        }

        // Projects
        JsonNode projects = content.get("projects");
        if (projects != null && projects.isArray() && projects.size() > 0) {
            html.append("<section class=\"section\">");
            html.append("<h2>Projects</h2>");
            for (JsonNode project : projects) {
                html.append("<div class=\"entry\">");
                html.append("<h3>").append(escapeHtml(getTextValue(project, "name"))).append("</h3>");
                html.append("<p>").append(escapeHtml(getTextValue(project, "description"))).append("</p>");
                JsonNode technologies = project.get("technologies");
                if (technologies != null && technologies.isArray() && technologies.size() > 0) {
                    html.append("<p class=\"tech\"><em>Technologies: ");
                    for (int i = 0; i < technologies.size(); i++) {
                        if (i > 0) html.append(", ");
                        html.append(escapeHtml(technologies.get(i).asText()));
                    }
                    html.append("</em></p>");
                }
                html.append("</div>");
            }
            html.append("</section>");
        }

        // Certifications
        JsonNode certifications = content.get("certifications");
        if (certifications != null && certifications.isArray() && certifications.size() > 0) {
            html.append("<section class=\"section\">");
            html.append("<h2>Certifications</h2>");
            for (JsonNode cert : certifications) {
                html.append("<div class=\"entry\">");
                html.append("<h3>").append(escapeHtml(getTextValue(cert, "name"))).append("</h3>");
                html.append("<p class=\"company\">").append(escapeHtml(getTextValue(cert, "issuer"))).append("</p>");
                html.append("</div>");
            }
            html.append("</section>");
        }

        // Languages
        JsonNode languages = content.get("languages");
        if (languages != null && languages.isArray() && languages.size() > 0) {
            html.append("<section class=\"section\">");
            html.append("<h2>Languages</h2>");
            html.append("<div class=\"skills\">");
            for (int i = 0; i < languages.size(); i++) {
                if (i > 0) html.append(" • ");
                html.append(escapeHtml(getTextValue(languages.get(i), "name")));
                String proficiency = getTextValue(languages.get(i), "proficiency");
                if (!proficiency.isEmpty()) {
                    html.append(" (").append(escapeHtml(proficiency)).append(")");
                }
            }
            html.append("</div>");
            html.append("</section>");
        }

        html.append("</div>"); // .resume
        html.append("</body></html>");

        return html.toString();
    }

    /**
     * Create DOCX document from resume
     */
    private XWPFDocument createDocxDocument(Resume resume) throws Exception {
        JsonNode content = objectMapper.readTree(resume.getContent());
        JsonNode personalInfo = content.get("personalInfo");

        XWPFDocument document = new XWPFDocument();

        // Title - Name
        XWPFParagraph titlePara = document.createParagraph();
        titlePara.setAlignment(ParagraphAlignment.CENTER);
        XWPFRun titleRun = titlePara.createRun();
        titleRun.setText(getTextValue(personalInfo, "firstName") + " " + getTextValue(personalInfo, "lastName"));
        titleRun.setBold(true);
        titleRun.setFontSize(24);

        // Contact Info
        XWPFParagraph contactPara = document.createParagraph();
        contactPara.setAlignment(ParagraphAlignment.CENTER);
        StringBuilder contactText = new StringBuilder();
        appendContactInfo(contactText, personalInfo, "email");
        appendContactInfo(contactText, personalInfo, "phone");
        appendContactInfo(contactText, personalInfo, "location");
        XWPFRun contactRun = contactPara.createRun();
        contactRun.setText(contactText.toString());
        contactRun.setFontSize(10);

        // Summary
        String summary = getTextValue(personalInfo, "summary");
        if (!summary.isEmpty()) {
            addSectionHeader(document, "Professional Summary");
            XWPFParagraph summaryPara = document.createParagraph();
            summaryPara.createRun().setText(summary);
        }

        // Work Experience
        JsonNode workExperience = content.get("workExperience");
        if (workExperience != null && workExperience.isArray() && workExperience.size() > 0) {
            addSectionHeader(document, "Work Experience");
            for (JsonNode exp : workExperience) {
                XWPFParagraph jobPara = document.createParagraph();
                XWPFRun jobRun = jobPara.createRun();
                jobRun.setText(getTextValue(exp, "jobTitle") + " - " + getTextValue(exp, "companyName"));
                jobRun.setBold(true);

                XWPFParagraph datePara = document.createParagraph();
                datePara.createRun().setText(formatDateRange(exp));

                String description = getTextValue(exp, "description");
                if (!description.isEmpty()) {
                    // Strip HTML tags for plain text
                    String plainText = description.replaceAll("<[^>]*>", "").replaceAll("&nbsp;", " ");
                    XWPFParagraph descPara = document.createParagraph();
                    descPara.createRun().setText(plainText);
                }
            }
        }

        // Education
        JsonNode education = content.get("education");
        if (education != null && education.isArray() && education.size() > 0) {
            addSectionHeader(document, "Education");
            for (JsonNode edu : education) {
                XWPFParagraph eduPara = document.createParagraph();
                XWPFRun eduRun = eduPara.createRun();
                String degree = getTextValue(edu, "degree");
                String field = getTextValue(edu, "fieldOfStudy");
                eduRun.setText(degree + (field.isEmpty() ? "" : " in " + field));
                eduRun.setBold(true);

                XWPFParagraph instPara = document.createParagraph();
                instPara.createRun().setText(getTextValue(edu, "institution"));
            }
        }

        // Skills
        JsonNode skills = content.get("skills");
        if (skills != null && skills.isArray() && skills.size() > 0) {
            addSectionHeader(document, "Skills");
            XWPFParagraph skillsPara = document.createParagraph();
            StringBuilder skillsText = new StringBuilder();
            for (int i = 0; i < skills.size(); i++) {
                if (i > 0) skillsText.append(", ");
                skillsText.append(getTextValue(skills.get(i), "name"));
            }
            skillsPara.createRun().setText(skillsText.toString());
        }

        return document;
    }

    private void addSectionHeader(XWPFDocument document, String title) {
        XWPFParagraph headerPara = document.createParagraph();
        headerPara.setSpacingBefore(200);
        XWPFRun headerRun = headerPara.createRun();
        headerRun.setText(title);
        headerRun.setBold(true);
        headerRun.setFontSize(14);
        headerRun.setUnderline(UnderlinePatterns.SINGLE);
    }

    private String getTextValue(JsonNode node, String field) {
        if (node == null || !node.has(field) || node.get(field).isNull()) {
            return "";
        }
        return node.get(field).asText("");
    }

    private void appendIfPresent(StringBuilder html, JsonNode node, String field) {
        String value = getTextValue(node, field);
        if (!value.isEmpty()) {
            html.append("<span>").append(escapeHtml(value)).append("</span> ");
        }
    }

    private void appendContactInfo(StringBuilder sb, JsonNode node, String field) {
        String value = getTextValue(node, field);
        if (!value.isEmpty()) {
            if (sb.length() > 0) sb.append(" | ");
            sb.append(value);
        }
    }

    private String formatDateRange(JsonNode node) {
        String start = getTextValue(node, "startDate");
        String end = getTextValue(node, "endDate");
        boolean current = node.has("currentlyWorking") && node.get("currentlyWorking").asBoolean();
        if (current && node.has("currentlyStudying")) {
            current = node.get("currentlyStudying").asBoolean();
        }

        if (start.isEmpty()) return "";
        String result = formatDate(start) + " - ";
        result += current ? "Present" : (end.isEmpty() ? "" : formatDate(end));
        return result;
    }

    private String formatDate(String isoDate) {
        if (isoDate == null || isoDate.isEmpty()) return "";
        try {
            String[] parts = isoDate.split("-");
            if (parts.length >= 2) {
                String[] months = {"Jan", "Feb", "Mar", "Apr", "May", "Jun",
                                   "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"};
                int monthIndex = Integer.parseInt(parts[1]) - 1;
                return months[monthIndex] + " " + parts[0];
            }
        } catch (Exception e) {
            // Return as-is if parsing fails
        }
        return isoDate;
    }

    private String escapeHtml(String text) {
        if (text == null) return "";
        return text.replace("&", "&amp;")
                   .replace("<", "&lt;")
                   .replace(">", "&gt;")
                   .replace("\"", "&quot;");
    }

    private String getStyles(String templateId) {
        // Base styles that work across templates
        return """
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: Arial, Helvetica, sans-serif; font-size: 11pt; line-height: 1.5; color: #333; }
            .resume { max-width: 210mm; padding: 20mm; }
            .header { text-align: center; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 2px solid #1a365d; }
            .header h1 { font-size: 24pt; color: #1a365d; margin-bottom: 10px; }
            .contact { font-size: 10pt; color: #555; }
            .contact span { margin: 0 8px; }
            .section { margin-bottom: 20px; }
            .section h2 { font-size: 12pt; color: #1a365d; text-transform: uppercase; border-bottom: 1px solid #1a365d; padding-bottom: 5px; margin-bottom: 10px; }
            .entry { margin-bottom: 15px; }
            .entry-header { display: flex; justify-content: space-between; align-items: baseline; }
            .entry h3 { font-size: 11pt; color: #222; }
            .date { font-size: 10pt; color: #666; }
            .company { font-size: 10pt; color: #555; font-style: italic; margin-bottom: 5px; }
            .description { font-size: 10pt; }
            .description ul { margin-left: 20px; }
            .skills { font-size: 10pt; }
            .tech { font-size: 9pt; color: #666; }
            """;
    }
}
