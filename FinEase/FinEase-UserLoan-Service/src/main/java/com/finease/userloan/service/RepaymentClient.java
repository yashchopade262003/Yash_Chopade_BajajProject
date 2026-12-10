package com.finease.userloan.service;

import com.finease.userloan.dto.CreateLoanRequest;
import com.finease.userloan.dto.LoanCreatedResponse;
import com.finease.userloan.exception.ServiceUnavailableException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/** REST client for the repayment microservice (service-to-service call, secured with an internal API key). */
@Service
public class RepaymentClient {
    private final RestClient restClient;
    private final String apiKey;

    public RepaymentClient(@Value("${services.repayment.url}") String baseUrl,
                           @Value("${internal.api-key}") String apiKey) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(3000);
        factory.setReadTimeout(8000);
        this.restClient = RestClient.builder().baseUrl(baseUrl).requestFactory(factory).build();
        this.apiKey = apiKey;
    }

    /** Creates the loan + EMI schedule. The remote call is idempotent per applicationId. */
    public Long createLoan(CreateLoanRequest request) {
        try {
            LoanCreatedResponse res = restClient.post()
                    .uri("/internal/loans")
                    .header("X-Internal-Key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(request)
                    .retrieve()
                    .body(LoanCreatedResponse.class);
            return res == null ? null : res.id();
        } catch (RestClientException ex) {
            throw new ServiceUnavailableException(
                    "Repayment service is unavailable (start it on port 8082). Application was not approved.");
        }
    }
}
