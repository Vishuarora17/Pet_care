package com.petcare.petcare_app;

import com.petcare.petcare_app.config.EnvironmentLoader;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class PetcareAppApplication {

	public static void main(String[] args) {
		SpringApplication app = new SpringApplication(PetcareAppApplication.class);
		app.addInitializers(new EnvironmentLoader());
		app.run(args);
	}

}
