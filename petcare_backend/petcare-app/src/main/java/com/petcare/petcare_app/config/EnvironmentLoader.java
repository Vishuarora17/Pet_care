package com.petcare.petcare_app.config;

import org.springframework.context.ApplicationContextInitializer;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.core.env.MapPropertySource;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileReader;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

/**
 * Loads environment variables from .env file at startup (before context initialization).
 * Properties in .env will override or provide defaults for Spring properties.
 * Format: KEY=VALUE (no quotes needed, # for comments)
 */
public class EnvironmentLoader implements ApplicationContextInitializer<ConfigurableApplicationContext> {

    @Override
    public void initialize(ConfigurableApplicationContext applicationContext) {
        Map<String, Object> envVars = loadDotEnvFile();
        
        if (!envVars.isEmpty()) {
            applicationContext.getEnvironment().getPropertySources()
                    .addFirst(new MapPropertySource("dotenv", envVars));
        }
    }

    private Map<String, Object> loadDotEnvFile() {
        Map<String, Object> envVars = new HashMap<>();
        File envFile = new File(".env");

        if (!envFile.exists()) {
            return envVars;
        }

        try (BufferedReader reader = new BufferedReader(new FileReader(envFile))) {
            String line;
            while ((line = reader.readLine()) != null) {
                line = line.trim();
                
                // Skip empty lines and comments
                if (line.isEmpty() || line.startsWith("#")) {
                    continue;
                }

                // Parse KEY=VALUE
                int separatorIndex = line.indexOf('=');
                if (separatorIndex > 0) {
                    String key = line.substring(0, separatorIndex).trim();
                    String value = line.substring(separatorIndex + 1).trim();
                    
                    // Remove surrounding quotes if present
                    if ((value.startsWith("\"") && value.endsWith("\"")) ||
                        (value.startsWith("'") && value.endsWith("'"))) {
                        value = value.substring(1, value.length() - 1);
                    }
                    
                    envVars.put(key, value);
                }
            }
        } catch (IOException e) {
            System.err.println("Warning: Could not read .env file: " + e.getMessage());
        }

        return envVars;
    }
}
