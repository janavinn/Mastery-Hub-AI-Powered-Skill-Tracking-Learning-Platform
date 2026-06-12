package com.learningtracker.learningtracker.controller;

import com.learningtracker.learningtracker.model.Skill;
import com.learningtracker.learningtracker.model.Topic;
import com.learningtracker.learningtracker.service.ProgressService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:3000", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS})
@RestController
public class HomeController {

    private final ProgressService progressService;

    public HomeController(ProgressService progressService) {
        this.progressService = progressService;
    }

    @GetMapping("/")
    public String homepage() {
        return "Learning Tracker API Active";
    }

    /**
     * Skill Endpoints
     */
    @GetMapping("/skills")
    public List<Skill> skills() {
        return progressService.getAllSkills();
    }

    @PostMapping("/skills")
    public Skill addSkill(@RequestBody Skill skill) {
        return progressService.addSkill(skill);
    }

    @DeleteMapping("/skills/{id}")
    public ResponseEntity<Void> deleteSkill(@PathVariable Long id) {
        progressService.deleteSkill(id);
        return ResponseEntity.ok().build();
    }

    /**
     * Topic Endpoints
     */
    @GetMapping("/skills/{skillId}/topics")
    public List<Topic> getTopicsBySkill(@PathVariable Long skillId) {
        return progressService.getTopicsBySkill(skillId);
    }

    @PostMapping("/skills/{skillId}/topics")
    public Topic addTopic(@PathVariable Long skillId, @RequestBody Topic topic) {
        return progressService.addTopicToSkill(skillId, topic);
    }

    @PutMapping("/topics/{topicId}/complete")
    public ResponseEntity<Topic> completeTopic(@PathVariable Long topicId) {
        try {
            Topic completed = progressService.completeTopic(topicId);
            return ResponseEntity.ok(completed);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
}
