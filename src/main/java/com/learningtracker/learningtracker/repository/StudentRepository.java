package com.learningtracker.learningtracker.repository;

import com.learningtracker.learningtracker.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentRepository extends JpaRepository<Student , Long> {
}
