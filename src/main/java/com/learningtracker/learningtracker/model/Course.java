package com.learningtracker.learningtracker.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
@Entity
public class Course {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String coursename;
    private int courseduration;
    // Default Constructor
    public Course() {

    }
    public Course(String coursename,int courseduration){
        this.coursename= coursename;
        this.courseduration= courseduration;
    }

    public String getCoursename() {
        return coursename;
    }
    public int getCourseduration(){
        return courseduration;
    }
    public Long getId() {
        return id;
    }

    public void setCoursename(String coursename) {
        this.coursename = coursename;
    }

    public void setCourseduration(int courseduration) {
        this.courseduration = courseduration;
    }
}
