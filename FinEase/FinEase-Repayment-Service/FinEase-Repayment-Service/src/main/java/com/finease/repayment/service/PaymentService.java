package com.finease.repayment.service;

import com.finease.repayment.dto.DtoMapper;
import com.finease.repayment.dto.PaymentResponse;
import com.finease.repayment.repository.PaymentRepository;
import com.finease.repayment.security.CurrentUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class PaymentService {
    private final PaymentRepository paymentRepository;
    private final CurrentUser currentUser;

    public PaymentService(PaymentRepository paymentRepository, CurrentUser currentUser) {
        this.paymentRepository = paymentRepository;
        this.currentUser = currentUser;
    }

    public List<PaymentResponse> myPayments() {
        return paymentRepository.findByCustomerIdOrderByIdDesc(currentUser.get().id())
                .stream().map(DtoMapper::toPayment).toList();
    }
}
