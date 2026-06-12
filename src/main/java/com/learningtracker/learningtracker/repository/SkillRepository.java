package com.learningtracker.learningtracker.repository;

import com.learningtracker.learningtracker.model.Skill;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SkillRepository extends JpaRepository<Skill, Long> {

}