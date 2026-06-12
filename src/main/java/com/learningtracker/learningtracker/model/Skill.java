package com.learningtracker.learningtracker.model;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
@Entity
public class Skill {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    private int percentage;

    // Default Constructor
    public Skill() {

    }

    // Parameterized Constructor
    public Skill(String name, int percentage) {
        this.name = name;
        this.percentage = percentage;
    }

    // Getter for name
    public String getName() {
        return name;
    }

    // Getter for percentage
    public int getPercentage() {
        return percentage;
    }

    public Long getId() {
        return id;
    }

    // Setter for name
    public void setName(String name) {
        this.name = name;
    }

    // Setter for percentage
    public void setPercentage(int percentage) {
        this.percentage = percentage;
    }
}