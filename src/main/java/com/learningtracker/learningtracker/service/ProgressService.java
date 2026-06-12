package com.learningtracker.learningtracker.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.learningtracker.learningtracker.model.Skill;
import com.learningtracker.learningtracker.model.Topic;
import com.learningtracker.learningtracker.model.Question;
import com.learningtracker.learningtracker.model.User;
import com.learningtracker.learningtracker.repository.SkillRepository;
import com.learningtracker.learningtracker.repository.TopicRepository;
import com.learningtracker.learningtracker.repository.UserRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class ProgressService {

    private final SkillRepository skillRepository;
    private final TopicRepository topicRepository;
    private final UserRepository userRepository;
    private final GeminiService geminiService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public ProgressService(SkillRepository skillRepository, TopicRepository topicRepository, UserRepository userRepository, GeminiService geminiService) {
        this.skillRepository = skillRepository;
        this.topicRepository = topicRepository;
        this.userRepository = userRepository;
        this.geminiService = geminiService;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
    }

    public List<Skill> getAllSkills() {
        return skillRepository.findAll();
    }

    @Transactional
    public Skill addSkill(Skill skill) {
        Skill savedSkill = skillRepository.saveAndFlush(skill);
        generateAiRoadmap(savedSkill);
        return savedSkill;
    }

    private void generateAiRoadmap(Skill skill) {
        String prompt = String.format(
            "Generate a professional learning roadmap for the skill: '%s'. " +
            "Return ONLY a JSON array of objects. Do not include markdown formatting like ```json. " +
            "Each object must have: 'title' (topic name), 'description' (summary), " +
            "and 'questions' (array of 3 objects with 'text', 'optionA', 'optionB', 'optionC', 'optionD', 'correctOption'). " +
            "Provide 8 topics from beginner to advanced.", skill.getName()
        );

        String aiResponse = geminiService.getAiResponse(prompt);
        if (aiResponse == null) {
            System.err.println("AI Response was null for skill: " + skill.getName());
            return;
        }

        try {
            // Robust cleaning of AI response
            String json = aiResponse.trim();
            if (json.contains("```")) {
                json = json.substring(json.indexOf("["), json.lastIndexOf("]") + 1);
            }
            
            JsonNode nodes = objectMapper.readTree(json);

            int dayCounter = 1;
            for (JsonNode node : nodes) {
                Topic topic = new Topic();
                topic.setTitle(node.get("title").asText());
                topic.setDescription(node.get("description").asText());
                topic.setSkill(skill);
                topic.setTargetDate(LocalDate.now().plusDays(dayCounter++));
                
                JsonNode questionsNode = node.get("questions");
                if (questionsNode != null && questionsNode.isArray()) {
                    for (JsonNode qNode : questionsNode) {
                        Question q = new Question();
                        q.setText(qNode.get("text").asText());
                        q.setOptionA(qNode.get("optionA").asText());
                        q.setOptionB(qNode.get("optionB").asText());
                        q.setOptionC(qNode.get("optionC").asText());
                        q.setOptionD(qNode.get("optionD").asText());
                        q.setCorrectOption(qNode.get("correctOption").asText());
                        q.setTopic(topic);
                        topic.getQuestions().add(q);
                    }
                }
                topicRepository.save(topic);
            }
        } catch (Exception e) {
            System.err.println("Failed to parse AI JSON response: " + e.getMessage());
            e.printStackTrace();
        }
    }

    @Transactional
    public Topic completeTopic(Long topicId) {
        Topic topic = topicRepository.findById(topicId).orElseThrow(() -> new RuntimeException("Topic not found"));
        User user = getCurrentUser();
        topic.setCompleted(true);
        topic.setCompletedDate(LocalDate.now());
        
        if (!topic.getCompletedDate().isAfter(topic.getTargetDate())) {
            user.setPoints(user.getPoints() + 50);
        } else {
            user.setPoints(Math.max(0, user.getPoints() - 20));
        }

        user.setStreak(user.getStreak() + 1);
        user.setLastActivityDate(LocalDate.now());

        userRepository.save(user);
        topicRepository.save(topic);
        updateSkillPercentage(topic.getSkill().getId());
        return topic;
    }

    private void updateSkillPercentage(Long skillId) {
        List<Topic> topics = topicRepository.findBySkillId(skillId);
        if (topics.isEmpty()) return;
        long completedCount = topics.stream().filter(Topic::isCompleted).count();
        int percentage = (int) ((completedCount * 100) / topics.size());
        Skill skill = skillRepository.findById(skillId).get();
        skill.setPercentage(percentage);
        skillRepository.save(skill);
    }

    public void deleteSkill(Long id) {
        topicRepository.deleteAll(topicRepository.findBySkillId(id));
        skillRepository.deleteById(id);
    }

    public List<Topic> getTopicsBySkill(Long skillId) {
        return topicRepository.findBySkillId(skillId);
    }

    @Transactional
    public Topic addTopicToSkill(Long skillId, Topic topic) {
        Skill skill = skillRepository.findById(skillId).orElseThrow(() -> new RuntimeException("Skill not found"));
        topic.setSkill(skill);
        return topicRepository.save(topic);
    }
}
