package com.learningtracker.learningtracker.repository;

import com.learningtracker.learningtracker.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CourseRepository extends JpaRepository<Course, Long> {

}