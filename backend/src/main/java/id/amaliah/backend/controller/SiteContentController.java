package id.amaliah.backend.controller;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import id.amaliah.backend.model.SiteSetting;
import id.amaliah.backend.repository.SiteSettingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class SiteContentController {

    private static final String HERO_SLIDES_KEY = "landing.heroSlides";
    private static final String IMPACT_SLIDES_KEY = "landing.impactSlides";

    private final SiteSettingRepository siteSettingRepository;
    private final ObjectMapper objectMapper;

    private static final List<Map<String, String>> DEFAULT_HERO_SLIDES = List.of(
            Map.of(
                    "src", "/images/santri-hero.jpg",
                    "alt", "Santri Tahfidz Qur'an Amaliah",
                    "caption", "Santri Tahfidz Qur'an Amaliah"
            ),
            Map.of(
                    "src", "https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=1000&q=80",
                    "alt", "Pembinaan Karakter dan Akhlak Santri",
                    "caption", "Pembinaan Karakter & Akhlak"
            ),
            Map.of(
                    "src", "https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&w=1000&q=80",
                    "alt", "Pendidikan Al-Qur'an Terpadu",
                    "caption", "Pendidikan Al-Qur'an Terpadu"
            )
    );

    private static final List<Map<String, String>> DEFAULT_IMPACT_SLIDES = List.of(
            Map.of(
                    "src", "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1000&q=80",
                    "alt", "Penyaluran Pendidikan & Santunan Anak Yatim Dhuafa",
                    "caption", "Pendidikan & Santunan Yatim Dhuafa"
            ),
            Map.of(
                    "src", "https://images.unsplash.com/photo-1593113565214-80afcb4dd16c?auto=format&fit=crop&w=1000&q=80",
                    "alt", "Program Pemberdayaan Sosial & Bantuan Pangan",
                    "caption", "Bantuan Pangan & Sosial"
            ),
            Map.of(
                    "src", "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?auto=format&fit=crop&w=1000&q=80",
                    "alt", "Aksi Peduli & Kemandirian Umat",
                    "caption", "Aksi Peduli & Kemandirian Umat"
            )
    );

    @GetMapping("/api/v1/site-content")
    public ResponseEntity<Map<String, Object>> getSiteContent() {
        List<Map<String, String>> heroSlides = readSlides(HERO_SLIDES_KEY, DEFAULT_HERO_SLIDES);
        List<Map<String, String>> impactSlides = readSlides(IMPACT_SLIDES_KEY, DEFAULT_IMPACT_SLIDES);
        return ResponseEntity.ok(Map.of(
                "heroSlides", heroSlides,
                "impactSlides", impactSlides
        ));
    }

    @PutMapping("/api/v1/admin/site-content")
    public ResponseEntity<Map<String, Object>> updateSiteContent(@RequestBody Map<String, Object> body) {
        if (body.containsKey("heroSlides")) {
            saveSlides(HERO_SLIDES_KEY, body.get("heroSlides"));
        }
        if (body.containsKey("impactSlides")) {
            saveSlides(IMPACT_SLIDES_KEY, body.get("impactSlides"));
        }
        return getSiteContent();
    }

    private List<Map<String, String>> readSlides(String key, List<Map<String, String>> fallback) {
        return siteSettingRepository.findById(key)
                .map(setting -> {
                    try {
                        List<Map<String, String>> parsed = objectMapper.readValue(
                                setting.getSettingValue(),
                                new TypeReference<List<Map<String, String>>>() {}
                        );
                        return (parsed == null || parsed.isEmpty()) ? fallback : parsed;
                    } catch (Exception e) {
                        return fallback;
                    }
                })
                .orElse(fallback);
    }

    private void saveSlides(String key, Object slidesObj) {
        try {
            String json = objectMapper.writeValueAsString(slidesObj);
            SiteSetting setting = new SiteSetting(key, json, LocalDateTime.now());
            siteSettingRepository.save(setting);
        } catch (Exception e) {
            throw new IllegalArgumentException("Format data foto section tidak valid");
        }
    }
}
