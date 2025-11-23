package com.resumemaker.repository;

import com.resumemaker.entity.Resume;
import com.resumemaker.entity.ResumeVersion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ResumeVersionRepository extends JpaRepository<ResumeVersion, UUID> {

    List<ResumeVersion> findByResumeOrderByVersionNumberDesc(Resume resume);

    Optional<ResumeVersion> findByResumeAndVersionNumber(Resume resume, Integer versionNumber);

    @Query("SELECT COALESCE(MAX(rv.versionNumber), 0) FROM ResumeVersion rv WHERE rv.resume = :resume")
    Integer findMaxVersionNumberByResume(@Param("resume") Resume resume);

    void deleteByResume(Resume resume);
}
