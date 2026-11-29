package id.amaliah.backend.controller;

import id.amaliah.backend.model.Role;
import id.amaliah.backend.repository.ActivityLogRepository;
import id.amaliah.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
public class AdminAuditController {

    private final UserRepository userRepository;
    private final ActivityLogRepository activityLogRepository;

    @GetMapping("/audit")
    public ResponseEntity<Map<String, Object>> getAuditSummary() {
        List<Map<String, Object>> staffAccounts = userRepository.findAll().stream()
                .filter(u -> u.getRole() != null && u.getRole() != Role.DONATUR)
                .map(u -> {
                    Map<String, Object> item = new HashMap<>();
                    item.put("id", u.getId());
                    item.put("name", u.getName());
                    item.put("email", u.getEmail());
                    item.put("role", u.getRole().name());
                    item.put("phone", u.getPhone());
                    item.put("isActive", u.getIsActive());
                    item.put("createdAt", u.getCreatedAt());
                    return item;
                })
                .toList();

        Map<String, Object> result = new HashMap<>();
        result.put("staffAccounts", staffAccounts);
        result.put("activities", activityLogRepository.findTop100ByOrderByTimestampDesc());
        return ResponseEntity.ok(result);
    }
}
