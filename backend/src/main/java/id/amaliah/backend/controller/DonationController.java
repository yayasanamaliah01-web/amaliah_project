package id.amaliah.backend.controller;

import id.amaliah.backend.dto.DonationDto;
import id.amaliah.backend.service.DonationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/donations")
@RequiredArgsConstructor
public class DonationController {

    private final DonationService donationService;

    @PostMapping
    public ResponseEntity<DonationDto.DonationResponse> createDonation(@Valid @RequestBody DonationDto.CreateDonationRequest request) {
        return ResponseEntity.ok(donationService.createDonation(request));
    }

    @PostMapping("/{transactionId}/manual-proof")
    public ResponseEntity<DonationDto.DonationResponse> submitManualProof(
            @PathVariable String transactionId,
            @Valid @RequestBody DonationDto.ManualProofRequest request) {
        return ResponseEntity.ok(donationService.submitManualProof(transactionId, request));
    }

    @GetMapping("/admin/list")
    public ResponseEntity<List<DonationDto.DonationResponse>> getAllForAdmin(
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(donationService.getAllDonationsForAdmin(status));
    }

    @PutMapping("/{transactionId}/verify")
    public ResponseEntity<DonationDto.DonationResponse> verifyManualDonation(
            @PathVariable String transactionId,
            @Valid @RequestBody DonationDto.VerifyDonationRequest request,
            Authentication authentication) {
        String adminEmail = authentication != null ? authentication.getName() : "admin@amaliah.id";
        return ResponseEntity.ok(donationService.verifyManualDonation(transactionId, request, adminEmail));
    }

    @GetMapping("/{transactionId}")
    public ResponseEntity<DonationDto.DonationResponse> getDonation(@PathVariable String transactionId) {
        return ResponseEntity.ok(donationService.getDonation(transactionId));
    }

    @GetMapping("/campaign/{campaignId}")
    public ResponseEntity<List<DonationDto.DonationResponse>> getCampaignDonations(@PathVariable Long campaignId) {
        return ResponseEntity.ok(donationService.getCampaignDonations(campaignId));
    }

    @GetMapping("/recent")
    public ResponseEntity<List<DonationDto.DonationResponse>> getRecentDonations() {
        return ResponseEntity.ok(donationService.getRecentSuccessfulDonations());
    }
}
