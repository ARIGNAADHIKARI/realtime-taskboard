package com.taskboard.config;

import com.taskboard.model.User;
import com.taskboard.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            log.info("Seeding users...");
            User alice = User.builder().name("Alice").email("alice@example.com").build();
            User bob = User.builder().name("Bob").email("bob@example.com").build();
            User charlie = User.builder().name("Charlie").email("charlie@example.com").build();
            userRepository.saveAll(List.of(alice, bob, charlie));
            log.info("Users seeded.");
        }
    }
}
