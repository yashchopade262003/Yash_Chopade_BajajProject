package com.finease.userloan.config;

import com.finease.userloan.entity.LoanProduct;
import com.finease.userloan.entity.Role;
import com.finease.userloan.entity.User;
import com.finease.userloan.repository.LoanProductRepository;
import com.finease.userloan.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class DataSeeder implements CommandLineRunner {
    private final UserRepository userRepository;
    private final LoanProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository, LoanProductRepository productRepository,
                      PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (!userRepository.existsByEmail("admin@finease.com")) {
            User admin = new User();
            admin.setFullName("FinEase Admin");
            admin.setEmail("admin@finease.com");
            admin.setPassword(passwordEncoder.encode("Admin@123"));
            admin.setPhone("9999999999");
            admin.setRole(Role.ADMIN);
            userRepository.save(admin);
        }
        if (productRepository.count() == 0) {
            seed("Home Loan", "HOME", "Buy or build your dream home with long tenures and low rates.", 500000, 20000000, 60, 360, "8.50");
            seed("Personal Loan", "PERSONAL", "Quick unsecured funds for weddings, travel or emergencies.", 50000, 2000000, 12, 60, "11.50");
            seed("Car Loan", "CAR", "Drive home a new or used car with flexible EMIs.", 100000, 3000000, 12, 84, "9.25");
            seed("Education Loan", "EDUCATION", "Fund higher education in India or abroad.", 100000, 5000000, 12, 120, "9.50");
            seed("Business Loan", "BUSINESS", "Working capital and expansion funding for your business.", 200000, 10000000, 12, 96, "12.00");
        }
    }

    private void seed(String name, String type, String desc, long min, long max, int minT, int maxT, String rate) {
        LoanProduct p = new LoanProduct();
        p.setName(name);
        p.setLoanType(type);
        p.setDescription(desc);
        p.setMinAmount(BigDecimal.valueOf(min));
        p.setMaxAmount(BigDecimal.valueOf(max));
        p.setMinTenure(minT);
        p.setMaxTenure(maxT);
        p.setInterestRate(new BigDecimal(rate));
        p.setActive(true);
        productRepository.save(p);
    }
}
