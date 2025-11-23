package com.resumemaker.repository;

import com.resumemaker.entity.Resume;
import com.resumemaker.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ResumeRepository extends JpaRepository<Resume, UUID> {

    List<Resume> findByUserOrderByUpdatedAtDesc(User user);

    @Query("SELECT DISTINCT r FROM Resume r LEFT JOIN FETCH r.tags LEFT JOIN FETCH r.folder WHERE r.user = :user ORDER BY r.updatedAt DESC")
    List<Resume> findByUserWithTagsAndFolderOrderByUpdatedAtDesc(@Param("user") User user);

    List<Resume> findByUserAndFolderIdOrderByUpdatedAtDesc(User user, UUID folderId);

    @Query("SELECT DISTINCT r FROM Resume r LEFT JOIN FETCH r.tags LEFT JOIN FETCH r.folder WHERE r.user = :user AND r.folder.id = :folderId ORDER BY r.updatedAt DESC")
    List<Resume> findByUserAndFolderIdWithTagsOrderByUpdatedAtDesc(@Param("user") User user, @Param("folderId") UUID folderId);

    @Query("SELECT DISTINCT r FROM Resume r LEFT JOIN FETCH r.tags JOIN r.tags t WHERE r.user = :user AND t.id = :tagId ORDER BY r.updatedAt DESC")
    List<Resume> findByUserAndTagIdWithTags(@Param("user") User user, @Param("tagId") UUID tagId);

    @Query("SELECT r FROM Resume r JOIN r.tags t WHERE r.user = :user AND t.id = :tagId ORDER BY r.updatedAt DESC")
    List<Resume> findByUserAndTagId(@Param("user") User user, @Param("tagId") UUID tagId);

    Optional<Resume> findByIdAndUser(UUID id, User user);

    Optional<Resume> findByPublicSlug(String publicSlug);

    boolean existsByPublicSlug(String publicSlug);

    @Query("SELECT r FROM Resume r WHERE r.user = :user AND r.isComplete = false ORDER BY r.updatedAt DESC")
    List<Resume> findIncompleteResumesByUser(@Param("user") User user);

    long countByUser(User user);

    @Query("SELECT r FROM Resume r WHERE r.user = :user AND r.folder IS NULL ORDER BY r.updatedAt DESC")
    List<Resume> findByUserAndFolderIsNull(@Param("user") User user);

    @Query("SELECT DISTINCT r FROM Resume r LEFT JOIN FETCH r.tags WHERE r.user = :user AND r.folder IS NULL ORDER BY r.updatedAt DESC")
    List<Resume> findByUserAndFolderIsNullWithTags(@Param("user") User user);
}
