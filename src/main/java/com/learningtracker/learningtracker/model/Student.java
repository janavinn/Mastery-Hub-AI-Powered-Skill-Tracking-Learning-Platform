package com.learningtracker.learningtracker.model;

import jakarta.persistence.*;
import jakarta.persistence.CascadeType;
import jakarta.persistence.OneToMany;
import java.util.ArrayList;
import java.util.List;

@Entity
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToMany(cascade = CascadeType.ALL)
    private List<Skill> skills = new ArrayList<>();

    @OneToMany(cascade = CascadeType.ALL)
    private List<Course> courses = new ArrayList<>();

    private String name;
    private String email;

    public Student() {}

    public Student(String name, String email) {
        this.name = name;
        this.email = email;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public List<Skill> getSkills() { return skills; }
    public List<Course> getCourses() { return courses; }
    public void setName(String name) { this.name = name; }
    public void setEmail(String email) { this.email = email; }


}