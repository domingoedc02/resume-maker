package com.resumemaker.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.resumemaker.dto.resume.ResumeResponse;
import com.resumemaker.entity.PaperSize;
import com.resumemaker.entity.Resume;
import com.resumemaker.entity.User;
import com.resumemaker.exception.BadRequestException;
import com.resumemaker.repository.ResumeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
@Slf4j
public class ImportService {

    private final ResumeRepository resumeRepository;
    private final UserService userService;
    private final ObjectMapper objectMapper;

    // Common section headers to detect
    private static final List<String> EXPERIENCE_HEADERS = List.of(
        "experience", "work experience", "professional experience", "employment history",
        "work history", "career history"
    );
    private static final List<String> EDUCATION_HEADERS = List.of(
        "education", "academic background", "academic history", "qualifications"
    );
    private static final List<String> SKILLS_HEADERS = List.of(
        "skills", "technical skills", "core competencies", "competencies", "expertise",
        "areas of expertise", "proficiencies"
    );
    private static final List<String> SUMMARY_HEADERS = List.of(
        "summary", "professional summary", "profile", "objective", "career objective",
        "about me", "about"
    );
    private static final List<String> PROJECTS_HEADERS = List.of(
        "projects", "key projects", "notable projects", "personal projects"
    );
    private static final List<String> CERTIFICATIONS_HEADERS = List.of(
        "certifications", "certificates", "licenses", "credentials"
    );
    private static final List<String> LANGUAGES_HEADERS = List.of(
        "languages", "language skills"
    );

    @Transactional
    public ResumeResponse importFromPdf(MultipartFile file, String resumeName) {
        User user = userService.getCurrentUser();

        if (file.isEmpty()) {
            throw new BadRequestException("Please select a PDF file to upload");
        }

        String contentType = file.getContentType();
        if (contentType == null || !contentType.equals("application/pdf")) {
            throw new BadRequestException("Only PDF files are supported");
        }

        try {
            // Extract text from PDF
            String extractedText = extractTextFromPdf(file);
            log.debug("Extracted text length: {}", extractedText.length());

            // Parse the extracted text into resume content
            String content = parseResumeContent(extractedText);

            // Create the resume
            String name = resumeName != null && !resumeName.isBlank()
                ? resumeName
                : file.getOriginalFilename() != null
                    ? file.getOriginalFilename().replace(".pdf", "")
                    : "Imported Resume";

            Resume resume = Resume.builder()
                    .name(name)
                    .templateId("modern-pro")
                    .paperSize(PaperSize.A4)
                    .content(content)
                    .sectionOrder("[\"personalInfo\",\"summary\",\"workExperience\",\"education\",\"skills\",\"projects\",\"certifications\",\"languages\",\"references\"]")
                    .hiddenSections("[]")
                    .isComplete(false)
                    .currentStep(0)
                    .user(user)
                    .build();

            resume = resumeRepository.save(resume);
            log.info("Resume imported from PDF: {} by user: {}", resume.getId(), user.getEmail());

            return ResumeResponse.fromEntity(resume);
        } catch (IOException e) {
            log.error("Failed to parse PDF file", e);
            throw new BadRequestException("Failed to parse PDF file: " + e.getMessage());
        }
    }

    private String extractTextFromPdf(MultipartFile file) throws IOException {
        try (PDDocument document = Loader.loadPDF(file.getBytes())) {
            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true);
            return stripper.getText(document);
        }
    }

    private String parseResumeContent(String text) {
        ObjectNode root = objectMapper.createObjectNode();

        // Parse personal info (usually at the top)
        ObjectNode personalInfo = parsePersonalInfo(text);
        root.set("personalInfo", personalInfo);

        // Parse sections
        root.set("workExperience", parseWorkExperience(text));
        root.set("education", parseEducation(text));
        root.set("skills", parseSkills(text));
        root.set("projects", parseProjects(text));
        root.set("certifications", parseCertifications(text));
        root.set("languages", parseLanguages(text));
        root.set("references", objectMapper.createArrayNode());
        root.set("customSections", objectMapper.createArrayNode());
        root.put("skillDisplayType", "simple");

        try {
            return objectMapper.writeValueAsString(root);
        } catch (Exception e) {
            throw new BadRequestException("Failed to generate resume content");
        }
    }

    private ObjectNode parsePersonalInfo(String text) {
        ObjectNode info = objectMapper.createObjectNode();
        String[] lines = text.split("\n");

        // First non-empty line is usually the name
        String name = "";
        for (String line : lines) {
            String trimmed = line.trim();
            if (!trimmed.isEmpty() && !isLikelyHeader(trimmed)) {
                name = trimmed;
                break;
            }
        }

        // Try to split name into first and last
        String[] nameParts = name.split("\\s+", 2);
        info.put("firstName", nameParts.length > 0 ? nameParts[0] : "");
        info.put("lastName", nameParts.length > 1 ? nameParts[1] : "");

        // Extract email
        Pattern emailPattern = Pattern.compile("[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}");
        Matcher emailMatcher = emailPattern.matcher(text);
        info.put("email", emailMatcher.find() ? emailMatcher.group() : "");

        // Extract phone
        Pattern phonePattern = Pattern.compile("(?:\\+?\\d{1,3}[-.]?)?\\(?\\d{3}\\)?[-.]?\\d{3}[-.]?\\d{4}");
        Matcher phoneMatcher = phonePattern.matcher(text);
        info.put("phone", phoneMatcher.find() ? phoneMatcher.group() : "");

        // Extract LinkedIn
        Pattern linkedInPattern = Pattern.compile("linkedin\\.com/in/[a-zA-Z0-9-]+", Pattern.CASE_INSENSITIVE);
        Matcher linkedInMatcher = linkedInPattern.matcher(text);
        info.put("linkedIn", linkedInMatcher.find() ? "https://" + linkedInMatcher.group() : "");

        // Extract website
        Pattern websitePattern = Pattern.compile("(?:https?://)?(?:www\\.)?[a-zA-Z0-9-]+\\.[a-zA-Z]{2,}(?:/[^\\s]*)?");
        Matcher websiteMatcher = websitePattern.matcher(text);
        String website = "";
        while (websiteMatcher.find()) {
            String match = websiteMatcher.group();
            if (!match.contains("linkedin") && !match.contains("@")) {
                website = match.startsWith("http") ? match : "https://" + match;
                break;
            }
        }
        info.put("website", website);

        // Extract summary
        String summary = extractSection(text, SUMMARY_HEADERS);
        info.put("summary", summary);

        info.put("location", ""); // Hard to extract reliably

        return info;
    }

    private ArrayNode parseWorkExperience(String text) {
        ArrayNode experiences = objectMapper.createArrayNode();
        String section = extractSection(text, EXPERIENCE_HEADERS);

        if (!section.isEmpty()) {
            // Simple parsing: split by date patterns or bullet points
            String[] entries = section.split("(?=\\d{4}|•|\\n\\n)");
            for (String entry : entries) {
                String trimmed = entry.trim();
                if (trimmed.length() > 20) { // Minimum reasonable entry length
                    ObjectNode exp = objectMapper.createObjectNode();
                    exp.put("id", UUID.randomUUID().toString());

                    // Try to extract job title (usually first line)
                    String[] lines = trimmed.split("\n");
                    exp.put("jobTitle", lines.length > 0 ? lines[0].trim() : "");
                    exp.put("companyName", lines.length > 1 ? lines[1].trim() : "");
                    exp.put("location", "");
                    exp.put("startDate", "");
                    exp.put("endDate", "");
                    exp.put("currentlyWorking", false);
                    exp.put("description", trimmed);

                    experiences.add(exp);
                    if (experiences.size() >= 5) break; // Limit entries
                }
            }
        }

        return experiences;
    }

    private ArrayNode parseEducation(String text) {
        ArrayNode education = objectMapper.createArrayNode();
        String section = extractSection(text, EDUCATION_HEADERS);

        if (!section.isEmpty()) {
            String[] entries = section.split("(?=\\d{4}|•|\\n\\n)");
            for (String entry : entries) {
                String trimmed = entry.trim();
                if (trimmed.length() > 10) {
                    ObjectNode edu = objectMapper.createObjectNode();
                    edu.put("id", UUID.randomUUID().toString());

                    String[] lines = trimmed.split("\n");
                    edu.put("degree", lines.length > 0 ? lines[0].trim() : "");
                    edu.put("institution", lines.length > 1 ? lines[1].trim() : "");
                    edu.put("fieldOfStudy", "");
                    edu.put("location", "");
                    edu.put("startDate", "");
                    edu.put("endDate", "");
                    edu.put("currentlyStudying", false);
                    edu.put("description", "");

                    education.add(edu);
                    if (education.size() >= 3) break;
                }
            }
        }

        return education;
    }

    private ArrayNode parseSkills(String text) {
        ArrayNode skills = objectMapper.createArrayNode();
        String section = extractSection(text, SKILLS_HEADERS);

        if (!section.isEmpty()) {
            // Split by common separators
            String[] skillList = section.split("[,•|\\n]+");
            for (String skill : skillList) {
                String trimmed = skill.trim();
                if (trimmed.length() > 1 && trimmed.length() < 50 && !isLikelyHeader(trimmed)) {
                    ObjectNode skillNode = objectMapper.createObjectNode();
                    skillNode.put("id", UUID.randomUUID().toString());
                    skillNode.put("name", trimmed);
                    skillNode.putNull("category");
                    skillNode.putNull("proficiency");
                    skills.add(skillNode);

                    if (skills.size() >= 20) break;
                }
            }
        }

        return skills;
    }

    private ArrayNode parseProjects(String text) {
        ArrayNode projects = objectMapper.createArrayNode();
        String section = extractSection(text, PROJECTS_HEADERS);

        if (!section.isEmpty()) {
            String[] entries = section.split("(?=•|\\n\\n)");
            for (String entry : entries) {
                String trimmed = entry.trim();
                if (trimmed.length() > 15) {
                    ObjectNode project = objectMapper.createObjectNode();
                    project.put("id", UUID.randomUUID().toString());

                    String[] lines = trimmed.split("\n");
                    project.put("name", lines.length > 0 ? lines[0].trim() : "");
                    project.put("description", trimmed);
                    project.putNull("url");
                    project.putNull("startDate");
                    project.putNull("endDate");
                    project.set("technologies", objectMapper.createArrayNode());

                    projects.add(project);
                    if (projects.size() >= 5) break;
                }
            }
        }

        return projects;
    }

    private ArrayNode parseCertifications(String text) {
        ArrayNode certifications = objectMapper.createArrayNode();
        String section = extractSection(text, CERTIFICATIONS_HEADERS);

        if (!section.isEmpty()) {
            String[] entries = section.split("[•\\n]+");
            for (String entry : entries) {
                String trimmed = entry.trim();
                if (trimmed.length() > 5 && !isLikelyHeader(trimmed)) {
                    ObjectNode cert = objectMapper.createObjectNode();
                    cert.put("id", UUID.randomUUID().toString());
                    cert.put("name", trimmed);
                    cert.put("issuer", "");
                    cert.putNull("issueDate");
                    cert.putNull("expiryDate");
                    cert.putNull("credentialId");
                    cert.putNull("credentialUrl");

                    certifications.add(cert);
                    if (certifications.size() >= 10) break;
                }
            }
        }

        return certifications;
    }

    private ArrayNode parseLanguages(String text) {
        ArrayNode languages = objectMapper.createArrayNode();
        String section = extractSection(text, LANGUAGES_HEADERS);

        if (!section.isEmpty()) {
            String[] entries = section.split("[,•\\n]+");
            for (String entry : entries) {
                String trimmed = entry.trim();
                if (trimmed.length() > 2 && trimmed.length() < 30 && !isLikelyHeader(trimmed)) {
                    ObjectNode lang = objectMapper.createObjectNode();
                    lang.put("id", UUID.randomUUID().toString());
                    lang.put("name", trimmed);
                    lang.put("proficiency", "professional");

                    languages.add(lang);
                    if (languages.size() >= 5) break;
                }
            }
        }

        return languages;
    }

    private String extractSection(String text, List<String> headers) {
        String lowerText = text.toLowerCase();

        for (String header : headers) {
            int startIndex = lowerText.indexOf(header);
            if (startIndex != -1) {
                // Find where this section ends (at the next section header)
                int endIndex = text.length();
                List<String> allHeaders = new ArrayList<>();
                allHeaders.addAll(EXPERIENCE_HEADERS);
                allHeaders.addAll(EDUCATION_HEADERS);
                allHeaders.addAll(SKILLS_HEADERS);
                allHeaders.addAll(SUMMARY_HEADERS);
                allHeaders.addAll(PROJECTS_HEADERS);
                allHeaders.addAll(CERTIFICATIONS_HEADERS);
                allHeaders.addAll(LANGUAGES_HEADERS);

                for (String otherHeader : allHeaders) {
                    if (!headers.contains(otherHeader)) {
                        int idx = lowerText.indexOf(otherHeader, startIndex + header.length());
                        if (idx != -1 && idx < endIndex) {
                            endIndex = idx;
                        }
                    }
                }

                String content = text.substring(startIndex + header.length(), endIndex).trim();
                // Remove the header line itself
                if (content.startsWith(":")) {
                    content = content.substring(1).trim();
                }
                return content;
            }
        }

        return "";
    }

    private boolean isLikelyHeader(String text) {
        String lower = text.toLowerCase();
        List<String> allHeaders = new ArrayList<>();
        allHeaders.addAll(EXPERIENCE_HEADERS);
        allHeaders.addAll(EDUCATION_HEADERS);
        allHeaders.addAll(SKILLS_HEADERS);
        allHeaders.addAll(SUMMARY_HEADERS);
        allHeaders.addAll(PROJECTS_HEADERS);
        allHeaders.addAll(CERTIFICATIONS_HEADERS);
        allHeaders.addAll(LANGUAGES_HEADERS);

        for (String header : allHeaders) {
            if (lower.contains(header)) {
                return true;
            }
        }
        return false;
    }
}
